import express, { Request, Response } from "express";
import mongoose from "mongoose";
import Stripe from "stripe";

import { Order } from "../models/order.js";
import { OrderItem } from "../models/order-item.js";
import { Product } from "../models/product.js";

const router = express.Router();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);

interface OrderItemInput {
  quantity: number;
  product: string;
}

// GET all orders sorted newest first
router.get("/", async (req: Request, res: Response) => {
  const orderList = await Order.find()
    .populate("user", "name email")
    .sort({ dateOrdered: -1 });

  return res.status(200).json(orderList);
});

// GET single order with nested product & category details
router.get("/:id", async (req: Request, res: Response) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid Order ID" });
  }

  const order = await Order.findById(req.params.id)
    .populate("user", "name email")
    .populate({
      path: "OrderItem",
      populate: { path: "product", populate: "category" },
    });

  if (!order) return res.status(404).json({ message: "Order not found" });
  return res.status(200).json(order);
});

// POST create order & calculate totalPrice securely on backend
router.post("/", async (req: Request, res: Response) => {
  let orderItemsInput: OrderItemInput[] = req.body.orderItems;

  if (!Array.isArray(orderItemsInput) || orderItemsInput.length === 0) {
    return res
      .status(400)
      .json({ message: "Order must contain at least one item" });
  }

  // Track decremented items so we can restore stock if a later item fails
  const decrementedItems: OrderItemInput[] = [];

  try {
    // 1. Validate stock & atomically decrement countInStock for each item
    for (const item of orderItemsInput) {
      if (!mongoose.isValidObjectId(item.product) || item.quantity < 1) {
        throw new Error(
          `Invalid product or quantity for product ID: ${item.product}`,
        );
      }

      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: item.product,
          countInStock: { $gte: item.quantity },
        },
        {
          $inc: { countInStock: -item.quantity },
        },
        { new: true },
      );

      if (!updatedProduct) {
        const existing = await Product.findById(item.product).select(
          "name countInStock",
        );
        const label = existing
          ? `"${existing.name}" (only ${existing.countInStock} left in stock)`
          : `product ${item.product}`;
        throw new Error(`Insufficient stock for ${label}`);
      }

      decrementedItems.push(item);

      // 2. Create OrderItem documents & calculate server-side totalPrice
      let totalPrice = 0;
      const orderItemIds: mongoose.Types.ObjectId[] = [];

      for (const item of orderItemsInput) {
        const newOrderItem = new OrderItem({
          quantity: item.quantity,
          product: item.product,
        });
        const savedOrderItem = await newOrderItem.save();
        orderItemIds.push(savedOrderItem._id as mongoose.Types.ObjectId);

        const productDoc = await Product.findById(item.product).select("price");
        if (productDoc) {
          totalPrice += productDoc.price * item.quantity;
        }
      }

      // 3. Create and save the Order
      const order = new Order({
        orderItems: orderItemIds,
        shippingAddress1: req.body.shippingAddress1,
        shippingAddress2: req.body.shippingAddress2,
        city: req.body.city,
        zip: req.body.zip,
        country: req.body.country,
        phone: req.body.phone,
        status: req.body.status || "Pending",
        totalPrice,
        user: req.body.user,
      });

      const savedOrder = await order.save();
      if (!savedOrder) {
        throw new Error("The order could not be created");
      }

      return res.status(201).json(savedOrder);
    }
  } catch (error) {
    for (const item of decrementedItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { countInStock: item.quantity },
      });
    }

    const message =
      error instanceof Error ? error.message : "Failed to process order";
    return res.status(400).json({ message });
  }
});

// PUT update order status (Admin)
router.put("/:id", async (req: Request, res: Response) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid Order ID" });
  }

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    {
      status: req.body.status,
    },
    { new: true },
  );
  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  return res.status(200).json(order);
});

// DELETE order & clean up orphaned OrderItems
router.delete("/:id", async (req: Request, res: Response) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid Order ID" });
  }

  const order = await Order.findByIdAndDelete(req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, message: "Order not found" });
  }

  await Promise.all(
    order.orderItems.map((orderItemId) => Order.findByIdAndDelete(orderItemId)),
  );

  return res.status(200).json({ success: true, message: "Order deleted" });
});

// GET total sales revenue (Admin Dashboard)
router.get("/get/totalsales", async (_req: Request, res: Response) => {
  const totalSales = await Order.aggregate([
    { $group: { _id: null, totalSales: { $sum: "$totalPrice" } } },
  ]);

  if (!totalSales.length) {
    return res.status(200).json({ totalsales: 0 });
  }

  return res.status(200).json({ totalsales: totalSales[0].totalsales });
});

// GET total order count (Admin Dashboard)
router.get("/get/count", async (_req: Request, res: Response) => {
  const orderCount = await Order.countDocuments();
  return res.status(200).json({ orderCount });
});

// GET order history for a specific user
router.get("/get/userorders/:userid", async (req: Request, res: Response) => {
  const userOrderList = await Order.find({ user: req.params.userid })
    .populate({
      path: "orderItem",
      populate: { path: "product", populate: "category" },
    })
    .sort({ dateOrdered: -1 });

  return res.status(200).json(userOrderList);
});

router.post("/create-checkout-session", async (req: Request, res: Response) => {
  try {
    const orderItems: OrderItemInput[] = req.body.OrderItems;

    if (!Array.isArray(orderItems) || orderItems.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    // Build Stripe line items securely from MongoDB product prices
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];

    for (const item of orderItems) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res
          .status(404)
          .json({ message: `Product not found: ${item.product}` });
      }
      if (product.countInStock < item.quantity) {
        return res.status(404).json({
          message: `Insufficient stock for "${product.name}" (only ${product.countInStock} left)`,
        });
      }

      lineItems.push({
        price_data: {
          currency: "usd",
          product_data: {
            name: product.name,
            ...(product.image.startsWith("http")
              ? { images: [product.image] }
              : {}),
          },
          unit_amount: Math.round(product.price * 100), // Stripe expects integer cents
        },
        quantity: item.quantity,
      });

      const clientUrl =
        process.env.FRONTEND_ESHOP_URL || "http://localhost:4200";

      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        line_items: lineItems,
        success_url: `${clientUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${clientUrl}/checkout?canceled=true`,
      });

      return res.status(200).json({ id: session.id, url: session.url });
    }
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Stripe session creation failed";
    return res.status(500).json({ message });
  }
});

export default router;

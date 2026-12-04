import mongoose from "mongoose";
import dotenv from "dotenv";
import { Category } from "./models/category.js";
import { Product } from "./models/product.js";

dotenv.config();

const MONGO_URI =
  process.env.CONNECTION_STRING || "mongodb://127.0.0.1:27017/ngshop";

async function seedDatabase() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB for seeding...");

    // Clear existing categories & products to avoid duplicates
    await Product.deleteMany({});
    await Category.deleteMany({});

    // 1. Insert Categories (using valid PrimeIcons)
    const categories = await Category.insertMany([
      { name: "Electronics", icon: "pi-desktop", color: "#E0F2FE" },
      { name: "Fashion", icon: "pi-shopping-bag", color: "#FCE7F3" },
      { name: "Home & Living", icon: "pi-home", color: "#DCFCE7" },
      { name: "Sports & Fitness", icon: "pi-bolt", color: "#FEF3C7" },
      { name: "Books", icon: "pi-book", color: "#EDE9FE" },
    ]);

    const catMap = Object.fromEntries(categories.map((c) => [c.name, c._id]));

    // 2. Insert Sample Products
    await Product.insertMany([
      {
        name: "Sony WH-1000XM5 Wireless Headphones",
        description:
          "Industry-leading noise canceling headphones with 30-hour battery life.",
        richDescription:
          "Experience crystal-clear hands-free calling and multi-noise sensor technology with ultra-comfortable lightweight design.",
        image:
          "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600",
        brand: "Sony",
        price: 349,
        category: catMap["Electronics"],
        countInStock: 18,
        rating: 4.8,
        numReviews: 42,
        isFeatured: true,
      },
      {
        name: "Apple MacBook Air M3 (13-inch)",
        description:
          "Supercharged by the M3 chip with up to 18 hours of battery life.",
        richDescription:
          "Strikingly thin aluminum enclosure with Liquid Retina display, 16GB unified memory, and 512GB SSD storage.",
        image:
          "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600",
        brand: "Apple",
        price: 1199,
        category: catMap["Electronics"],
        countInStock: 9,
        rating: 4.9,
        numReviews: 65,
        isFeatured: true,
      },
      {
        name: "Keychron K2 Mechanical Keyboard",
        description:
          "75% layout wireless mechanical keyboard with hot-swappable tactile switches.",
        richDescription:
          "Connects with up to 3 devices via Bluetooth or USB-C wired mode. Compatible with both macOS and Windows.",
        image:
          "https://images.unsplash.com/photo-1595225476474-87563907a212?w=600",
        brand: "Keychron",
        price: 89,
        category: catMap["Electronics"],
        countInStock: 25,
        rating: 4.7,
        numReviews: 31,
        isFeatured: false,
      },
      {
        name: "Classic Leather Minimalist Watch",
        description:
          "Sapphire crystal glass watch with genuine Italian leather strap.",
        richDescription:
          "Water-resistant up to 50m with Japanese quartz movement and brushed stainless steel case.",
        image:
          "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600",
        brand: "Nordgreen",
        price: 179,
        category: catMap["Fashion"],
        countInStock: 14,
        rating: 4.6,
        numReviews: 19,
        isFeatured: true,
      },
      {
        name: "Urban Everyday Canvas Backpack",
        description:
          "Water-repellent 22L commuter backpack with padded 16-inch laptop sleeve.",
        richDescription:
          "Built with recycled ballistic nylon, hidden anti-theft back pocket, and ergonomic padded shoulder straps.",
        image:
          "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600",
        brand: "Bellroy",
        price: 135,
        category: catMap["Fashion"],
        countInStock: 20,
        rating: 4.5,
        numReviews: 27,
        isFeatured: false,
      },
      {
        name: "Nordic Ceramic Pour-Over Coffee Set",
        description:
          "Handcrafted stoneware dripper and 600ml server for specialty pour-over coffee.",
        richDescription:
          "Matte glaze finish retains optimal brewing temperature. Dishwasher and microwave safe.",
        image:
          "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=600",
        brand: "Kinto",
        price: 54,
        category: catMap["Home & Living"],
        countInStock: 30,
        rating: 4.8,
        numReviews: 14,
        isFeatured: true,
      },
      {
        name: "Adjustable Cast Iron Kettlebell (16kg)",
        description:
          "Powder-coated solid cast iron kettlebell for strength and conditioning.",
        richDescription:
          "Wide textured handle provides a secure grip without chalk, with a flat machined base for stability.",
        image:
          "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600",
        brand: "Rogue",
        price: 75,
        category: catMap["Sports & Fitness"],
        countInStock: 4,
        rating: 4.9,
        numReviews: 22,
        isFeatured: false,
      },
      {
        name: "Designing Data-Intensive Applications",
        description:
          "The big ideas behind reliable, scalable, and maintainable systems.",
        richDescription:
          "By Martin Kleppmann — covers replication, partitioning, transactions, batch processing, and stream processing.",
        image:
          "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=600",
        brand: "O'Reilly Media",
        price: 45,
        category: catMap["Books"],
        countInStock: 40,
        rating: 5.0,
        numReviews: 88,
        isFeatured: false,
      },
    ]);

    console.log("Seed completed: 5 categories and 8 products inserted!");
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error("Seeding error:", err);
    process.exit(1);
  }
}

seedDatabase();

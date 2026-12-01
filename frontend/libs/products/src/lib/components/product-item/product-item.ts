import { CurrencyPipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ButtonModule } from 'primeng/button';

import { Product } from '../../models/product.model';

@Component({
  selector: 'ngshop-product-item',
  imports: [CurrencyPipe, RouterLink, ButtonModule],
  templateUrl: './product-item.html',
  styleUrl: './product-item.css',
})
export class ProductItem {
  product = input.required<Product>();
  addToCart = output<Product>()
}

import http from 'node:http';
import { createProductRepository, createPurchaseRepository } from './repositories.js';
import { createShelfService } from './service.js';
import { createRequestHandler } from './http.js';

const INITIAL_PRODUCTS = [{ sku: 'SKU-42', stock: 3 }];

// Каждый вызов создаёт независимый экземпляр со своим хранилищем в памяти.
export function createApp({ products = INITIAL_PRODUCTS } = {}) {
  const productRepository = createProductRepository(products);
  const purchaseRepository = createPurchaseRepository();
  const service = createShelfService({ productRepository, purchaseRepository });
  return http.createServer(createRequestHandler(service));
}

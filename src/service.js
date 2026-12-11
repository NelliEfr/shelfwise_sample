export class ValidationError extends Error {}
export class NotFoundError extends Error {}

export function createShelfService({ productRepository, purchaseRepository }) {
  return {
    listProducts() {
      return productRepository.findAll();
    },

    purchase({ sku, qty }) {
      if (typeof sku !== 'string' || sku === '') {
        throw new ValidationError('sku must be a non-empty string');
      }
      if (!Number.isInteger(qty) || qty <= 0) {
        throw new ValidationError('qty must be a positive integer');
      }

      const product = productRepository.findBySku(sku);
      if (!product) {
        throw new NotFoundError(`Product ${sku} not found`);
      }

      productRepository.updateStock(sku, product.stock - qty);
      return purchaseRepository.add({ sku, qty });
    },
  };
}

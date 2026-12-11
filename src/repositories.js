export function createProductRepository(initialProducts) {
  const products = new Map(
    initialProducts.map((product) => [product.sku, { ...product }]),
  );

  return {
    findAll() {
      return [...products.values()].map((product) => ({ ...product }));
    },

    findBySku(sku) {
      const product = products.get(sku);
      return product ? { ...product } : null;
    },

    updateStock(sku, stock) {
      products.get(sku).stock = stock;
    },
  };
}

export function createPurchaseRepository() {
  const purchases = [];
  let nextId = 1;

  return {
    add({ sku, qty }) {
      const purchase = { id: nextId++, sku, qty };
      purchases.push(purchase);
      return { ...purchase };
    },
  };
}

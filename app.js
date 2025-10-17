const express = require('express');
const fs = require('fs');
const app = express();
const PORT = 3000;

app.use(express.json()); // Middleware to parse JSON bodies

const DATA_FILE = './products.json';

// Utility function to read products from JSON file
function readProducts() {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    return []; // Return empty array if file missing or invalid
  }
}

// Utility function to write products array to JSON file
function writeProducts(products) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(products, null, 2));
}

// GET /products - return all products
app.get('/products', (req, res) => {
  const products = readProducts();
  res.json(products);
});

// POST /products - add a new product
app.post('/products', (req, res) => {
  const products = readProducts();
  const { name, price, inStock } = req.body;

  if (!name || price == null || typeof inStock !== 'boolean') {
    return res.status(400).json({ error: 'Invalid product data' });
  }

  const newId = products.length ? products[products.length - 1].id + 1 : 1;
  const newProduct = { id: newId, name, price, inStock };
  products.push(newProduct);
  writeProducts(products);
  res.status(201).json(newProduct);
});

// PUT /products/:id - update a product by id
app.put('/products/:id', (req, res) => {
  const products = readProducts();
  const id = parseInt(req.params.id);
  const product = products.find(p => p.id === id);

  if (!product) return res.status(404).json({ error: 'Product not found' });

  const { name, price, inStock } = req.body;
  if (name !== undefined) product.name = name;
  if (price !== undefined) product.price = price;
  if (inStock !== undefined) product.inStock = inStock;

  writeProducts(products);
  res.json(product);
});

// DELETE /products/:id - remove a product by id
app.delete('/products/:id', (req, res) => {
  let products = readProducts();
  const id = parseInt(req.params.id);
  const index = products.findIndex(p => p.id === id);

  if (index === -1) return res.status(404).json({ error: 'Product not found' });

  products.splice(index, 1);
  writeProducts(products);
  res.json({ message: 'Product deleted successfully' });
});

// BONUS: GET /products/instock - return products with inStock: true
app.get('/products/instock', (req, res) => {
  const products = readProducts();
  const inStockProducts = products.filter(p => p.inStock);
  res.json(inStockProducts);
});

// Start the Express server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

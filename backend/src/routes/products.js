const express = require("express");
const router = express.Router();
const prisma = require("../prismaClient");

// GET all products
router.get("/", async (req, res) => {
  const products = await prisma.product.findMany();
  res.json(products);
});

// POST create product
router.post("/", async (req, res) => {
  const { name, price, stock, threshold } = req.body;

  const product = await prisma.product.create({
    data: {
      name,
      price: parseFloat(price),
      stock: parseInt(stock),
      threshold: parseInt(threshold),
    },
  });

  res.json(product);
});

// PUT update product
router.put("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { name, price, stock, threshold } = req.body;

  const product = await prisma.product.update({
    where: { id },
    data: {
      name,
      price: parseFloat(price),
      stock: parseInt(stock),
      threshold: parseInt(threshold),
    },
  });

  res.json(product);
});

// DELETE product
router.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id);

  await prisma.product.delete({
    where: { id },
  });

  res.json({ message: "Product deleted" });
});

module.exports = router;

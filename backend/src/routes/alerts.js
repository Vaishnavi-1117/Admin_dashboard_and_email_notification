const express = require("express");
const router = express.Router();
const prisma = require("../prismaClient");

// Get all inventory alerts with product details
router.get("/", async (req, res) => {
  try {
    const alerts = await prisma.inventoryAlert.findMany({
      include: {
        product: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.json(alerts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

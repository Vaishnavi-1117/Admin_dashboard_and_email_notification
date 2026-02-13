const express = require("express");
const router = express.Router();
const prisma = require("../prismaClient");

router.get("/", async (req, res) => {
  try {

    const totalOrders = await prisma.order.count();

    const totalRevenue = await prisma.order.aggregate({
      _sum: {
        totalAmount: true,
      },
    });

    const statusCounts = await prisma.order.groupBy({
      by: ["status"],
      _count: {
        status: true,
      },
    });

    const lowStockAlerts = await prisma.inventoryAlert.count();

    res.json({
      totalOrders,
      totalRevenue: totalRevenue._sum.totalAmount || 0,
      statusCounts,
      lowStockAlerts,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

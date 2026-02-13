const express = require("express");
const router = express.Router();
const prisma = require("../prismaClient");
const sendMail = require("../utils/mailer");

// Allowed state transitions
const allowedTransitions = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: ["RETURN_REQUESTED"],
  RETURN_REQUESTED: ["RETURNED"],
};

router.put("/:orderId/status", async (req, res) => {
  try {
    const orderId = parseInt(req.params.orderId);
    let { status: newStatus } = req.body;

    if (!newStatus) {
      return res.status(400).json({ error: "Status is required" });
    }

    newStatus = newStatus.toUpperCase();

    // Fetch order with user and items
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { user: true, items: true },
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    const currentStatus = order.status;
    const validNextStates = allowedTransitions[currentStatus] || [];

    if (!validNextStates.includes(newStatus)) {
      return res.status(400).json({
        error: `Invalid status transition from ${currentStatus} to ${newStatus}`,
      });
    }

    // 🔎 1️⃣ STOCK VALIDATION (ONLY VALIDATION)
    if (newStatus === "CONFIRMED") {
      for (const item of order.items) {
        const product = await prisma.product.findUnique({
          where: { id: item.productId },
        });

        if (!product) {
          return res.status(404).json({
            error: `Product ${item.productId} not found`,
          });
        }

        if (product.stock < item.quantity) {
          return res.status(400).json({
            error: `Insufficient stock for product ${product.name}`,
          });
        }
      }
    }

    // ✅ 2️⃣ Update order status
    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: { status: newStatus },
    });


    // If order confirmed → reduce stock
    if (newStatus === "CONFIRMED") {
      for (const item of order.items) {
        const updatedProduct = await prisma.product.update({
          where: { id: item.productId },
          data: {
            stock: { decrement: item.quantity },
          },
        });

        // Low stock alert (<= threshold)
        if (updatedProduct.stock <= updatedProduct.threshold) {
          await prisma.inventoryAlert.create({
            data: {
              productId: updatedProduct.id,
              stock: updatedProduct.stock,
              alertType: "LOW_STOCK",
            },
          });
        }
      }
    }

    // If order returned → increase stock
    if (newStatus === "RETURNED") {
      for (const item of order.items) {
        await prisma.product.update({
          where: { id: item.productId },
          data: {
            stock: { increment: item.quantity },
          },
        });
      }
    }

    // 📧 4️⃣ Send email notification
    await sendMail(
      order.user.email,
      "Order Status Updated",
      `Hello ${order.user.name}, your order status has been updated to ${newStatus}.`
    );

    res.json(updatedOrder);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});


// 🔄 Get Returned Orders
router.get("/returned", async (req, res) => {
  const returned = await prisma.order.findMany({
    where: { status: "RETURNED" },
    include: { user: true, items: true },
  });

  res.json(returned);
});


// 🔁 Get Return Requests
router.get("/return-requests", async (req, res) => {
  const requests = await prisma.order.findMany({
    where: { status: "RETURN_REQUESTED" },
    include: { user: true, items: true },
  });

  res.json(requests);
});


// 👤 Get Orders by User
router.get("/user/:userId", async (req, res) => {
  const userId = parseInt(req.params.userId);

  const orders = await prisma.order.findMany({
    where: { userId },
    include: { items: true },
  });

  res.json(orders);
});

module.exports = router;
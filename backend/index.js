require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const ordersRoute = require("./src/routes/orders");
const alertRoutes = require("./src/routes/alerts");
const statusRoute = require("./src/routes/status");
const statsRoute = require("./src/routes/stats");
const productRoutes = require("./src/routes/products");



app.use("/orders", ordersRoute);
app.use("/orders", statusRoute);
app.use("/stats", statsRoute);
app.use("/products", productRoutes);
app.use("/alerts", alertRoutes);

app.get("/", (req, res) => {
  res.send("Server is running");
});


const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

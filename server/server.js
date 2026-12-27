
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const productRoutes = require("./routes/productRoutes");
const saleRoutes = require("./routes/saleRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Clothing BI Backend Running");
});

app.get("/test", (req, res) => {
  res.send("Test route working");
});
app.get("/analytics-check", (req, res) => {
  res.send("Analytics check working");
});

app.use("/api/products", productRoutes);
app.use("/api/sales", saleRoutes);
app.use("/api/analytics", analyticsRoutes);

mongoose
  .connect("mongodb://127.0.0.1:27017/clothingBI")
  .then(() => console.log("MongoDB Connected Successfully"))
  .catch((error) => console.error("MongoDB Error:", error));

app.listen(5000, () => {
  console.log("Server running on port 5000");
  console.log("UPDATED SERVER.JS FILE LOADED");
});

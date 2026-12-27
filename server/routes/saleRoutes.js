const express = require("express");
const router = express.Router();
const Sale = require("../models/sale");

// GET All Sales
router.get("/", async (req, res) => {
  const sales = await Sale.find().populate("productId");
  res.json(sales);
});

// POST Sale
router.post("/", async (req, res) => {
  try {
    const newSale = new Sale(req.body);
    const savedSale = await newSale.save();
    res.status(201).json(savedSale);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
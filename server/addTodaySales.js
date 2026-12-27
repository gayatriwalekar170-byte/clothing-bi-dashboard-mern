
const mongoose = require("mongoose");

const Sale = require("./models/sale");
const Product = require("./models/product");
const Customer = require("./models/customer");

async function addTodaySales() {
  try {
    await mongoose.connect("mongodb://127.0.0.1:27017/clothingBI");

    console.log("MongoDB connected");

    // Today's date: 27 December 2026 (India)
    const startOfDay = new Date("2026-12-27T00:00:00+05:30");
    const endOfDay = new Date("2026-12-28T00:00:00+05:30");

    // Prevent duplicate sales
    const existingSales = await Sale.countDocuments({
      date: {
        $gte: startOfDay,
        $lt: endOfDay
      }
    });

    if (existingSales > 0) {
      console.log("Today's sales already exist. No new sales added.");
      return;
    }

    const products = await Product.find({
      price: { $gt: 0 }
    }).limit(5);

    const customers = await Customer.find().limit(5);

    if (products.length < 5 || customers.length < 5) {
      throw new Error("At least 5 products and 5 customers are required.");
    }

    const quantities = [2, 1, 3, 2, 1];

    const sales = products.map((product, index) => ({
      productId: product._id,
      customerId: customers[index]._id,
      quantity: quantities[index],
      totalAmount: product.price * quantities[index],
      date: new Date("2026-12-27T12:00:00+05:30")
    }));

    await Sale.insertMany(sales);

    const totalRevenue = sales.reduce(
      (total, sale) => total + sale.totalAmount,
      0
    );

    console.log("5 demo sales added successfully!");
    console.log("Date: 27 December 2026");
    console.log("Total Revenue: ₹" + totalRevenue);

  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB disconnected");
  }
}

addTodaySales();

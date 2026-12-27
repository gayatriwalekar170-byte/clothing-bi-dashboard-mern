
const mongoose = require("mongoose");

const Product = require("./models/product");
const Sale = require("./models/sale");
const Customer = require("./models/customer");

const products = [
  { name: "Cotton Shirt", category: "Men", price: 899, stock: 40 },
  { name: "Formal Shirt", category: "Men", price: 1199, stock: 30 },
  { name: "Casual T-Shirt", category: "Men", price: 499, stock: 50 },
  { name: "Jeans", category: "Men", price: 1499, stock: 25 },
  { name: "Kurta", category: "Men", price: 999, stock: 35 },
  { name: "Men Jacket", category: "Men", price: 1999, stock: 15 },

  { name: "Saree", category: "Women", price: 2499, stock: 20 },
  { name: "Ladies Kurti", category: "Women", price: 799, stock: 40 },
  { name: "Anarkali Dress", category: "Women", price: 1799, stock: 20 },
  { name: "Women Jeans", category: "Women", price: 1299, stock: 30 },
  { name: "Women Top", category: "Women", price: 699, stock: 45 },
  { name: "Leggings", category: "Women", price: 399, stock: 60 },

  { name: "Boys Shirt", category: "Boys", price: 499, stock: 40 },
  { name: "Boys Jeans", category: "Boys", price: 799, stock: 30 },
  { name: "Boys T-Shirt", category: "Boys", price: 349, stock: 50 },
  { name: "Boys Shorts", category: "Boys", price: 299, stock: 35 },
  { name: "Boys Ethnic Wear", category: "Boys", price: 999, stock: 20 },
  { name: "Boys Jacket", category: "Boys", price: 1199, stock: 15 },

  { name: "Girls Frock", category: "Girls", price: 699, stock: 40 },
  { name: "Girls Dress", category: "Girls", price: 899, stock: 35 },
  { name: "Girls Top", category: "Girls", price: 399, stock: 50 },
  { name: "Girls Skirt", category: "Girls", price: 499, stock: 30 },
  { name: "Girls Party Wear", category: "Girls", price: 1499, stock: 20 },
  { name: "Girls Leggings", category: "Girls", price: 299, stock: 45 }
];

const names = [
  "Aarav Sharma", "Priya Patil", "Rohan Deshmukh",
  "Sneha Joshi", "Aditya Kulkarni", "Pooja Shinde",
  "Rahul Pawar", "Neha More", "Amit Jadhav",
  "Kavita Patil", "Sahil Gupta", "Anjali Singh",
  "Vikas Shah", "Riya Verma", "Omkar Kale",
  "Meera Kulkarni", "Akash Chavan", "Pallavi Pawar",
  "Nikhil Patil", "Aditi Joshi", "Sagar More",
  "Isha Deshmukh", "Karan Shah", "Tanvi Jadhav",
  "Manish Gupta", "Sakshi Kale", "Pranav Shinde",
  "Komal Verma", "Yash Pawar", "Divya Sharma"
];

const cities = [
  "Jalna", "Pune", "Mumbai", "Aurangabad",
  "Nashik", "Nagpur"
];

async function seedDatabase() {
  try {
    await mongoose.connect(
      "mongodb://127.0.0.1:27017/clothingBI"
    );

    console.log("MongoDB connected for sample data");

    // Prevent duplicate demo sales
    const existingDemoCustomer = await Customer.findOne({
      email: "demo.customer01@clothingbi.local"
    });

    if (existingDemoCustomer) {
      const existingDemoSales = await Sale.countDocuments({
        customerId: { $exists: true, $ne: null }
      });

      if (existingDemoSales > 0) {
        console.log("Demo data already exists. No duplicates added.");
        return;
      }
    }

    // Add products without duplicating names
    for (const item of products) {
      await Product.updateOne(
        { name: item.name, category: item.category },
        { $setOnInsert: item },
        { upsert: true }
      );
    }

    const allProducts = await Product.find();

    // Add 30 demo customers
    const customers = [];

    for (let i = 0; i < names.length; i++) {
      const email = `demo.customer${String(i + 1).padStart(2, "0")}@clothingbi.local`;

      const customer = await Customer.findOneAndUpdate(
        { email },
        {
          $setOnInsert: {
            name: names[i],
            email,
            phone: `900000${String(i + 1).padStart(4, "0")}`,
            city: cities[i % cities.length]
          }
        },
        { upsert: true, new: true }
      );

      customers.push(customer);
    }

    // Create 100 demo sales
    const sales = [];

    for (let i = 0; i < 100; i++) {
      const product = allProducts[i % allProducts.length];
      const customer = customers[i % customers.length];

      const quantity = (i % 3) + 1;

      const month = i % 12;
      const day = (i % 25) + 1;

      const date = new Date(2026, month, day, 12, 0, 0);

      sales.push({
        productId: product._id,
        customerId: customer._id,
        quantity,
        totalAmount: product.price * quantity,
        date
      });
    }

    await Sale.insertMany(sales);

    console.log("Sample products added successfully");
    console.log("30 demo customers added successfully");
    console.log("100 demo sales added successfully");

    console.log("Database seeding completed!");

  } catch (error) {
    console.error("Seeding Error:", error);
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();

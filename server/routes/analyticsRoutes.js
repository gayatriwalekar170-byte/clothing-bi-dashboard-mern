const express = require("express");
console.log("UPDATED ANALYTICS ROUTES FILE LOADED");
console.log("UPDATED ANALYTICS ROUTES FILE LOADED");
const router = express.Router();

const Sale = require("../models/sale");
const Product = require("../models/product");
const Customer = require("../models/customer");

// Date filter helper
const getDateFilter = (req) => {
  const { startDate, endDate } = req.query;
  const dateFilter = {};

  if (startDate) {
    dateFilter.$gte = new Date(startDate);
  }

  if (endDate) {
    const end = new Date(endDate);
    end.setDate(end.getDate() + 1);
    dateFilter.$lt = end;
  }

  return dateFilter;
};

// Analytics API test
router.get("/", (req, res) => {
  res.send("Analytics API Working Successfully!");
});
router.get("/test-top", (req, res) => {
  res.send("Top Customers Route Registered Successfully!");
});

// 1. Dashboard Summary

// 1. Dashboard Summary
router.get("/summary", async (req, res) => {
  try {
    const dateFilter = getDateFilter(req);

    const saleFilter = Object.keys(dateFilter).length > 0
      ? { date: dateFilter }
      : {};

    const [revenue, orders, products, customers, lowStock] =
      await Promise.all([
        Sale.aggregate([
          { $match: saleFilter },
          {
            $group: {
              _id: null,
              total: { $sum: "$totalAmount" }
            }
          }
        ]),
        Sale.countDocuments(saleFilter),
        Product.countDocuments(),
        Customer.countDocuments(),
        Product.countDocuments({ stock: { $lte: 5 } })
      ]);

    res.json({
      totalRevenue: revenue[0]?.total || 0,
      totalOrders: orders,
      totalProducts: products,
      totalCustomers: customers,
      lowStockProducts: lowStock
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// 2. Monthly Sales
router.get("/monthly-sales", async (req, res) => {
  try {
    const dateFilter = getDateFilter(req);

    const result = await Sale.aggregate([
      { $match: { date: dateFilter } },
      {
        $group: {
          _id: {
            year: { $year: "$date" },
            month: { $month: "$date" }
          },
          revenue: { $sum: "$totalAmount" },
          orders: { $sum: 1 }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. Category-wise Sales
router.get("/category-sales", async (req, res) => {
  try {
    const dateFilter = getDateFilter(req);

    const result = await Sale.aggregate([
      { $match: { date: dateFilter } },
      {
        $lookup: {
          from: "products",
          localField: "productId",
          foreignField: "_id",
          as: "product"
        }
      },
      { $unwind: "$product" },
      {
        $group: {
          _id: "$product.category",
          revenue: { $sum: "$totalAmount" }
        }
      },
      { $sort: { revenue: -1 } }
    ]);

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 4. Top Selling Products
router.get("/top-products", async (req, res) => {
  try {
    const dateFilter = getDateFilter(req);

    const result = await Sale.aggregate([
      { $match: { date: dateFilter } },
      {
        $group: {
          _id: "$productId",
          quantitySold: { $sum: "$quantity" },
          revenue: { $sum: "$totalAmount" }
        }
      },
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "product"
        }
      },
      { $unwind: "$product" },
      { $sort: { quantitySold: -1 } },
      { $limit: 5 }
    ]);

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 5. Recent Sales
router.get("/recent-sales", async (req, res) => {
  try {
    const dateFilter = getDateFilter(req);

    const result = await Sale.find({ date: dateFilter })
      .populate("productId")
      .populate("customerId")
      .sort({ date: -1 })
      .limit(10);

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 6. Low Stock Products
router.get("/low-stock", async (req, res) => {
  try {
    const result = await Product.find({ stock: { $lte: 5 } })
      .sort({ stock: 1 });

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Customer Analytics
router.get("/customer-analytics", async (req, res) => {
  try {
    const dateFilter = getDateFilter(req);

    const saleFilter = {
      customerId: { $ne: null },
      ...(Object.keys(dateFilter).length > 0
        ? { date: dateFilter }
        : {})
    };

    const [totalCustomers, newCustomers, purchasingCustomerIds] =
      await Promise.all([
        Customer.countDocuments(),

        Customer.countDocuments(
          Object.keys(dateFilter).length > 0
            ? { createdAt: dateFilter }
            : {}
        ),

        Sale.distinct("customerId", saleFilter)
      ]);

    res.json({
      totalCustomers,
      newCustomers,
      purchasingCustomers: purchasingCustomerIds.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// Top 5 Customers
router.get("/top-customers", async (req, res) => {
  try {
    const dateFilter = getDateFilter(req);

    const matchFilter = {
      customerId: { $ne: null },
      ...(Object.keys(dateFilter).length > 0
        ? { date: dateFilter }
        : {})
    };

    const topCustomers = await Sale.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: "$customerId",
          totalSpent: { $sum: "$totalAmount" },
          totalOrders: { $sum: 1 },
          totalQuantity: { $sum: "$quantity" }
        }
      },
      {
        $lookup: {
          from: "customers",
          localField: "_id",
          foreignField: "_id",
          as: "customer"
        }
      },
      { $unwind: "$customer" },
      {
        $project: {
          _id: 0,
          name: "$customer.name",
          email: "$customer.email",
          totalSpent: 1,
          totalOrders: 1,
          totalQuantity: 1
        }
      },
      { $sort: { totalSpent: -1 } },
      { $limit: 5 }
    ]);

    res.json(topCustomers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}); 
// Customer Purchase Insights
router.get("/customer-insights", async (req, res) => {
  try {
    const dateFilter = getDateFilter(req);

    const matchFilter = {
      customerId: { $ne: null },
      ...(Object.keys(dateFilter).length > 0
        ? { date: dateFilter }
        : {})
    };

    const result = await Sale.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: "$customerId",
          totalSpent: { $sum: "$totalAmount" },
          totalOrders: { $sum: 1 }
        }
      },
      {
        $group: {
          _id: null,
          purchasingCustomers: { $sum: 1 },
          repeatCustomers: {
            $sum: {
              $cond: [{ $gt: ["$totalOrders", 1] }, 1, 0]
            }
          },
          totalRevenue: { $sum: "$totalSpent" },
          totalOrders: { $sum: "$totalOrders" }
        }
      },
      {
        $project: {
          _id: 0,
          purchasingCustomers: 1,
          repeatCustomers: 1,
          totalRevenue: 1,
          totalOrders: 1,
          averageOrderValue: {
            $cond: [
              { $gt: ["$totalOrders", 0] },
              { $divide: ["$totalRevenue", "$totalOrders"] },
              0
            ]
          },
          averageCustomerSpending: {
            $cond: [
              { $gt: ["$purchasingCustomers", 0] },
              { $divide: ["$totalRevenue", "$purchasingCustomers"] },
              0
            ]
          }
        }
      }
    ]);

    res.json(
      result[0] || {
        purchasingCustomers: 0,
        repeatCustomers: 0,
        totalRevenue: 0,
        totalOrders: 0,
        averageOrderValue: 0,
        averageCustomerSpending: 0
      }
    );

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
router.get("/check-insights", (req, res) => {
  res.send("Customer insights route file is working!");
});

// Sales Performance Insights
router.get("/sales-performance", async (req, res) => {
  try {
    const dateFilter = getDateFilter(req);

    const hasDateFilter = Object.keys(dateFilter).length > 0;

    let currentStart;
    let currentEnd;

    if (req.query.startDate && req.query.endDate) {
      currentStart = new Date(req.query.startDate);
      currentEnd = new Date(req.query.endDate);
      currentEnd.setDate(currentEnd.getDate() + 1);
    } else if (req.query.startDate) {
      currentStart = new Date(req.query.startDate);
      currentEnd = new Date();
    } else if (req.query.endDate) {
      currentEnd = new Date(req.query.endDate);
      currentEnd.setDate(currentEnd.getDate() + 1);
      currentStart = new Date(currentEnd);
      currentStart.setDate(currentStart.getDate() - 30);
    } else {
      currentEnd = new Date();
      currentStart = new Date(currentEnd);
      currentStart.setDate(currentStart.getDate() - 30);
    }

    const periodLength = currentEnd - currentStart;

    const previousStart = new Date(currentStart - periodLength);
    const previousEnd = new Date(currentStart);

    const currentMatch = hasDateFilter
      ? { date: dateFilter }
      : { date: { $gte: currentStart, $lt: currentEnd } };

    const previousMatch = {
      date: {
        $gte: previousStart,
        $lt: previousEnd
      }
    };

    const [currentSales, previousSales, bestDay, bestCategory] =
      await Promise.all([
        Sale.aggregate([
          { $match: currentMatch },
          {
            $group: {
              _id: null,
              revenue: { $sum: "$totalAmount" }
            }
          }
        ]),

        Sale.aggregate([
          { $match: previousMatch },
          {
            $group: {
              _id: null,
              revenue: { $sum: "$totalAmount" }
            }
          }
        ]),

        Sale.aggregate([
          { $match: currentMatch },
          {
            $group: {
              _id: {
                $dateToString: {
                  format: "%Y-%m-%d",
                  date: "$date"
                }
              },
              revenue: { $sum: "$totalAmount" }
            }
          },
          { $sort: { revenue: -1 } },
          { $limit: 1 }
        ]),

        Sale.aggregate([
          { $match: currentMatch },
          {
            $lookup: {
              from: "products",
              localField: "productId",
              foreignField: "_id",
              as: "product"
            }
          },
          { $unwind: "$product" },
          {
            $group: {
              _id: "$product.category",
              revenue: { $sum: "$totalAmount" }
            }
          },
          { $sort: { revenue: -1 } },
          { $limit: 1 }
        ])
      ]);

    const currentRevenue = currentSales[0]?.revenue || 0;
    const previousRevenue = previousSales[0]?.revenue || 0;

    let revenueGrowth = 0;

    if (previousRevenue > 0) {
      revenueGrowth =
        ((currentRevenue - previousRevenue) / previousRevenue) * 100;
    } else if (currentRevenue > 0) {
      revenueGrowth = 100;
    }

    res.json({
      currentRevenue,
      previousRevenue,
      revenueGrowth: Number(revenueGrowth.toFixed(2)),
      bestSalesDay: bestDay[0] || null,
      bestSellingCategory: bestCategory[0] || null
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

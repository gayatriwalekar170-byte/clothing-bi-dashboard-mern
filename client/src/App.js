import React, { useEffect, useState } from "react";
import axios from "axios";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar
} from "recharts";

import "./App.css";

const API = "http://localhost:5000/api/analytics";

function App() {
  const [summary, setSummary] = useState({});
  const [monthlySales, setMonthlySales] = useState([]);
  const [categorySales, setCategorySales] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [recentSales, setRecentSales] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  // Customer Analytics
const [customerAnalytics, setCustomerAnalytics] = useState({});
const [topCustomers, setTopCustomers] = useState([]);
const [customerInsights, setCustomerInsights] = useState({});
const [salesPerformance, setSalesPerformance] = useState({});
const [revenueComparison, setRevenueComparison] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filterType, setFilterType] = useState("month");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setError("");

        let params = {};
        const today = new Date();

        const formatDate = (date) => {
          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, "0");
          const day = String(date.getDate()).padStart(2, "0");

          return `${year}-${month}-${day}`;
        };

        if (filterType === "today") {
          const todayDate = formatDate(today);
          params = {
            startDate: todayDate,
            endDate: todayDate
          };
        } else if (filterType === "month") {
          const firstDay = new Date(
            today.getFullYear(),
            today.getMonth(),
            1
          );

          params = {
            startDate: formatDate(firstDay),
            endDate: formatDate(today)
          };
        } else if (filterType === "custom") {
          params = {
            startDate,
            endDate
          };
        }

        
      

const results = await Promise.all([
  axios.get(`${API}/summary`, { params }),
  axios.get(`${API}/monthly-sales`, { params }),
  axios.get(`${API}/category-sales`, { params }),
  axios.get(`${API}/top-products`, { params }),
  axios.get(`${API}/recent-sales`, { params }),
  axios.get(`${API}/low-stock`),
  axios.get(`${API}/customer-analytics`, { params }),
  axios.get(`${API}/top-customers`, { params }),
  axios.get(`${API}/customer-insights`, { params }),
  axios.get(`${API}/sales-performance`, { params })
]);


        setSummary(results[0].data || {});

        setMonthlySales(
          (results[1].data || []).map((item) => ({
            month: new Date(
              item._id.year,
              item._id.month - 1
            ).toLocaleString("en-IN", {
              month: "short"
            }),
            revenue: Number(item.revenue) || 0
          }))
        );

        setCategorySales(
          (results[2].data || []).map((item) => ({
            category: item._id || "Other",
            revenue: Number(item.revenue) || 0
          }))
        );

        setTopProducts(results[3].data || []);
        setRecentSales(results[4].data || []);
        setLowStock(results[5].data || []);
        setCustomerAnalytics(results[6].data || {});
        setTopCustomers(results[7].data || []);
        setCustomerInsights(results[8].data || {});
        
        
const performance = results[9].data || {};

setSalesPerformance(performance);

setRevenueComparison([
  {
    period: "Previous Period",
    revenue: Number(performance.previousRevenue) || 0
  },
  {
    period: "Current Period",
    revenue: Number(performance.currentRevenue) || 0
  }
]);

      } catch (err) {
        console.error("Dashboard error:", err);
        setError(
          "Unable to load dashboard data. Please check the backend."
        );
      } finally {
        setLoading(false);
      }
    };

    if (filterType !== "custom" || (startDate && endDate)) {
      setLoading(true);
      fetchDashboardData();
    } else {
      setLoading(false);
    }

  }, [filterType, startDate, endDate]);

  const formatCurrency = (value = 0) =>

"₹" + Number(value).toLocaleString("en-IN");

const totalCategoryRevenue = categorySales.reduce(
  (total, item) => total + Number(item.revenue || 0),
  0
);


  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="dashboard">

      {/* Sidebar */}
      <aside className="sidebar">

        <h2 className="brand">
          Clothing<span>BI</span>
        </h2>

        <nav>
          <a className="active" href="#overview">▦ Dashboard</a>
          <a href="#sales">◷ Sales Analytics</a>
          <a href="#products">♧ Products</a>
          <a href="#customers">♙ Customers</a>
          <a href="#inventory">▤ Inventory</a>
        </nav>

        <div className="sidebar-footer">
          Clothing Store BI<br />
          <small>Business Intelligence</small>
        </div>

      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Dashboard Header */}
        <header className="topbar">

          <div>
            <h1>Dashboard Overview</h1>
            <p>
              Welcome to your Clothing Store Business Analytics
            </p>
          </div>

          <div className="date-label">
            {new Date().toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric"
            })}
          </div>

        </header>
                {/* Date Filters */}
        <div className="date-filter-section">

          <h3>Filter Sales</h3>

          <div className="filter-buttons">

            <button
              className={filterType === "today" ? "filter-active" : ""}
              onClick={() => setFilterType("today")}
            >
              Today
            </button>

            <button
              className={filterType === "month" ? "filter-active" : ""}
              onClick={() => setFilterType("month")}
            >
              This Month
            </button>

            <button
              className={filterType === "custom" ? "filter-active" : ""}
              onClick={() => setFilterType("custom")}
            >
              Custom Date
            </button>

          </div>

          {filterType === "custom" && (
            <div className="custom-date-inputs">

              <label>
                Start Date
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  max={endDate || undefined}
                />
              </label>

              <label>
                End Date
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  min={startDate || undefined}
                />
              </label>

            </div>
          )}

          {filterType === "custom" && (!startDate || !endDate) && (
            <p>Select both dates to view sales.</p>
          )}

        </div>

        {/* KPI Cards */}
        <section className="kpi-grid" id="overview">

          <div className="kpi-card">
            <div className="kpi-icon">₹</div>
            <p>Total Revenue</p>
            <h2>{formatCurrency(summary.totalRevenue)}</h2>
            <small>Selected period sales revenue</small>
          </div>

          <div className="kpi-card">
            <div className="kpi-icon">▣</div>
            <p>Total Orders</p>
            <h2>{summary.totalOrders || 0}</h2>
            <small>Sales transactions</small>
          </div>

          <div className="kpi-card">
            <div className="kpi-icon">♧</div>
            <p>Total Products</p>
            <h2>{summary.totalProducts || 0}</h2>
            <small>Products in database</small>
          </div>

          <div className="kpi-card">
            <div className="kpi-icon">♙</div>
            <p>Total Customers</p>
            <h2>{summary.totalCustomers || 0}</h2>
            <small>Registered customers</small>
          </div>

        </section>
        {/* Customer Analytics KPI Cards */}
<section className="kpi-grid customer-kpi-grid" id="customers">

  <div className="kpi-card">
    <div className="kpi-icon">♙</div>
    <p>Total Registered Customers</p>
    <h2>{customerAnalytics.totalCustomers || 0}</h2>
    <small>All registered customers</small>
  </div>

  <div className="kpi-card">
    <div className="kpi-icon">✚</div>
    <p>New Customers</p>
    <h2>{customerAnalytics.newCustomers || 0}</h2>
    <small>Customers registered in selected period</small>
  </div>

  <div className="kpi-card">
    <div className="kpi-icon">♧</div>
    <p>Purchasing Customers</p>
    <h2>{customerAnalytics.purchasingCustomers || 0}</h2>
    <small>Customers who purchased in selected period</small>
  </div>

</section>

<section className="kpi-grid customer-insights-grid">
  <div className="kpi-card">
    <div className="kpi-icon">🔁</div>
    <div>
      <p>Repeat Customers</p>
      <h2>{customerInsights.repeatCustomers || 0}</h2>
    </div>
  </div>

  <div className="kpi-card">
    <div className="kpi-icon">🛒</div>
    <div>
      <p>Average Order Value</p>
      <h2>
        ₹{Number(customerInsights.averageOrderValue || 0).toLocaleString("en-IN", {
          maximumFractionDigits: 2
        })}
      </h2>
    </div>
  </div>

  <div className="kpi-card">
    <div className="kpi-icon">💰</div>
    <div>
      <p>Average Customer Spending</p>
      <h2>
        ₹{Number(customerInsights.averageCustomerSpending || 0).toLocaleString("en-IN", {
          maximumFractionDigits: 2
        })}
      </h2>
    </div>
  </div>
</section>

<section className="kpi-grid sales-performance-grid">

  <div className="kpi-card">
    <div className="kpi-icon">📈</div>
    <div>
      <p>Revenue Growth</p>
      <h2>
        {salesPerformance.revenueGrowth > 0 ? "+" : ""}
        {salesPerformance.revenueGrowth || 0}%
      </h2>
      <small>Compared with previous period</small>
    </div>
  </div>

  <div className="kpi-card">
    <div className="kpi-icon">🏆</div>
    <div>
      <p>Best Sales Day</p>
      <h2>
        {salesPerformance.bestSalesDay?._id || "No Data"}
      </h2>
      <small>
        Revenue: ₹{Number(
          salesPerformance.bestSalesDay?.revenue || 0
        ).toLocaleString("en-IN")}
      </small>
    </div>
  </div>

  <div className="kpi-card">
    <div className="kpi-icon">👕</div>
    <div>
      <p>Best-Selling Category</p>
      <h2>
        {salesPerformance.bestSellingCategory?._id || "No Data"}
      </h2>
      <small>
        Revenue: ₹{Number(
          salesPerformance.bestSellingCategory?.revenue || 0
        ).toLocaleString("en-IN")}
      </small>
    </div>
  </div>

</section>



        {/* Sales Charts */}
        <section className="charts-grid" id="sales">

          


          {/* Category-wise Revenue Chart */}
          <div className="panel">
            <h3>Category-wise Revenue</h3>
            <p className="panel-subtitle">
              Sales contribution by category
            </p>

            {categorySales.length === 0 ? (
              <p>No category sales data available for this period.</p>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={categorySales}
                  margin={{ top: 15, right: 20, left: 10, bottom: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis
                    dataKey="category"
                    interval={0}
                    tick={{ fontSize: 13 }}
                  />

                  <YAxis />

                  <Tooltip
                    formatter={(value) => formatCurrency(value)}
                  />

                  <Bar
                    dataKey="revenue"
                    fill="#19a7a0"
                    barSize={50}
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}

          </div>

        </section>

<section className="chart-card revenue-comparison-card">
  <div className="chart-header">
    <h3>Revenue Growth Comparison</h3>
    <p>Current Period vs Previous Period</p>
  </div>

  <ResponsiveContainer width="100%" height={300}>
    <BarChart data={revenueComparison}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="period" />
      <YAxis />
      <Tooltip
        formatter={(value) =>
          `₹${Number(value).toLocaleString("en-IN")}`
        }
      />
      <Bar
        dataKey="revenue"
        fill="#635bdb"
        radius={[8, 8, 0, 0]}
      />
    </BarChart>
  </ResponsiveContainer>
</section>

<section className="panel category-summary">
  <h3>Category Sales Summary</h3>
  <p className="panel-subtitle">
    Revenue contribution by clothing category
  </p>

  {categorySales.length === 0 ? (
    <p>No category data available.</p>
  ) : (
    categorySales.map((item, index) => {
      const percentage =
        totalCategoryRevenue > 0
          ? (Number(item.revenue) / totalCategoryRevenue) * 100
          : 0;

      return (
        <div className="category-summary-row" key={item.category || index}>
          <div className="category-summary-info">
            <strong>{item.category}</strong>
            <span>
              {formatCurrency(item.revenue)} ({percentage.toFixed(1)}%)
            </span>
          </div>

          <div className="category-progress">
            <div
              className="category-progress-fill"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      );
    })
  )}
</section>



        {/* Products and Inventory */}
        <section className="charts-grid" id="products">

          {/* Top Selling Products */}
          <div className="panel">
            <h3>Top Selling Products</h3>
            <p className="panel-subtitle">
              Top 5 products by quantity sold
            </p>

            {topProducts.length === 0 ? (
              <p>No product sales data available for this period.</p>
            ) : (
              topProducts.map((item, index) => (
                <div className="product-row" key={item._id || index}>

                  <div>
                    <strong>
                      {index + 1}. {item.product?.name || "Unknown"}
                    </strong>
                    <small>
                      {item.product?.category || "Other"}
                    </small>
                  </div>

                  <div className="product-sales">
                    <strong>{item.quantitySold} sold</strong>
                    <small>{formatCurrency(item.revenue)}</small>
                  </div>

                </div>
              ))
            )}
          </div>
                    {/* Inventory Alerts */}
          <div className="panel" id="inventory">
            <h3>Inventory Alerts</h3>
            <p className="panel-subtitle">
              Products with stock of 5 or less
            </p>

            <div className="inventory-total">
              {summary.lowStockProducts || 0}
              <span> Low Stock Products</span>
            </div>

            {lowStock.length === 0 ? (
              <p className="success-message">
                All products have sufficient stock.
              </p>
            ) : (
              lowStock.map((item) => (
                <div className="product-row" key={item._id}>
                  <strong>{item.name}</strong>
                  <span className="stock-warning">
                    {item.stock} left
                  </span>
                </div>
              ))
            )}

          </div>

        </section>

        {/* Recent Sales */}
        <section className="panel recent-panel">

          <h3>Recent Sales Transactions</h3>
          <p className="panel-subtitle">
            Latest 10 sales records
          </p>

          <div className="table-wrapper">

            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Customer</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Amount</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {recentSales.length === 0 ? (
                  <tr>
                    <td colSpan="6">
                      No sales records found for this period.
                    </td>
                  </tr>
                ) : (
                  recentSales.map((sale) => (
                    <tr key={sale._id}>
                      <td>{sale.productId?.name || "Unknown"}</td>
                      <td>{sale.customerId?.name || "Unknown"}</td>
                      <td>{sale.productId?.category || "Other"}</td>
                      <td>{sale.quantity}</td>
                      <td>{formatCurrency(sale.totalAmount)}</td>
                      <td>
                        {new Date(sale.date).toLocaleDateString("en-IN")}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

          </div>
        </section>
        {/* Top 5 Customers */}
<section className="panel recent-panel" id="top-customers">

  <h3>Top 5 Customers</h3>

  <p className="panel-subtitle">
    Highest spending customers in the selected period
  </p>

  <div className="table-wrapper">

    <table>
      <thead>
        <tr>
          <th>Rank</th>
          <th>Customer Name</th>
          <th>Email</th>
          <th>Total Orders</th>
          <th>Quantity Purchased</th>
          <th>Total Spending</th>
        </tr>
      </thead>

      <tbody>
        {topCustomers.length === 0 ? (
          <tr>
            <td colSpan="6">
              No customer purchase data available for this period.
            </td>
          </tr>
        ) : (
          topCustomers.map((customer, index) => (
            <tr key={customer.email || index}>
              <td>#{index + 1}</td>
              <td><strong>{customer.name}</strong></td>
              <td>{customer.email}</td>
              <td>{customer.totalOrders}</td>
              <td>{customer.totalQuantity}</td>
              <td>
                <strong>{formatCurrency(customer.totalSpent)}</strong>
              </td>
            </tr>
          ))
        )}
      </tbody>

    </table>

  </div>

</section>

        {/* Footer */}
        <footer className="footer">
          Clothing Store BI Dashboard | MERN Stack Project
        </footer>

      </main>
    </div>
  );
}

export default App;
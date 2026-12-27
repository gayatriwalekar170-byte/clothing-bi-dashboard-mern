# Clothing Store BI Dashboard

A full-stack Business Intelligence dashboard designed to analyze clothing store sales, revenue, customers, products, and inventory.

## Project Overview

The Clothing Store BI Dashboard helps store owners monitor business performance through interactive charts, analytical reports, and key performance indicators (KPIs).

## System Architecture

The following diagram illustrates the architecture and data flow of the Clothing Store BI Dashboard.

```mermaid
flowchart TD
    A[Store Owner / User] --> B[React.js Frontend]
    B --> C[Axios HTTP Requests]
    C <--> D[Express.js REST API]
    D --> E[Node.js Backend Logic]
    E <--> F[MongoDB Database]

    F --- G[Products]
    F --- H[Customers]
    F --- I[Sales]

    D --> J[Analytics and Reports]
    J --> B
    B --> K[Recharts Visualizations]
```


## Key Features

- Sales and revenue analysis
- Total orders and customer statistics
- Monthly sales trend visualization
- Category-wise revenue analysis
- Top-selling products
- Inventory and low-stock alerts
- Recent sales records
- Customer analytics
- Top 5 customers
- Date-based sales filtering

## Technologies Used

**Frontend:** React.js, HTML, CSS, JavaScript

**Backend:** Node.js, Express.js

**Database:** MongoDB

**Charts:** Recharts

**API Communication:** Axios

## Project Structure

```text
clothing-bi-dashboard/
├── client/
├── server/
├── .gitignore
├── package.json
└── README.md
```

## Project Objective

To develop a centralized business intelligence dashboard that helps clothing store owners understand sales performance, customer behavior, product demand, and inventory status.

## Project Status

Developed as an MSc Computer Science project.

## Dashboard Preview

### Screenshot 1
![Dashboard 1](Screenshots/dashboard.png1.png)

### Screenshot 2
![Dashboard 2](Screenshots/dashboard.png2.png)

### Screenshot 3
![Dashboard 3](Screenshots/dashboard.png3.png)

### Screenshot 4
![Dashboard 4](Screenshots/dashboard.png4.png)

### Screenshot 5
![Dashboard 5](Screenshots/dashboard.png5.png)

### Screenshot 6
![Dashboard 6](Screenshots/dashboard.png6.png)

### Screenshot 7
![Dashboard 7](Screenshots/dashboard.png7.png)
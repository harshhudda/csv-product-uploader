# 🛍️ CSV Product Uploader

A backend service for uploading, validating, and managing product catalogs via CSV files — built with **Node.js**, **Express**, **SQLite**, and **Docker**.

---

## ✨ Features

- ✅ Upload products using a CSV file
- ✅ Validates price, quantity, and required fields
- ✅ Stores valid entries in SQLite using Sequelize ORM
- ✅ Exposes REST APIs to list and search products
- ✅ Paginated + filterable search API
- ✅ Jest unit tests for controller logic
- ✅ Dockerized for quick deployment

---

## 🗂️ Tech Stack

- Node.js + Express
- SQLite with Sequelize ORM
- Multer for file uploads
- CSV parsing with `csv-parse/sync`
- Jest for unit tests
- Docker for containerization

---

## 🚀 Getting Started

### 🔹 Run Locally (Without Docker)

```bash
git clone https://github.com/your-username/product-catalog-api.git
cd product-catalog-api

# Install dependencies
npm install

# Start the server
npm start
```

Access the app at: `http://localhost:5000`

---

### 🐳 Run with Docker

```bash
# Build the image
docker build -t product-service .

# Run the container
docker run -p 5000:5000 product-service
```

Access it at: `http://localhost:5000`

---

## 📡 API Examples

### 1. **Upload CSV**

```bash
curl -X POST -F "file=@./uploads/products.csv" http://localhost:5000/upload
```

Success Response:

```json
{
  "stored": 18,
  "failed": [
    { "row": 5, "error": "price cannot exceed mrp" }
  ]
}
```

---

### 2. **List Products**

```bash
curl http://localhost:5000/products
```

With pagination:

```bash
curl "http://localhost:5000/products?page=2&limit=5"
```

---

### 3. **Search Products**

```bash
curl "http://localhost:5000/products/search?brand=BrandX&minPrice=500&maxPrice=1500"
```

---

## 📊 Example CSV Format

```csv
sku,name,brand,color,size,mrp,price,quantity
TSHIRT-001,Cotton Tee,BrandX,Red,M,799,499,10
JEANS-002,Skinny Jeans,BrandY,Black,32,1999,1599,15
```

---

## 🧪 Running Tests

This project includes unit tests for:
- ➕ Upload and CSV validation logic
- 🔍 Product listing with filters and pagination
- ⚠️ Edge cases like DB errors and file cleanup

### 📦 Run Tests

```bash
npm install     # if not already done
npm test
```

### ✅ Example Output

```bash
PASS  __tests__/upload.controller.test.js
PASS  __tests__/product.controller.test.js

Test Suites: 2 passed
Tests:       5 passed
```

---

## 📁 Project Structure

```
project-root/
├── src/
│   └── controllers/
│   └── routes/
│   └── models/
│   └── lib/
├── __tests__/                 # Jest tests
├── uploads/                  # For uploaded files
├── database.sqlite           # SQLite DB (runtime)
├── Dockerfile
├── .gitignore
├── package.json
```

---

## 📌 Validation Rules

- All rows must include: `sku`, `name`, `brand`, `mrp`, `price`
- Price must be <= MRP
- Quantity must be ≥ 0

---

## 🙌 Author

Built by **Harsh** as part of the Streamoid backend take-home assignment.

---

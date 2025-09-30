const express = require("express");
const cors = require("cors");
const adminRoutes = require("./routes/admin");
require("dotenv").config();
const profileRoutes = require("./routes/profile");
const authRoutes = require("./routes/auth");
const productRoutes = require("./routes/products");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/profile", profileRoutes);
app.use("/uploads", express.static("uploads"));
app.use("/api/admin", adminRoutes);

app.listen(5000, () => console.log("Server running on http://localhost:5000"));

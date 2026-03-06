const User = require("./models/User");
const studentRoutes = require("./src/routes/studentRoutes");
const session = require("express-session");
const Company = require("./models/Company");
console.log("NEW VERSION - FINAL");

require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const Student = require("./models/Student");

const app = express();
const PORT = process.env.PORT || 3000;

// ================= MIDDLEWARE =================

// ================= MIDDLEWARE =================

app.use(cors({
  origin: true,
  credentials: true
}));

app.use(express.json());
app.use(express.static("public"));

app.use(session({
  secret: "supersecretkey",
  resave: false,
  saveUninitialized: false
}));

// ✅ ROUTES AFTER SESSION
app.use("/api/students", studentRoutes);
// ================= MONGODB =================

if (!process.env.MONGO_URI) {
  console.log("❌ MONGO_URI not found");
  process.exit(1);
}

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ MongoDB Error:", err));

// ================= LOGIN =================
app.post("/login", async (req, res) => {

  const { email, password } = req.body;

  const user = await User.findOne({ email, password });

  if (!user) {
    return res.json({ success: false });
  }

  // Session me ye store hoga
  req.session.userId = user._id;
  req.session.companyId = user.companyId;
  req.session.role = user.role;

  res.json({ success: true });
});


// ================= CREATE ADMIN =================
app.get("/create-admin", async (req, res) => {

  const company = await Company.findOne();

  if (!company) {
    return res.send("No company found");
  }

  const existing = await User.findOne({ email: company.email });

  if (existing) {
    return res.send("Admin already exists");
  }

  await User.create({
    name: "Admin",
    email: company.email,
    password: company.password,
    role: "admin",
    companyId: company._id
  });

  res.send("Admin user created");
});

// ================= START SERVER =================
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});


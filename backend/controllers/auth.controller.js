// backend/controllers/auth.controller.js

import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

/* -----------------------------------------
   EMAIL SYSTEM DISABLED FOR NOW
   YOU CAN ENABLE LATER ANYTIME
------------------------------------------ */

// REGISTER (NO EMAIL, NO APPROVAL)
export const register = async (req, res) => {
  try {
    const { name, mobile, email, password } = req.body;

    if (!name || !mobile || !email || !password)
      return res.status(400).json({ message: "All fields required" });

    if (!/^\d{10}$/.test(mobile))
      return res.status(400).json({ message: "Mobile must be 10 digits" });

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing)
      return res.status(400).json({ message: "User with email exists" });

    const hashed = await bcrypt.hash(password, 10);

    // DIRECT ACTIVE USER
    const newUser = await User.create({
      name,
      mobile,
      email: email.toLowerCase(),
      password: hashed,
      approvedBy: "SYSTEM",
      status: "active",
      role: "user"
    });

    return res.status(201).json({
      message: "Registration successful! You can now login.",
      userId: newUser._id
    });

  } catch (err) {
    console.error("Register err:", err);
    return res.status(500).json({ message: "Server error" });
  }
};


// LOGIN
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user)
      return res.status(400).json({ message: "Invalid email or password" });

    if (user.status !== "active")
      return res.status(403).json({ message: "User not approved" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok)
      return res.status(400).json({ message: "Invalid email or password" });

    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({ message: "Login successful", token, user });

  } catch (err) {
    console.log("Login error", err);
    return res.status(500).json({ message: "Server error" });
  }
};


/* -----------------------------------------
   APPROVAL SYSTEM DISABLED
------------------------------------------ */

// export const approveUser = async (req, res) => {
//   return res.status(403).send("Approval system disabled for now.");
// };

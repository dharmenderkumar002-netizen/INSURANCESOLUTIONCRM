// server.js (FINAL CORRECTED VERSION)

import * as dotenv from "dotenv";
dotenv.config();

// -----------------------
// IMPORTS
// -----------------------
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import bodyParser from "body-parser";
import multer from "multer";
import { connectDB } from "./config/db.js";

// -----------------------
// FIX __dirname + __filename
// -----------------------
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Multer कॉन्फ़िगरेशन (यह कॉन्फ़िगरेशन यहीं लोकल रहता है)
const upload = multer({ dest: 'uploads/' });
// -----------------------

// -----------------------
// CREATE APP
// -----------------------
const app = express();

// -----------------------
// MIDDLEWARES
// -----------------------
app.use(cors());
// JSON डेटा पार्स करने के लिए
app.use(bodyParser.json({ limit: "10mb" }));
// URL-encoded डेटा पार्स करने के लिए
app.use(bodyParser.urlencoded({ extended: true }));

// -----------------------
// STATIC FRONTEND FOLDER
// -----------------------
app.use("/", express.static(path.resolve(__dirname, "../frontend")));
app.use("/pages", express.static(path.resolve(__dirname, "../frontend/pages")));
app.use("/assets", express.static(path.resolve(__dirname, "../frontend/assets")));
app.use("/images", express.static(path.resolve(__dirname, "../frontend/images")));
app.use("/styles", express.static(path.resolve(__dirname, "../frontend/styles")));

console.log("STATIC PATH ROOT:", path.resolve(__dirname, "../frontend"));

// -----------------------
// ROUTES IMPORT
// -----------------------
import authRoutes from "./routes/auth.routes.js";
import customerRoutes from "./routes/customer.routes.js";
import gicRoutes from "./routes/gic.routes.js";
import healthRoutes from "./routes/health.routes.js";
import licRoutes from "./routes/lic.routes.js";
import nonmotorRoutes from "./routes/nonmotor.routes.js";
import trackRoutes from "./routes/track.routes.js";
// ✅ UPDATED: Purane expenseRoutes ko naye file path se replace kiya
import dealerExpenseRoutes from "./routes/dealer-expenses.routes.js"; 
import masterRoutes from "./routes/master.routes.js";
import settingsRoutes from "./routes/settings.routes.js";
import renewalRoutes from "./routes/renewals.routes.js";

// -----------------------
// START SERVER FUNCTION
// -----------------------
async function startServer() {
  await connectDB(process.env.MONGO_URI);
  console.log("MongoDB connected");

  // API ROUTES
  app.use("/api/auth", authRoutes);
  app.use("/api/customer", customerRoutes);
  app.use("/api/gic", gicRoutes);
  app.use("/api/health", healthRoutes);
  app.use("/api/lic", licRoutes);
  app.use("/api/nonmotor", nonmotorRoutes);
  app.use("/api/track", trackRoutes);
  // ✅ UPDATED: Naya route register kiya
  app.use("/api/expenses", dealerExpenseRoutes); 
  app.use("/api/master", masterRoutes);
  app.use("/api/settings", settingsRoutes);
  app.use("/api/renewals", renewalRoutes);

  app.get("/register", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend/pages/register.html"));
  });

  // START SERVER
  const PORT = process.env.PORT || 4000;
  app.listen(PORT, () =>
    console.log(`Server running on http://localhost:${PORT}`)
  );
}

console.log("SMTP_USER:", process.env.SMTP_USER);
console.log("SMTP_PASS:", process.env.SMTP_PASS);
console.log("MONGO_URI:", process.env.MONGO_URI);

// -----------------------
// RUN SERVER
// -----------------------
startServer();

// -----------------------
// EXPORTS
// -----------------------
// export { upload };
import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import { configureCloudinary } from "./config/cloudinary.js";
import authRoutes from "./routes/authRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";

// Load environment variables
dotenv.config();

// Validate required environment variables
const requiredEnvVars = {
  MONGO_URI: process.env.MONGO_URI,
  JWT_SECRET: process.env.JWT_SECRET
};

const missingVars = Object.entries(requiredEnvVars)
  .filter(([key, value]) => !value || value.includes("your_"))
  .map(([key]) => key);

if (missingVars.length > 0) {
  console.error("\n❌ Missing required environment variables:");
  missingVars.forEach(v => console.error(`  - ${v}`));
  console.error("\nPlease check your .env file in the server directory.\n");
  process.exit(1);
}

// Configure Cloudinary (non-blocking, just warns if not set)
configureCloudinary();

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
    credentials: true
  })
);
app.use(express.json());
app.use(morgan("dev"));

app.get("/", (_req, res) => {
  res.send("Event Management API running");
});

app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/bookings", bookingRoutes);

const PORT = process.env.PORT || 5001;

// Connect to database and start server
connectDB()
  .then(() => {
    const server = app.listen(PORT, () => {
      console.log(`\n🚀 Server running on port ${PORT}`);
      console.log(`📡 API available at http://localhost:${PORT}`);
      console.log(`🌐 Client origin: ${process.env.CLIENT_ORIGIN || "http://localhost:5173"}\n`);
    });

    // Handle port errors gracefully
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`\n❌ Port ${PORT} is already in use!`);
        console.error(`💡 Solutions:`);
        console.error(`  1. Stop the other process using port ${PORT}`);
        console.error(`  2. Change PORT in .env file to a different port (e.g., 5002, 5003)`);
        console.error(`  3. Find and kill the process: netstat -ano | findstr :${PORT}\n`);
        process.exit(1);
      } else {
        console.error("\n❌ Server error:", err.message);
        process.exit(1);
      }
    });
  })
  .catch((err) => {
    console.error("\n❌ Failed to start server:", err.message);
    process.exit(1);
  });



import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import weatherRoutes from "./src/weatherService.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/weather", weatherRoutes);

// Health check
app.get("/", (req, res) => {
  res.json({
    message: "Weather Voice Assistant API",
    status: "running",
    endpoints: {
      weather: "/api/weather",
    },
  });
});

// Error handling middleware

app.use((err, req, res, next) => {
  console.error("Error:", err);
  res.status(500).json({
    error: "Internal server error",
    message: err.message,
  });
});

// Start server
app.listen(PORT, () => {
  console.log(` Server is running on http://localhost:${PORT}`);
  console.log(` Weather API endpoint: http://localhost:${PORT}/api/weather`);
});

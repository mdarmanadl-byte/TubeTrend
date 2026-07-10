import "dotenv/config";
import cors from "cors";
import express from "express";
import apiRouter from "./routes/api.js";

const app = express();
const port = Number(process.env.PORT || 4000);

app.use(
  cors({
    origin: process.env.CORS_ORIGIN?.split(",") || "*",
  }),
);
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({
    name: "TubeTrend AI API",
    status: "ok",
    docs: {
      health: "/api/health",
      discover: "/api/discover?query=material%20science",
      summary: "/api/videos/:videoId/summary",
    },
  });
});

app.use("/api", apiRouter);

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(error.statusCode || 500).json({
    error: error.message || "Unexpected server error",
  });
});

app.listen(port, () => {
  console.log(`TubeTrend AI API running on http://localhost:${port}`);
});

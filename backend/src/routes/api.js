import { Router } from "express";
import { generateSummary } from "../services/summaryService.js";
import {
  discoverVideos,
  getApiMode,
  getVideoById,
} from "../services/youtubeService.js";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    mode: getApiMode(),
    timestamp: new Date().toISOString(),
  });
});

router.get("/discover", async (req, res, next) => {
  try {
    const query = String(req.query.query || "material science").trim();
    const maxResults = Math.min(Math.max(Number(req.query.maxResults || 8), 3), 15);
    const minLikability = Math.max(Number(req.query.minLikability || 1.5), 0);
    const durationGroup = String(req.query.durationGroup || "all").trim();
    const sortBy = String(req.query.sortBy || "quality").trim();

    const results = await discoverVideos({
      durationGroup,
      query,
      maxResults,
      minLikability,
      sortBy,
    });

    res.json(results);
  } catch (error) {
    next(error);
  }
});

router.get("/videos/:videoId/summary", async (req, res, next) => {
  try {
    const videoId = String(req.params.videoId || "").trim();
    if (!videoId) {
      return res.status(400).json({ error: "Video id is required" });
    }

    const video = await getVideoById(videoId);
    const summary = await generateSummary(video);

    res.json({
      video,
      summary,
    });
  } catch (error) {
    next(error);
  }
});

export default router;

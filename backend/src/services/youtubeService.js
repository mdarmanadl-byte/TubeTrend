import { buildMockDiscoverResponse, getMockVideoById } from "../data/mockVideos.js";
import {
  buildTopicFingerprint,
  normalizeYouTubeVideo,
  scoreVideos,
} from "../utils/videoMetrics.js";

const YOUTUBE_API_BASE = "https://www.googleapis.com/youtube/v3";
const SHORT_VIDEO_MAX_SECONDS = 60;

function getYouTubeApiKey() {
  return process.env.YOUTUBE_API_KEY;
}

function isQuotaExceededError(error) {
  const message = String(error?.message || "");
  return error?.statusCode === 403 && (
    message.includes("quotaExceeded") ||
    message.includes("youtube.quota")
  );
}

export function getApiMode() {
  return getYouTubeApiKey() ? "live" : "demo";
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    const payload = await response.text();
    const error = new Error(`YouTube API error: ${response.status} ${payload}`);
    error.statusCode = response.status;
    throw error;
  }

  return response.json();
}

async function searchVideoIds(query, maxResults) {
  const youtubeApiKey = getYouTubeApiKey();
  const url = new URL(`${YOUTUBE_API_BASE}/search`);
  url.searchParams.set("key", youtubeApiKey);
  url.searchParams.set("part", "snippet");
  url.searchParams.set("type", "video");
  url.searchParams.set("videoEmbeddable", "true");
  url.searchParams.set("maxResults", String(maxResults));
  url.searchParams.set("safeSearch", "moderate");
  url.searchParams.set("q", query);

  const data = await fetchJson(url);
  return (data.items || [])
    .map((item) => item.id?.videoId)
    .filter(Boolean);
}

function filterVideosByDuration(videos, durationGroup = "all") {
  if (durationGroup === "under-1-min") {
    return videos.filter((video) => video.durationSeconds > 0 && video.durationSeconds < SHORT_VIDEO_MAX_SECONDS);
  }

  if (durationGroup === "over-1-min") {
    return videos.filter((video) => video.durationSeconds >= SHORT_VIDEO_MAX_SECONDS);
  }

  return videos;
}

async function fetchVideoDetails(videoIds) {
  if (!videoIds.length) {
    return [];
  }

  const youtubeApiKey = getYouTubeApiKey();
  const url = new URL(`${YOUTUBE_API_BASE}/videos`);
  url.searchParams.set("key", youtubeApiKey);
  url.searchParams.set("part", "snippet,statistics,contentDetails");
  url.searchParams.set("id", videoIds.join(","));

  const data = await fetchJson(url);
  return (data.items || []).map(normalizeYouTubeVideo);
}

export async function discoverVideos({
  durationGroup = "all",
  query,
  maxResults,
  minLikability,
  sortBy = "quality",
}) {
  if (!getYouTubeApiKey()) {
    return buildMockDiscoverResponse({
      durationGroup,
      query,
      maxResults,
      minLikability,
      sortBy,
    });
  }

  try {
    const candidateCount = Math.min(Math.max(maxResults * 4, 12), 30);
    const videoIds = await searchVideoIds(query, candidateCount);
    const videos = await fetchVideoDetails(videoIds);
    const filteredVideos = filterVideosByDuration(videos, durationGroup);
    const rankedVideos = scoreVideos(filteredVideos, minLikability, sortBy).slice(0, maxResults);

    return {
      durationGroup,
      query,
      sortBy,
      topicFingerprint: buildTopicFingerprint(query),
      source: "live",
      resultCount: rankedVideos.length,
      totals: {
        totalViews: rankedVideos.reduce((sum, video) => sum + video.viewCount, 0),
        averageLikability:
          rankedVideos.length > 0
            ? Number(
                (
                  rankedVideos.reduce(
                    (sum, video) => sum + (video.likabilityRatio || 0),
                    0,
                  ) / rankedVideos.length
                ).toFixed(2),
              )
            : 0,
      },
      videos: rankedVideos,
    };
  } catch (error) {
    if (isQuotaExceededError(error)) {
      return {
        ...buildMockDiscoverResponse({
          durationGroup,
          query,
          maxResults,
          minLikability,
          sortBy,
        }),
        fallbackReason: "YouTube API quota exceeded",
        source: "demo",
      };
    }

    throw error;
  }
}

export async function getVideoById(videoId) {
  if (videoId.startsWith("demo-")) {
    return getMockVideoById(videoId);
  }

  if (!getYouTubeApiKey()) {
    return getMockVideoById(videoId);
  }

  try {
    const videos = await fetchVideoDetails([videoId]);
    if (!videos.length) {
      const error = new Error("Video not found");
      error.statusCode = 404;
      throw error;
    }

    return videos[0];
  } catch (error) {
    if (isQuotaExceededError(error)) {
      const quotaError = new Error("YouTube API quota exceeded. Try again later or use demo results.");
      quotaError.statusCode = 503;
      throw quotaError;
    }

    throw error;
  }
}

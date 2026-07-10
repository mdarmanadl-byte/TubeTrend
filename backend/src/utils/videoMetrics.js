function toNumber(value) {
  const parsed = Number(value || 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function parseDuration(isoDuration) {
  if (!isoDuration) {
    return {
      durationSeconds: 0,
      durationLabel: "N/A",
    };
  }

  const match = isoDuration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  const hours = Number(match?.[1] || 0);
  const minutes = Number(match?.[2] || 0);
  const seconds = Number(match?.[3] || 0);
  const totalSeconds = hours * 3600 + minutes * 60 + seconds;

  if (hours > 0) {
    return {
      durationSeconds: totalSeconds,
      durationLabel: `${hours}h ${minutes}m`,
    };
  }

  if (minutes === 0 && seconds > 0) {
    return {
      durationSeconds: totalSeconds,
      durationLabel: `${seconds} sec`,
    };
  }

  return {
    durationSeconds: totalSeconds,
    durationLabel: `${Math.max(minutes, 1)} min`,
  };
}

export function normalizeYouTubeVideo(item) {
  const viewCount = toNumber(item.statistics?.viewCount);
  const likeCount = toNumber(item.statistics?.likeCount);
  const commentCount = toNumber(item.statistics?.commentCount);
  const likabilityRatio =
    viewCount > 0 ? Number(((likeCount / viewCount) * 100).toFixed(2)) : 0;
  const { durationSeconds, durationLabel } = parseDuration(
    item.contentDetails?.duration,
  );

  return {
    id: item.id,
    title: item.snippet?.title || "Untitled video",
    channelTitle: item.snippet?.channelTitle || "Unknown channel",
    description: item.snippet?.description || "",
    publishedAt: item.snippet?.publishedAt,
    thumbnail:
      (item.id ? `https://i.ytimg.com/vi/${item.id}/hqdefault.jpg` : "") ||
      item.snippet?.thumbnails?.high?.url ||
      item.snippet?.thumbnails?.medium?.url ||
      item.snippet?.thumbnails?.default?.url ||
      "",
    viewCount,
    likeCount,
    commentCount,
    likabilityRatio,
    durationSeconds,
    durationLabel,
    url: `https://www.youtube.com/watch?v=${item.id}`,
  };
}

function qualityScore(video) {
  const viewSignal = Math.log10(video.viewCount + 1) * 8;
  const interactionSignal = Math.log10(video.commentCount + 10) * 4;
  return Number((video.likabilityRatio * 5 + viewSignal + interactionSignal).toFixed(2));
}

function publishedTimestamp(video) {
  const timestamp = Date.parse(video.publishedAt || "");
  return Number.isFinite(timestamp) ? timestamp : 0;
}

function compareVideos(left, right, sortBy = "quality") {
  if (sortBy === "newest") {
    return publishedTimestamp(right) - publishedTimestamp(left);
  }

  if (sortBy === "likes") {
    return right.likeCount - left.likeCount;
  }

  if (sortBy === "views") {
    return right.viewCount - left.viewCount;
  }

  if (sortBy === "likability") {
    return right.likabilityRatio - left.likabilityRatio;
  }

  return right.qualityScore - left.qualityScore;
}

function hydrateMetrics(video) {
  const viewCount = toNumber(video.viewCount);
  const likeCount = toNumber(video.likeCount);
  const commentCount = toNumber(video.commentCount);
  const likabilityRatio =
    typeof video.likabilityRatio === "number"
      ? video.likabilityRatio
      : viewCount > 0
        ? Number(((likeCount / viewCount) * 100).toFixed(2))
        : 0;

  return {
    ...video,
    viewCount,
    likeCount,
    commentCount,
    likabilityRatio,
  };
}

export function scoreVideos(videos, minLikability = 0, sortBy = "quality") {
  return videos
    .map((video) => {
      const hydrated = hydrateMetrics(video);
      return {
        ...hydrated,
        qualityScore: qualityScore(hydrated),
      };
    })
    .filter((video) => video.likabilityRatio >= minLikability)
    .sort((left, right) => compareVideos(left, right, sortBy))
    .map((video, index) => ({
      ...video,
      rank: index + 1,
    }));
}

export function buildTopicFingerprint(query) {
  const sanitized = query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 5)
    .join(" / ");

  return `${sanitized} / engagement-ranked / transcript-ready`;
}

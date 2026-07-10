const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000/api";

async function request(path) {
  const response = await fetch(`${API_BASE}${path}`);
  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload.error || "Request failed");
  }

  return payload;
}

export function discoverVideos({
  query,
  minLikability,
  maxResults,
  durationGroup,
  sortBy,
}) {
  const params = new URLSearchParams({
    query,
    minLikability: String(minLikability),
    maxResults: String(maxResults),
    durationGroup,
    sortBy,
  });

  return request(`/discover?${params.toString()}`);
}

export function fetchVideoSummary(videoId) {
  return request(`/videos/${videoId}/summary`);
}

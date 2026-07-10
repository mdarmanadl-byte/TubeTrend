import { scoreVideos } from "../utils/videoMetrics.js";

function createMockVideos(query) {
  return [
    {
      id: "demo-quick-short",
      title: `${query} in 45 seconds: the fastest revision sprint`,
      channelTitle: "Nano Learning Loop",
      description:
        "A short recap built for quick revision, high-level recall, and one-core-idea retention.",
      publishedAt: "2025-10-19T11:20:00Z",
      thumbnail:
        "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=80",
      viewCount: 226000,
      likeCount: 15400,
      commentCount: 241,
      durationSeconds: 45,
      durationLabel: "45 sec",
      url: "https://www.youtube.com/watch?v=demo-quick-short",
    },
    {
      id: "demo-material-science",
      title: `${query}: concepts explained with real engineering examples`,
      channelTitle: "Campus Concepts Lab",
      description:
        "A structured walkthrough that turns abstract theory into exam-ready intuition and practical examples.",
      publishedAt: "2025-11-12T10:00:00Z",
      thumbnail:
        "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80",
      viewCount: 184000,
      likeCount: 11800,
      commentCount: 692,
      durationSeconds: 2160,
      durationLabel: "36 min",
      url: "https://www.youtube.com/watch?v=demo-material-science",
    },
    {
      id: "demo-fullstack-roadmap",
      title: `The no-fluff ${query} roadmap every student can follow`,
      channelTitle: "Build Better Systems",
      description:
        "A roadmap-first tutorial focused on sequencing, tradeoffs, and common learning bottlenecks.",
      publishedAt: "2025-09-03T16:30:00Z",
      thumbnail:
        "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=900&q=80",
      viewCount: 296000,
      likeCount: 17900,
      commentCount: 1031,
      durationSeconds: 1680,
      durationLabel: "28 min",
      url: "https://www.youtube.com/watch?v=demo-fullstack-roadmap",
    },
    {
      id: "demo-problem-solving",
      title: `${query} problem solving session with intuition and shortcuts`,
      channelTitle: "Deep Study Sprint",
      description:
        "A guided session that focuses on how to think through hard questions rather than memorize patterns.",
      publishedAt: "2025-07-21T08:45:00Z",
      thumbnail:
        "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80",
      viewCount: 98000,
      likeCount: 7200,
      commentCount: 414,
      durationSeconds: 2520,
      durationLabel: "42 min",
      url: "https://www.youtube.com/watch?v=demo-problem-solving",
    },
    {
      id: "demo-interview-style",
      title: `${query} from basics to advanced in one focused session`,
      channelTitle: "Interview to Industry",
      description:
        "A compact lecture that bridges fundamentals, implementation details, and interview-level framing.",
      publishedAt: "2025-12-08T13:15:00Z",
      thumbnail:
        "https://images.unsplash.com/photo-1513258496099-48168024aec0?auto=format&fit=crop&w=900&q=80",
      viewCount: 143000,
      likeCount: 9400,
      commentCount: 578,
      durationSeconds: 1980,
      durationLabel: "33 min",
      url: "https://www.youtube.com/watch?v=demo-interview-style",
    },
  ];
}

function filterVideosByDuration(videos, durationGroup = "all") {
  if (durationGroup === "under-1-min") {
    return videos.filter((video) => video.durationSeconds > 0 && video.durationSeconds < 60);
  }

  if (durationGroup === "over-1-min") {
    return videos.filter((video) => video.durationSeconds >= 60);
  }

  return videos;
}

export function buildMockDiscoverResponse({
  durationGroup = "all",
  query,
  maxResults,
  minLikability,
  sortBy = "quality",
}) {
  const rankedVideos = scoreVideos(
    filterVideosByDuration(createMockVideos(query), durationGroup),
    minLikability,
    sortBy,
  ).slice(0, maxResults);

  return {
    durationGroup,
    query,
    sortBy,
    topicFingerprint: `${query} / demo dataset / student learning`,
    source: "demo",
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
}

export function getMockVideoById(videoId) {
  const videos = scoreVideos(createMockVideos("material science"), 0);
  const match = videos.find((video) => video.id === videoId) || videos[0];

  return match;
}

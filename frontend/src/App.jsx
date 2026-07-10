
import React, { useEffect, useMemo, useState } from "react";
import { discoverVideos, fetchVideoSummary } from "./api";
import HeroSection from "./components/HeroSection";
import ResultsSection from "./components/ResultsSection";
import StatsGrid from "./components/StatsGrid";
import TopicFingerprint from "./components/TopicFingerprint";
import { formatNumber } from "./utils/formatters";

export default function App() {
  const [query, setQuery] = useState("material science");
  const [submittedQuery, setSubmittedQuery] = useState("material science");
  const [durationGroup, setDurationGroup] = useState("all");
  const [sortBy, setSortBy] = useState("quality");
  const [minLikability, setMinLikability] = useState(1.5);
  const [maxResults, setMaxResults] = useState(8);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [data, setData] = useState({
    videos: [],
    resultCount: 0,
    totals: { totalViews: 0, averageLikability: 0 },
    source: "demo",
    topicFingerprint: "",
  });
  const [activeSummaryId, setActiveSummaryId] = useState("");
  const [summaryLoadingId, setSummaryLoadingId] = useState("");
  const [summaryCache, setSummaryCache] = useState({});

  useEffect(() => {
    let cancelled = false;

    async function loadVideos() {
      setLoading(true);
      setError("");

      try {
        const payload = await discoverVideos({
          durationGroup,
          query: submittedQuery,
          minLikability,
          maxResults,
          sortBy,
        });

        if (!cancelled) {
          setData(payload);
          if (payload.videos.length > 0) {
            setActiveSummaryId(payload.videos[0].id);
          }
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadVideos();

    return () => {
      cancelled = true;
    };
  }, [submittedQuery, minLikability, maxResults, durationGroup, sortBy]);

  const statCards = useMemo(
    () => [
      {
        label: "Videos ranked",
        value: data.resultCount,
      },
      {
        label: "Total reachable views",
        value: formatNumber(data.totals.totalViews),
      },
      {
        label: "Avg. likability",
        value: `${data.totals.averageLikability}%`,
      },
      {
        label: "Mode",
        value: data.source === "live" ? "Live API" : "Demo dataset",
      },
    ],
    [data],
  );

  async function handleSummaryOpen(videoId) {
    setActiveSummaryId(videoId);
    if (summaryCache[videoId]) {
      return;
    }

    setSummaryLoadingId(videoId);
    try {
      const payload = await fetchVideoSummary(videoId);
      setSummaryCache((current) => ({
        ...current,
        [videoId]: payload.summary,
      }));
    } catch (requestError) {
      setSummaryCache((current) => ({
        ...current,
        [videoId]: {
          provider: "error",
          tlDr: requestError.message,
          keyTakeaways: [],
          whyItMatters: "Summary generation failed for this video.",
          difficulty: "Unknown",
          transcriptHighlights: [],
          transcriptAvailable: false,
          transcriptWordCount: 0,
          transcriptPreview: "",
        },
      }));
    } finally {
      setSummaryLoadingId("");
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    setSubmittedQuery(query.trim() || "material science");
  }

  function handleTopicSelect(topic) {
    setQuery(topic);
    setSubmittedQuery(topic);
  }

  return (
    <div className="app-shell">
      <div className="background-glow background-glow-left" />
      <div className="background-glow background-glow-right" />

      <main className="layout">
        <HeroSection
          durationGroup={durationGroup}
          maxResults={maxResults}
          minLikability={minLikability}
          onDurationGroupChange={setDurationGroup}
          onMaxResultsChange={setMaxResults}
          onMinLikabilityChange={setMinLikability}
          onQueryChange={setQuery}
          onSortByChange={setSortBy}
          onSubmit={handleSubmit}
          onTopicSelect={handleTopicSelect}
          query={query}
          sortBy={sortBy}
        />

        <StatsGrid statCards={statCards} />

        <TopicFingerprint
          source={data.source}
          topicFingerprint={data.topicFingerprint}
        />

        <ResultsSection
          activeSummaryId={activeSummaryId}
          error={error}
          loading={loading}
          onSummaryOpen={handleSummaryOpen}
          summaryCache={summaryCache}
          summaryLoadingId={summaryLoadingId}
          videos={data.videos}
        />
      </main>
    </div>
  );
}

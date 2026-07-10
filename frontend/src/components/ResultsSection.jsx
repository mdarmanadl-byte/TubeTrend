import React from "react";
import VideoCard from "./VideoCard";

export default function ResultsSection({
  activeSummaryId,
  error,
  loading,
  onSummaryOpen,
  summaryCache,
  summaryLoadingId,
  videos,
}) {
  return (
    <section className="results-section">
      <div className="section-heading">
        <div>
          <span className="section-label">Discovery feed</span>
          <h2>Ranked learning videos</h2>
        </div>
        {loading ? <span className="status-text">Refreshing results...</span> : null}
      </div>

      {error ? <div className="error-card">{error}</div> : null}

      <div className="results-grid">
        {videos.map((video) => (
          <VideoCard
            key={video.id}
            isActive={activeSummaryId === video.id}
            isLoadingSummary={summaryLoadingId === video.id}
            onSummaryOpen={onSummaryOpen}
            summary={summaryCache[video.id]}
            video={video}
          />
        ))}
      </div>

      {!loading && videos.length === 0 && !error ? (
        <div className="empty-card">
          No results passed the likability threshold. Lower the filter and try again.
        </div>
      ) : null}
    </section>
  );
}


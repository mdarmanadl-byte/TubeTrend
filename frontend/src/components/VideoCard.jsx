import React from "react";
import SummaryPanel from "./SummaryPanel";
import { formatDate, formatNumber } from "../utils/formatters";
import { buildDescriptionPoints } from "../utils/descriptions";

export default function VideoCard({
  isActive,
  isLoadingSummary,
  onSummaryOpen,
  summary,
  video,
}) {
  const descriptionPoints = buildDescriptionPoints(video.description);

  return (
    <article className="video-card">
      <div className="video-thumb-wrap">
        <img src={video.thumbnail} alt={video.title} className="video-thumb" />
        <div className="rank-badge">#{video.rank}</div>
      </div>

      <div className="video-body">
        <div className="video-meta">
          <span>{video.channelTitle}</span>
          <span>{formatDate(video.publishedAt)}</span>
        </div>

        <h3>{video.title}</h3>
        <div className="video-description-points">
          {descriptionPoints.map((point) => (
            <div key={point} className="description-point">
              <span className="description-point-marker" />
              <span>{point}</span>
            </div>
          ))}
        </div>

        <div className="metric-row">
          <div className="metric-pill">
            <span>Likability</span>
            <strong>{video.likabilityRatio}%</strong>
          </div>
          <div className="metric-pill">
            <span>Views</span>
            <strong>{formatNumber(video.viewCount)}</strong>
          </div>
          <div className="metric-pill">
            <span>Duration</span>
            <strong>{video.durationLabel}</strong>
          </div>
          <div className="metric-pill">
            <span>Quality score</span>
            <strong>{video.qualityScore}</strong>
          </div>
        </div>

        <div className="action-row">
          <button
            className="summary-button"
            type="button"
            onClick={() => onSummaryOpen(video.id)}
          >
            {isLoadingSummary ? "Reading transcript..." : "Generate summary"}
          </button>

          <a
            className="watch-link"
            href={video.url}
            target="_blank"
            rel="noreferrer"
          >
            Watch on YouTube
          </a>
        </div>

        {isActive && summary ? <SummaryPanel summary={summary} /> : null}
      </div>
    </article>
  );
}

import React from "react";
import { starterTopics } from "../constants/topics";

export default function HeroSection({
  durationGroup,
  maxResults,
  minLikability,
  onDurationGroupChange,
  onMaxResultsChange,
  onMinLikabilityChange,
  onQueryChange,
  onSortByChange,
  onSubmit,
  onTopicSelect,
  query,
  sortBy,
}) {
  return (
    <section className="hero">
      <div className="eyebrow " >TubeTrend AI</div>
      <h1>Find the tutorials students actually loved, not just clicked.</h1>
      <p className="hero-copy">
        TubeTrend AI ranks YouTube learning content with a custom likability
        signal, then turns long-form videos into quick structured insight.
      </p>

      <form className="search-panel" onSubmit={onSubmit}>
        <label className="field">
          <span>Topic or skill</span>
          <input
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Try material science, system design, or DSA"
          />
        </label>

        <div className="control-row">
          <label className="field compact">
            <span>Min likability</span>
            <input
              type="number"
              min="0"
              step="0.1"
              value={minLikability}
              onChange={(event) =>
                onMinLikabilityChange(Number(event.target.value) || 0)
              }
            />
          </label>

          <div className="field compact">
            <span>Duration group</span>
            <div className="duration-group-toggle" role="tablist" aria-label="Duration group">
              <button
                className={`duration-toggle-button ${durationGroup === "all" ? "active" : ""}`}
                type="button"
                onClick={() => onDurationGroupChange("all")}
              >
                All
              </button>
              <button
                className={`duration-toggle-button ${durationGroup === "under-1-min" ? "active" : ""}`}
                type="button"
                onClick={() => onDurationGroupChange("under-1-min")}
              >
                &lt; 1 min
              </button>
              <button
                className={`duration-toggle-button ${durationGroup === "over-1-min" ? "active" : ""}`}
                type="button"
                onClick={() => onDurationGroupChange("over-1-min")}
              >
                &gt; 1 min
              </button>
            </div>
          </div>

          <label className="field compact">
            <span>Rank by</span>
            <select
              className="search-select"
              value={sortBy}
              onChange={(event) => onSortByChange(event.target.value)}
            >
              <option value="quality">Quality score</option>
              <option value="newest">Newest year</option>
              <option value="likes">Likes</option>
              <option value="views">Views</option>
              <option value="likability">Likability</option>
            </select>
          </label>

          <label className="field compact">
            <span>Result count</span>
            <input
              type="number"
              min="3"
              max="15"
              value={maxResults}
              onChange={(event) =>
                onMaxResultsChange(
                  Math.min(Math.max(Number(event.target.value) || 8, 3), 15),
                )
              }
            />
          </label>

          <button className="search-button" type="submit">
            Rank videos
          </button>
        </div>
      </form>

      <div className="starter-topics">
        {starterTopics.map((topic) => (
          <button
            key={topic}
            className="topic-pill"
            type="button"
            onClick={() => onTopicSelect(topic)}
          >
            {topic}
          </button>
        ))}
      </div>
    </section>
  );
}

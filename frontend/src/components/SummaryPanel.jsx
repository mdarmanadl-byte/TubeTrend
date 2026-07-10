import React from "react";

export default function SummaryPanel({ summary }) {
  return (
    <div className="summary-panel">
      <div className="summary-header">
        <span className="section-label">
          {summary.provider === "groq" ? "AI summary" : "Metadata summary"}
        </span>
        <span>{summary.difficulty}</span>
      </div>

      <p className="summary-tldr">{summary.tlDr}</p>

      <div className="summary-columns">
        <div>
          <h4>Key takeaways</h4>
          <ul>
            {summary.keyTakeaways.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div>
          <h4>Why it matters</h4>
          <p>{summary.whyItMatters}</p>
          <p className="transcript-note">
            Transcript ready: {summary.transcriptAvailable ? "Yes" : "No"} ·
            {` ${summary.transcriptWordCount}`} words parsed
          </p>
        </div>
      </div>
    </div>
  );
}

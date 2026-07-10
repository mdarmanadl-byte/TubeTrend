import React from "react";

export default function TopicFingerprint({ source, topicFingerprint }) {
  return (
    <section className="fingerprint-card">
      <div>
        <span className="section-label">Topic fingerprint</span>
        <p>{topicFingerprint || "Waiting for the first ranked batch."}</p>
      </div>
      <div className="mode-chip">
        {source === "live"
          ? "Live YouTube + transcript flow"
          : "Demo mode: add API keys to go live"}
      </div>
    </section>
  );
}


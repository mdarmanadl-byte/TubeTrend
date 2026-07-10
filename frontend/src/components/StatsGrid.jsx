import React from "react";

export default function StatsGrid({ statCards }) {
  return (
    <section className="stats-grid">
      {statCards.map((card) => (
        <article key={card.label} className="stat-card">
          <span>{card.label}</span>
          <strong>{card.value}</strong>
        </article>
      ))}
    </section>
  );
}


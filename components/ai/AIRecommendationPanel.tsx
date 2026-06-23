"use client";

import { Sparkles } from "lucide-react";
import { mockUsers } from "@/lib/mockData";
import { recommendCollaborators } from "@/lib/aiMatch";

export function AIRecommendationPanel({
  requiredSkills,
}: {
  requiredSkills: string[];
}) {
  const recommendations = recommendCollaborators(mockUsers, { requiredSkills });

  return (
    <section className="routePanel recommendationPanel">
      <div className="routePanelHeader">
        <div>
          <span className="sectionLabel">RULE-BASED MATCHING</span>
          <h2><Sparkles size={16} /> Recommended collaborators</h2>
        </div>
        <small>Demo enrichment</small>
      </div>
      <div className="recommendationGrid">
        {recommendations.map((user) => (
          <article key={user.address}>
            <b>{user.name.slice(0, 2).toUpperCase()}</b>
            <div><strong>{user.name}</strong><span>{user.reason}</span></div>
            <em>{user.matchScore.toFixed(1)}</em>
          </article>
        ))}
      </div>
    </section>
  );
}

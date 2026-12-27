import React, { useEffect, useState } from "react";
import { apiRequest } from "../lib/api";
import { usePrerenderData } from "../context/PrerenderData";

const certifications = [
  { title: "Advanced C++", provider: "HackerRank" },
  { title: "Java", provider: "Great Learning" },
];

export default function Achievements() {
  const initialData = usePrerenderData();
  const initialAchievements = initialData?.achievements;
  const [achievements, setAchievements] = useState(initialAchievements || []);
  const [state, setState] = useState(initialAchievements ? "ready" : "loading");

  useEffect(() => {
    apiRequest("/achievements")
      .then((items) => {
        setAchievements(items);
        setState("ready");
      })
      .catch(() => {
        if (!initialAchievements) setState("error");
      });
    return undefined;
  }, [initialAchievements]);

  return (
    <section className="public-section public-band" id="achievements" aria-labelledby="achievements-title">
      <div className="page-container">
        <div className="public-section-heading">
          <p className="public-eyebrow">MILESTONES & LEARNING</p>
          <h2 id="achievements-title">Achievements & <span>Certifications</span></h2>
        </div>
        <div className="public-award-columns">
          <section className="public-award-column" aria-labelledby="milestones-title">
            <h3 id="milestones-title">Achievements</h3>
          {state === "loading" && <div className="state-panel" role="status"><p>Loading achievements…</p></div>}
          {state === "error" && <div className="state-panel" role="alert"><p>Achievements couldn’t be loaded right now. Please try again later.</p></div>}
          {state === "ready" && achievements.length === 0 && <div className="public-empty-state"><p>Achievements will appear here soon.</p></div>}
          {state === "ready" && achievements.length > 0 && (
            <div className="public-achievement-list">
              {achievements.map((achievement) => (
                <article className="public-achievement-card" key={achievement._id}>
                  <div>
                    <p className="public-eyebrow">{new Date(achievement.date).toLocaleDateString(undefined, { year: "numeric", month: "long" })}</p>
                    <h4>{achievement.title}</h4>
                    <p>{achievement.description}</p>
                    {achievement.certificateUrl && <a href={achievement.certificateUrl} target="_blank" rel="noopener noreferrer">View certificate ↗</a>}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
        <section className="public-award-column" aria-labelledby="certifications-title">
          <h3 id="certifications-title">Certifications</h3>
          <div className="public-certification-list">
            {certifications.map((certification) => (
              <article className="public-certification-card" key={`${certification.title}-${certification.provider}`}>
                <span className="public-certification-check" aria-hidden="true">✓</span>
                <div><h4>{certification.title}</h4><p>{certification.provider}</p></div>
              </article>
            ))}
          </div>
        </section>
      </div>
      </div>
    </section>
  );
}

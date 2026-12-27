import React from "react";
import { portfolio } from "../data/portfolio";

export default function SkillsExperience() {
  const middle = Math.ceil(portfolio.skills.length / 2);
  const columns = [portfolio.skills.slice(0, middle), portfolio.skills.slice(middle)];

  return (
    <section className="public-section public-band" id="skills-experience" aria-labelledby="skills-experience-title">
      <div className="page-container">
        <div className="public-section-heading">
          <p className="public-eyebrow">TOOLS & BACKGROUND</p>
          <h2 id="skills-experience-title">Skills & <span>Experience</span></h2>
        </div>
        <div className="public-skills-experience-grid">
          <section className="public-skill-panel" aria-label="Technical skills">
            {columns.map((column, index) => (
              <div className="public-skill-column" key={index}>
                {column.map((group) => (
                  <div className="public-skill-group" key={group.group}>
                    <h3>{group.group}</h3>
                    <ul>{group.items.map((skill) => <li key={skill}>{skill}</li>)}</ul>
                  </div>
                ))}
              </div>
            ))}
          </section>
          <section className="public-experience-panel" aria-labelledby="experience-title">
            <p className="public-eyebrow">EXPERIENCE</p>
            <article className="public-experience-card">
              <span className="public-experience-dot" aria-hidden="true" />
              <div>
                <h3 id="experience-title">Software Engineer at <a href={portfolio.identity.organizationUrl} target="_blank" rel="noopener noreferrer">LTM</a> (formerly LTIMindtree)</h3>
                <p>Since March 2026 · MEAN stack training</p>
              </div>
            </article>
            <article className="public-experience-card">
              <span className="public-experience-dot" aria-hidden="true" />
              <div><h3>Java Intern</h3><p className="public-experience-org">Rajaram Tech</p><p>During college</p></div>
            </article>
            <article className="public-education-note">
              <span>EDUCATION</span>
              <p>B.Tech CSE · 2021–2025</p>
              <a href={portfolio.identity.college.url} target="_blank" rel="noopener noreferrer">{portfolio.identity.college.name} ↗</a>
            </article>
          </section>
        </div>
      </div>
    </section>
  );
}

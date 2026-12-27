import React from "react";
import { portfolio } from "../data/portfolio";

export default function Vlogs() {
  return (
    <section className="content-section section-shell" id="vlogs" aria-labelledby="vlogs-title">
      <div className="section-heading">
        <p className="eyebrow">From the camera roll</p>
        <h2 id="vlogs-title">Vlogs</h2>
      </div>
      <div className="vlog-grid">
        {portfolio.vlogs.map((vlog) => (
          <article className="vlog-card" key={vlog.platform}>
            <h3>{vlog.title}</h3>
            {vlog.embedUrl ? (
              <iframe
                src={vlog.embedUrl}
                title={`${vlog.platform} embed: ${vlog.title}`}
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              <div className="vlog-placeholder">
                Add an {vlog.platform} embed URL in <code>src/data/portfolio.js</code>.
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

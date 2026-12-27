import React, { useEffect, useState } from "react";
import { apiRequest, imageUrlFor } from "../lib/api";
import { usePrerenderData } from "../context/PrerenderData";

export default function Interests() {
  const initialData = usePrerenderData();
  const initialHobbies = initialData?.hobbies;
  const [hobbies, setHobbies] = useState(initialHobbies || []);
  const [state, setState] = useState(initialHobbies ? "ready" : "loading");
  const [failedImages, setFailedImages] = useState({});

  useEffect(() => {
    apiRequest("/hobbies")
      .then((items) => {
        setHobbies(items);
        setState("ready");
      })
      .catch(() => {
        if (!initialHobbies) setState("error");
      });
    return undefined;
  }, [initialHobbies]);

  return (
    <section className="public-section page-container" id="hobbies" aria-labelledby="hobbies-title">
      <div className="public-section-heading">
        <p className="public-eyebrow">A LITTLE OFFLINE</p>
        <h2 id="hobbies-title">Hobbies & <span>Interests</span></h2>
      </div>
      {state === "loading" && <div className="state-panel" role="status"><p>Loading hobbies…</p></div>}
      {state === "error" && <div className="state-panel" role="alert"><p>Hobbies couldn’t be loaded right now. Please try again later.</p></div>}
      {state === "ready" && hobbies.length === 0 && <div className="public-empty-state"><p>Hobbies will appear here soon.</p></div>}
      {state === "ready" && hobbies.length > 0 && (
      <div className="public-hobby-grid">
        {hobbies.map((hobby, index) => (
          <article className="public-hobby-card" key={hobby._id}>
            {(imageUrlFor(hobby.imageId) || hobby.imageUrl) && (
              failedImages[hobby._id]
                ? <div className="hobby-image-fallback" role="img" aria-label={`${hobby.title} photo unavailable`}>Photo unavailable · re-upload in Admin</div>
                : <img
                    className="hobby-image"
                    src={imageUrlFor(hobby.imageId) || hobby.imageUrl}
                    alt={`${hobby.title} photo`}
                    loading="lazy"
                    onError={() => setFailedImages((current) => ({ ...current, [hobby._id]: true }))}
                  />
            )}
            <p className="public-eyebrow">INTEREST {String(index + 1).padStart(2, "0")}</p>
            <h3>{hobby.title}</h3>
            <p>{hobby.text}</p>
            <div className="public-hobby-links">
              {hobby.linkUrl && <a href={hobby.linkUrl} target="_blank" rel="noopener noreferrer">Explore ↗</a>}
              {hobby.sourceName && hobby.sourceUrl && <a href={hobby.sourceUrl} target="_blank" rel="noopener noreferrer">{hobby.sourceName} ↗</a>}
            </div>
          </article>
        ))}
      </div>
      )}
    </section>
  );
}

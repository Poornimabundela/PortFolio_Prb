import React, { useEffect, useState } from "react";
import { portfolio } from "../data/portfolio";
import { imageUrlFor } from "../lib/api";

export default function About({ profile }) {
  const { identity } = portfolio;
  const aboutImageUrl = imageUrlFor(profile.aboutImageId) || profile.aboutImageUrl;
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => setImageFailed(false), [aboutImageUrl]);

  return (
    <section
      className="public-section public-band"
      id="about"
      aria-labelledby="about-title"
    >
      <div className="page-container">
        <div className="public-section-heading">
          <p className="public-eyebrow">GET TO KNOW ME</p>
          <h2 id="about-title">
            A little about <span>me</span>
          </h2>
        </div>
        <div className="public-about-grid">
          <div className="public-about-copy">
            <p>{identity.intro}</p>
            <p>
              I enjoy learning new technologies and turning complex ideas into
              clear, useful digital experiences.
            </p>
          </div>
          <dl className="public-details-card">
            <div>
              <dt>Name</dt>
              <dd>{identity.name}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>
                <a href={identity.emailUrl}>{identity.email}</a>
              </dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>Pune, India</dd>
            </div>
          </dl>
          <div className="public-photo public-about-photo">
            {aboutImageUrl
              && !imageFailed
              ? <img src={aboutImageUrl} alt={`Portrait of ${identity.name}`} loading="lazy" onError={() => setImageFailed(true)} />
              : <div className="public-photo-placeholder" role={imageFailed ? "alert" : undefined}><span>{imageFailed ? <>ABOUT PHOTO<br />UNAVAILABLE</> : <>ABOUT PHOTO<br />PLACEHOLDER</>}</span></div>}
          </div>
        </div>
      </div>
    </section>
  );
}

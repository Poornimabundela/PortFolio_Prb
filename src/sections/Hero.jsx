import React, { useEffect, useRef, useState } from "react";
import { portfolio } from "../data/portfolio";
import SocialLinks from "../components/SocialLinks";
import ThemeSongButton from "../components/ThemeSongButton";
import { imageUrlFor, resumeUrlFor } from "../lib/api";

export default function Hero({ profile }) {
  const { identity } = portfolio;
  const hasResume = Boolean(profile.resumeFileId);
  const resumeViewUrl = resumeUrlFor(true, profile.resumeUploadedAt);
  const resumeDownloadUrl = resumeUrlFor(false, profile.resumeUploadedAt);
  const profileImageUrl = imageUrlFor(profile.profileImageId) || profile.profileImageUrl;
  const [imageFailed, setImageFailed] = useState(false);
  const armorRef = useRef(null);

  useEffect(() => setImageFailed(false), [profileImageUrl]);

  return (
    <section className="public-hero page-container" id="home" aria-labelledby="hero-title">
      <div className="public-hero-copy">
        <p className="public-eyebrow"> Welcome ,HELLO I’M</p>
        <h1 id="hero-title">{identity.name}<br /><span>Full stack developer</span></h1>
        <p className="public-hero-intro">{identity.intro}</p>
        <div className="public-hero-actions">
          <a className="public-button public-button-blue" href="#projects">View My Work <span aria-hidden="true">↗</span></a>
          {hasResume && (
            <>
              <a className="public-button" href={resumeViewUrl} target="_blank" rel="noopener noreferrer">View Resume <span aria-hidden="true">↗</span></a>
              <a className="public-button" href={resumeDownloadUrl}>Download CV <span aria-hidden="true">↓</span></a>
            </>
          )}
        </div>
        <SocialLinks className="public-socials" />
      </div>
      <div className="public-hero-photo-wrap">
        <div className="public-hero-shape" aria-hidden="true" />
        <div className="public-photo public-hero-photo">
          {profileImageUrl
            && !imageFailed
            ? <img src={profileImageUrl} alt={`Portrait of ${identity.name}`} fetchpriority="high" onError={() => setImageFailed(true)} />
            : <div className="public-photo-placeholder" role={imageFailed ? "alert" : undefined}><span>{imageFailed ? <>PHOTO<br />UNAVAILABLE</> : <>PHOTO<br />PLACEHOLDER</>}</span></div>}
        </div>
        <svg ref={armorRef} className="armor-overlay" viewBox="0 0 430 470" aria-hidden="true">
          <g className="armor-hud-lines">
            <path d="M25 92V35q0-12 12-12h57M405 92V35q0-12-12-12h-57M25 378v57q0 12 12 12h57M405 378v57q0 12-12 12h-57" />
            <path d="M32 126h18m330 0h18M32 344h18m330 0h18" />
          </g>
          <g className="armor-targeting">
            <circle className="armor-target-ring" cx="215" cy="228" r="152" />
            <circle className="armor-target-inner" cx="215" cy="228" r="138" />
            <path className="armor-scan-line" d="M44 228h342" />
            <path d="M215 58v24m0 292v24M45 228h24m292 0h24" />
          </g>
          <g className="armor-plates">
            <path className="armor-plate armor-plate-1" d="m18 44 2-23L36 8h55l13 13-22 24H36z" />
            <path className="armor-plate armor-plate-2" d="m412 44-2-23L394 8h-55l-13 13 22 24h46z" />
            <path className="armor-plate armor-plate-3" d="m12 100 9-17 12-5v120l-13 8-8-17z" />
            <path className="armor-plate armor-plate-4" d="m418 100-9-17-12-5v120l13 8 8-17z" />
            <path className="armor-plate armor-plate-5" d="m13 369 8 17 12 5v43l-15-13z" />
            <path className="armor-plate armor-plate-6" d="m417 369-8 17-12 5v43l15-13z" />
            <path className="armor-plate armor-plate-7" d="m37 450-13-11 5-18h66l13 17-10 12z" />
            <path className="armor-plate armor-plate-8" d="m393 450 13-11-5-18h-66l-13 17 10 12z" />
          </g>
          <g className="armor-plate-shine">
            <path d="M25 27h66M339 27h66M28 433h68m238 0h68" />
          </g>
        </svg>
        <ThemeSongButton profile={profile} armorRef={armorRef} />
      </div>
    </section>
  );
}

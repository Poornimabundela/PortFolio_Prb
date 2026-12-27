import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { apiRequest, imageUrlFor } from "../lib/api";
import { usePrerenderData } from "../context/PrerenderData";

function youtubeEmbedUrl(value) {
  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol)) return "";
    const host = url.hostname.toLowerCase();
    let id = "";
    if (host === "youtu.be") id = url.pathname.split("/").filter(Boolean)[0] || "";
    else if (["youtube.com", "www.youtube.com", "m.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com"].includes(host)) {
      if (url.pathname === "/watch") {
        id = url.searchParams.get("v") || "";
      } else {
        const [, kind, candidate] = url.pathname.match(/^\/(shorts|embed|live)\/([^/]+)\/?$/) || [];
        if (kind) id = candidate;
      }
    }
    return /^[A-Za-z0-9_-]{11}$/.test(id) ? `https://www.youtube.com/embed/${id}?controls=1&rel=0` : "";
  } catch {
    return "";
  }
}

function VideoCard({ video }) {
  const [playing, setPlaying] = useState(false);
  const thumbnailUrl = imageUrlFor(video.thumbnailId);
  const embedUrl = video.source === "youtube" ? youtubeEmbedUrl(video.videoUrl) : "";

  return (
    <article className="public-video-card">
      <div className="public-video-media">
        {video.source === "upload" ? (
          <video controls playsInline preload="metadata" poster={thumbnailUrl || undefined}>
            <source src={video.videoUrl} />
            Your browser does not support video playback.
          </video>
        ) : playing && embedUrl ? (
          <iframe
            src={embedUrl}
            title={video.title}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="encrypted-media; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <div className="public-video-thumbnail">
            {thumbnailUrl
              ? <img src={thumbnailUrl} alt={`${video.title} thumbnail`} loading="lazy" />
              : <div className="public-video-placeholder" aria-hidden="true">VIDEO PREVIEW</div>}
            <button className="public-video-play" type="button" onClick={() => setPlaying(true)} disabled={!embedUrl} aria-label={`Play ${video.title}`}>
              Play video <span aria-hidden="true">▶</span>
            </button>
          </div>
        )}
      </div>
      <div className="public-video-copy">
        <h2>{video.title}</h2>
        <p>{video.description}</p>
        {video.projectUrl && <a href={video.projectUrl} target="_blank" rel="noopener noreferrer">View project ↗</a>}
      </div>
    </article>
  );
}

export function VideosSection({ fullPage = false }) {
  const initialData = usePrerenderData();
  const initialVideos = initialData?.videos;
  const [videos, setVideos] = useState(initialVideos || []);
  const [state, setState] = useState(initialVideos ? "ready" : "loading");

  useEffect(() => {
    let active = true;
    apiRequest("/videos")
      .then((items) => {
        if (!active) return;
        setVideos(items);
        setState("ready");
      })
      .catch(() => {
        if (active && !initialVideos) setState("error");
      });
    return () => { active = false; };
  }, [initialVideos]);

  return (
    <section
      className={`page-container public-section${fullPage ? "" : " public-videos-inline"}`}
      id="videos"
      aria-labelledby="videos-title"
    >
      <div className="public-section-heading">
        <p className="public-eyebrow">PROJECT DEMOS & WALKTHROUGHS</p>
        {fullPage ? <h1 id="videos-title">Videos</h1> : <h2 id="videos-title">Videos</h2>}
      </div>
      {state === "loading" && <div className="state-panel" role="status"><p>Loading videos…</p></div>}
      {state === "error" && <div className="state-panel" role="alert"><p>Videos couldn’t be loaded right now. Please try again later.</p></div>}
      {state === "ready" && videos.length === 0 && <div className="public-empty-state"><p>No videos have been published yet.</p></div>}
      {state === "ready" && videos.length > 0 && (
        <div className="public-video-grid">
          {videos.map((video) => <VideoCard key={video._id} video={video} />)}
        </div>
      )}
    </section>
  );
}

export default function VideosPage() {
  return (
    <div className="portfolio-page public-videos-page">
      <Navbar />
      <main>
        <VideosSection fullPage />
      </main>
    </div>
  );
}

import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import Navbar from "../components/Navbar";
import { usePrerenderData } from "../context/PrerenderData";
import { apiRequest, imageUrlFor } from "../lib/api";
import { projectIdFromSlug } from "../lib/projectSlug";

function updateMeta(selector, value) {
  const element = document.head.querySelector(selector);
  if (element) element.setAttribute("content", value);
}

function ProjectMetadata({ project }) {
  useEffect(() => {
    const description = project.description.slice(0, 160);
    const siteUrl = (import.meta.env.VITE_SITE_URL || "https://YOUR-DOMAIN.com").replace(/\/+$/, "");
    const canonical = `${siteUrl}/projects/${window.location.pathname.split("/").pop()}`;
    document.title = `${project.title} | Poornima R. Bundela`;
    updateMeta('meta[name="description"]', description);
    updateMeta('meta[property="og:title"]', document.title);
    updateMeta('meta[property="og:description"]', description);
    updateMeta('meta[property="og:type"]', "article");
    updateMeta('meta[property="og:url"]', canonical);
    updateMeta('meta[name="twitter:title"]', document.title);
    updateMeta('meta[name="twitter:description"]', description);
    document.head.querySelector('link[rel="canonical"]')?.setAttribute("href", canonical);
  }, [project]);
  return null;
}

export default function ProjectDetailPage() {
  const { slug = "" } = useParams();
  const initialData = usePrerenderData();
  const projectId = projectIdFromSlug(slug);
  const initialProject = initialData?.project
    || initialData?.projects?.find((item) => item._id === projectId)
    || null;
  const [project, setProject] = useState(initialProject);
  const [state, setState] = useState(initialProject ? "ready" : "loading");

  useEffect(() => {
    if (!projectId) {
      setState("error");
      return undefined;
    }
    let active = true;
    apiRequest("/projects")
      .then((items) => {
        if (!active) return;
        const found = items.find((item) => item._id === projectId);
        setProject(found || null);
        setState(found ? "ready" : "error");
      })
      .catch(() => {
        if (active && !initialProject) setState("error");
      });
    return () => { active = false; };
  }, [initialProject, projectId]);

  const imageUrl = project ? imageUrlFor(project.imageId) || project.imageUrl : "";

  return (
    <div className="portfolio-page">
      <Navbar />
      <main>
        <section className="public-section page-container" aria-labelledby="project-detail-title">
          {state === "loading" && <div className="state-panel" role="status"><p>Loading project…</p></div>}
          {state === "error" && (
            <div className="state-panel" role="alert">
              <h1 id="project-detail-title">Project not found</h1>
              <p>This project may have been removed.</p>
            </div>
          )}
          {state === "ready" && project && (
            <>
              <div className="public-section-heading">
                <p className="public-eyebrow">PROJECT DETAILS</p>
                <h1 id="project-detail-title">{project.title}</h1>
              </div>
              <article className="public-project-card project-detail-card">
                <div className="public-project-media project-detail-media">
                  {project.demoVideoUrl
                    ? <video controls playsInline preload="metadata" poster={imageUrl || undefined}><source src={project.demoVideoUrl} />Your browser does not support video playback.</video>
                    : imageUrl
                      ? <img src={imageUrl} alt={`${project.title} project interface`} />
                      : <div className="public-project-placeholder"><span>PROJECT IMAGE<br />PLACEHOLDER</span></div>}
                </div>
                <div className="public-project-body">
                  <p>{project.description}</p>
                  {project.techStack?.length > 0 && (
                    <ul className="public-tags" aria-label="Technologies used">
                      {project.techStack.map((tech) => <li key={tech}>{tech}</li>)}
                    </ul>
                  )}
                  <div className="public-project-links">
                    {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">Live Demo ↗</a>}
                    {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">View Code ↗</a>}
                  </div>
                </div>
              </article>
              <p className="project-detail-back"><Link to="/#projects">← Back to projects</Link></p>
              <ProjectMetadata project={project} />
            </>
          )}
        </section>
      </main>
    </div>
  );
}

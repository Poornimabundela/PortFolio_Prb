import React, { useEffect, useState } from "react";
import { apiRequest, imageUrlFor } from "../lib/api";

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [state, setState] = useState("loading");

  useEffect(() => {
    apiRequest("/projects")
      .then((items) => {
        setProjects(items);
        setState("ready");
      })
      .catch(() => setState("error"));
  }, []);

  return (
    <section className="public-section page-container" id="projects" aria-labelledby="projects-title">
      <div className="public-section-heading">
        <p className="public-eyebrow">A FEW THINGS I’VE BUILT</p>
        <h2 id="projects-title">Selected <span>Work</span></h2>
      </div>
      {state === "loading" && <div className="state-panel" role="status"><p>Loading projects…</p></div>}
      {state === "error" && <div className="state-panel" role="alert"><p>Projects couldn’t be loaded right now. Please try again later.</p></div>}
      {state === "ready" && projects.length === 0 && (
        <div className="public-empty-state"><span aria-hidden="true">◇</span><p>Projects will appear here soon.</p></div>
      )}
      {state === "ready" && projects.length > 0 && (
        <div className="public-project-grid">
          {projects.slice(0, 3).map((project) => {
            const imageUrl = imageUrlFor(project.imageId) || project.imageUrl;
            return (
              <article className="public-project-card" key={project._id}>
                <div className="public-project-media">
                  {project.demoVideoUrl
                    ? <video controls playsInline preload="metadata" poster={imageUrl || undefined}><source src={project.demoVideoUrl} />Your browser does not support video playback.</video>
                    : imageUrl
                      ? <img src={imageUrl} alt={`${project.title} project preview`} loading="lazy" />
                      : <div className="public-project-placeholder"><span>PROJECT IMAGE<br />PLACEHOLDER</span></div>}
                </div>
                <div className="public-project-body">
                  <div className="public-project-title"><h3>{project.title}</h3></div>
                  <p>{project.description}</p>
                  {project.techStack?.length > 0 && <ul className="public-tags">{project.techStack.map((tech) => <li key={tech}>{tech}</li>)}</ul>}
                  <div className="public-project-links">
                    {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">Live Demo ↗</a>}
                    {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">View Code ↗</a>}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

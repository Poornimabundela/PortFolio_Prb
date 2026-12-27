import React, { useEffect, useRef, useState } from "react";
import { portfolio } from "../data/portfolio";
import { apiRequest, jsonBody } from "../lib/api";
import SocialLinks from "../components/SocialLinks";

export default function Contact() {
  const { identity } = portfolio;
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [copyState, setCopyState] = useState("idle");
  const copiedTimerRef = useRef(null);

  useEffect(() => () => window.clearTimeout(copiedTimerRef.current), []);

  async function copyEmail() {
    window.clearTimeout(copiedTimerRef.current);
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard access is unavailable");
      await navigator.clipboard.writeText(identity.email);
      setCopyState("copied");
      window.clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = window.setTimeout(() => setCopyState("idle"), 2000);
    } catch {
      setCopyState("error");
    }
  }

  async function submitMessage(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setStatus("sending");
    setError("");
    try {
      await apiRequest("/messages", {
        method: "POST",
        body: jsonBody({
          name: values.get("name"),
          email: values.get("email"),
          message: values.get("message"),
        }),
      });
      form.reset();
      setStatus("sent");
    } catch (requestError) {
      setError(requestError.message);
      setStatus("error");
    }
  }

  return (
    <>
      <section className="public-contact-banner" id="contact" aria-labelledby="contact-title">
        <div className="page-container public-contact-content">
          <div>
            <p className="public-eyebrow">HAVE A PROJECT IN MIND?</p>
            <h2 id="contact-title">Let’s create something <span>together</span></h2>
            <p>{portfolio.contact.message}</p>
          </div>
          <div className="public-contact-actions">
            <div className="public-email-actions">
              <a className="public-button public-button-dark" href={identity.emailUrl}>Let’s Talk <span aria-hidden="true">↗</span></a>
              <button className="public-button" type="button" onClick={copyEmail}>
                {copyState === "copied" ? "Copied!" : "Copy email"}
              </button>
            </div>
            {copyState === "error" && (
              <p className="public-copy-fallback" role="status">
                Clipboard unavailable. Select and copy: <span>{identity.email}</span>
              </p>
            )}
            <details className="public-message-details">
              <summary>Send a message</summary>
              <form className="public-message-form" onSubmit={submitMessage}>
                <label>Your name<input name="name" autoComplete="name" maxLength="100" required /></label>
                <label>Email address<input name="email" type="email" autoComplete="email" maxLength="254" required /></label>
                <label>Message<textarea name="message" rows="3" maxLength="5000" required /></label>
                <button className="public-button public-button-dark" type="submit" disabled={status === "sending"}>
                  {status === "sending" ? "Sending…" : "Send message"}
                </button>
                {status === "sent" && <p className="public-form-feedback" role="status">Message sent. Thank you!</p>}
                {status === "error" && <p className="public-form-feedback" role="alert">{error}</p>}
              </form>
            </details>
          </div>
        </div>
      </section>
      <footer className="public-footer">
        <div className="page-container public-footer-grid">
          <div className="public-footer-intro">
            <a className="public-footer-brand" href="#home">{identity.name}</a>
            <p>Software Engineer at <a href={identity.organizationUrl} target="_blank" rel="noopener noreferrer">LTM</a> (formerly LTIMindtree)</p>
          </div>
          <div>
            <h3>Explore</h3>
            <a href="#about">About</a><a href="#skills-experience">Skills</a><a href="#projects">Projects</a><a href="#hobbies">Hobbies</a>
          </div>
          <div>
            <h3>What I do</h3>
            {portfolio.skills.slice(0, 4).map((group) => <span key={group.group}>{group.group}</span>)}
          </div>
          <div>
            <h3>Connect</h3>
            <a href={identity.emailUrl}>{identity.email}</a>
            <SocialLinks className="public-socials public-footer-socials" />
          </div>
        </div>
        <div className="page-container public-footer-bottom">
          <span>© {new Date().getFullYear()} {identity.name}</span>
          <span>Made with care.</span>
        </div>
      </footer>
    </>
  );
}

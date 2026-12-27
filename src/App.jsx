import React, { useEffect, useState } from "react";
import { Route, Routes } from "react-router";
import Navbar from "./components/Navbar";
import ScrollReveal from "./components/ScrollReveal";
import Hero from "./sections/Hero";
import Projects from "./sections/Projects";
import About from "./sections/About";
import WhatIDo from "./sections/WhatIDo";
import SkillsExperience from "./sections/SkillsExperience";
import Achievements from "./sections/Achievements";
import Interests from "./sections/Interests";
import Contact from "./sections/Contact";
import VideosPage, { VideosSection } from "./sections/VideosPage";
import ProjectDetailPage from "./sections/ProjectDetailPage";
import Admin from "./admin/Admin";
import { apiRequest } from "./lib/api";
import { PrerenderDataProvider, usePrerenderData } from "./context/PrerenderData";
import "./styles/global.css";
import "./styles/admin.css";
import "./styles/portfolio-theme.css";
import "./styles/public-portfolio.css";

function HomePage() {
  const initialData = usePrerenderData();
  const initialProfile = initialData?.profile;
  const [profile, setProfile] = useState(() => initialProfile || {
    profileImageId: "",
    profileImageUrl: "",
    aboutImageId: "",
    aboutImageUrl: "",
  });
  const [profileError, setProfileError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/profile")
      .then((value) => {
        if (active) {
          setProfile(value);
          setProfileError("");
        }
      })
      .catch((error) => {
        if (active && !initialProfile) setProfileError(error.message);
      });
    return () => { active = false; };
  }, [initialProfile]);

  return (
    <div className="portfolio-page">
      <Navbar />
      <main>
        {profileError && <p className="public-profile-error" role="alert">Profile details could not be loaded: {profileError}</p>}
        <ScrollReveal><Hero profile={profile} /></ScrollReveal>
        <ScrollReveal><Projects /></ScrollReveal>
        <ScrollReveal><VideosSection /></ScrollReveal>
        <ScrollReveal><About profile={profile} /></ScrollReveal>
        <ScrollReveal><WhatIDo /></ScrollReveal>
        <ScrollReveal><SkillsExperience /></ScrollReveal>
        <ScrollReveal><Achievements /></ScrollReveal>
        <ScrollReveal><Interests /></ScrollReveal>
        <ScrollReveal><Contact /></ScrollReveal>
      </main>
    </div>
  );
}

export default function App({ initialData: providedInitialData }) {
  const initialData = providedInitialData
    ?? (typeof window !== "undefined" ? window.__PORTFOLIO_INITIAL_DATA__ || null : null);

  return (
    <PrerenderDataProvider value={initialData}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/videos" element={<VideosPage />} />
        <Route path="/projects/:slug" element={<ProjectDetailPage />} />
        <Route path="/admin/*" element={<Admin />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </PrerenderDataProvider>
  );
}

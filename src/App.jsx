import React, { useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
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
import Admin from "./admin/Admin";
import { apiRequest } from "./lib/api";
import "./styles/global.css";
import "./styles/admin.css";
import "./styles/portfolio-theme.css";
import "./styles/public-portfolio.css";

function HomePage() {
  const [profile, setProfile] = useState({ profileImageId: "", profileImageUrl: "", aboutImageId: "", aboutImageUrl: "" });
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
      .catch((error) => { if (active) setProfileError(error.message); });
    return () => { active = false; };
  }, []);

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

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/videos" element={<VideosPage />} />
      <Route path="/admin/*" element={<Admin />} />
      <Route path="*" element={<HomePage />} />
    </Routes>
  );
}

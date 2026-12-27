import React, { useEffect, useRef, useState } from "react";
import { FaPause, FaPlay } from "react-icons/fa6";
import { gsap } from "gsap";
import { themeCues } from "../data/themeCues";
import { themeSongUrlFor } from "../lib/api";

function prefersReducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || false;
}

export default function ThemeSongButton({ profile, armorRef }) {
  const audioRef = useRef(null);
  const buttonRef = useRef(null);
  const pageDimRef = useRef(null);
  const energyRingRef = useRef(null);
  const timelineRef = useRef(null);
  const reverseTimelineRef = useRef(null);
  const frameRef = useRef(0);
  const isReversingRef = useRef(false);
  const phaseRef = useRef("idle");
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");
  const songUrl = profile.themeSongFileId ? themeSongUrlFor(profile.themeSongUploadedAt) : "";

  useEffect(() => {
    const audio = audioRef.current;
    const armor = armorRef.current;
    const button = buttonRef.current;
    const pageDim = pageDimRef.current;
    const energyRing = energyRingRef.current;
    if (!audio || !button || !pageDim || !energyRing || !armor || !songUrl) return undefined;

    const reducedMotion = prefersReducedMotion();
    const plates = Array.from(armor.querySelectorAll(".armor-plate"));
    const mobile = window.matchMedia?.("(max-width: 600px)").matches || false;
    const timeline = gsap.timeline({ paused: true });

    timeline
      .to(pageDim, { autoAlpha: 0.3, duration: 0.55, ease: "sine.out" }, themeCues.dimPage)
      .fromTo(audio, { volume: 0 }, { volume: 1, duration: 1.5, ease: "sine.out" }, 0);

    if (reducedMotion) {
      timeline.call(() => {
        if (!isReversingRef.current) document.documentElement.dataset.theme = "ironman";
      }, null, themeCues.armorCore);
    } else {
      timeline
        .to(button, {
          backgroundColor: "#7FEFFF",
          borderColor: "#7FEFFF",
          color: "#0E0506",
          scale: 1.12,
          boxShadow: "0 0 18px #7FEFFF, 0 0 44px rgba(127,239,255,.62)",
          duration: 0.35,
          ease: "power2.out",
        }, themeCues.armorCore)
        .to(button, { scale: 1.22, duration: 0.24, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.45);

      const hud = armor.querySelector(".armor-hud-lines");
      const target = armor.querySelector(".armor-targeting");
      const scan = armor.querySelector(".armor-scan-line");
      if (hud && target && scan) {
        timeline
          .to(hud, { autoAlpha: 0.95, duration: 0.35 }, themeCues.hudScan)
          .fromTo(target, { autoAlpha: 0, scale: 0.82, rotation: -32, transformOrigin: "50% 50%" }, {
            autoAlpha: 1,
            scale: 1,
            rotation: 0,
            duration: 0.65,
            ease: "power2.out",
          }, themeCues.hudScan)
          .fromTo(scan, { autoAlpha: 0, y: -120 }, {
            autoAlpha: 0.85,
            y: 120,
            duration: 1.1,
            ease: "sine.inOut",
          }, themeCues.hudScan + 0.1);
      }

      if (!mobile) {
        const offsets = [
          [-65, -55], [65, -55], [-50, -20], [50, -20],
          [-42, 38], [42, 38], [-58, 60], [58, 60],
        ];
        plates.forEach((plate, index) => {
          const [x, y] = offsets[index];
          timeline.fromTo(plate, {
            autoAlpha: 0,
            x,
            y,
            rotation: index % 2 ? 18 : -18,
            transformOrigin: "50% 50%",
          }, {
            autoAlpha: 1,
            x: 0,
            y: 0,
            rotation: 0,
            duration: 0.36,
            ease: "back.out(1.35)",
          }, themeCues.armorLockBeats[index] || themeCues.armorLockBeats.at(-1));
        });
      }

      const shine = armor.querySelector(".armor-plate-shine");
      if (shine && !mobile) {
        timeline.fromTo(shine, { autoAlpha: 0, x: -18 }, {
          autoAlpha: 0.8,
          x: 0,
          duration: 0.5,
          ease: "sine.out",
        }, 5.5);
      }

      timeline.call(() => {
        const bounds = button.getBoundingClientRect();
        gsap.set(energyRing, {
          left: bounds.left + bounds.width / 2,
          top: bounds.top + bounds.height / 2,
        });
        if (!isReversingRef.current) document.documentElement.dataset.theme = "ironman";
      }, null, themeCues.energySweep);
      timeline.fromTo(energyRing, { autoAlpha: 0.9, scale: 0 }, {
        autoAlpha: 0,
        scale: 48,
        duration: 1.45,
        ease: "power2.out",
      }, themeCues.energySweep);

      const sections = gsap.utils.toArray(
        ".public-header, #home, #projects, #videos, #about, #what-i-do, #skills-experience, #achievements, #hobbies, #contact, .public-footer",
      );
      sections.forEach((section, index) => {
        timeline.fromTo(section, { autoAlpha: 0.84, scale: 0.996 }, {
          autoAlpha: 1,
          scale: 1,
          duration: 0.22,
          ease: "sine.out",
        }, themeCues.energySweep + 0.08 + index * 0.12);
      });

      const coreGlow = armor.querySelector(".armor-core-glow");
      const arcBeats = themeCues.arcBeats;
      arcBeats.forEach((beat, index) => {
        if (coreGlow) {
          timeline.fromTo(coreGlow, { autoAlpha: 0.22, scale: 0.88 }, {
            autoAlpha: 0.78,
            scale: 1.05,
            duration: 0.18,
            yoyo: true,
            repeat: 1,
            ease: "sine.inOut",
          }, beat);
        }
        timeline.to(button, {
          boxShadow: index % 2
            ? "0 0 14px #7FEFFF, 0 0 30px rgba(127,239,255,.35)"
            : "0 0 22px #7FEFFF, 0 0 48px rgba(127,239,255,.68)",
          duration: 0.16,
          yoyo: true,
          repeat: 1,
          ease: "sine.inOut",
        }, beat);
        if (shine && !mobile) {
          timeline.to(shine, {
            autoAlpha: index % 2 ? 0.45 : 0.85,
            duration: 0.16,
            yoyo: true,
            repeat: 1,
            ease: "sine.inOut",
          }, beat);
        }
      });
    }

    const lastBeat = themeCues.arcBeats.at(-1) || themeCues.themeShift;
    timeline.to({}, { duration: 0.01 }, lastBeat + 0.25);
    timelineRef.current = timeline;

    return () => {
      cancelAnimationFrame(frameRef.current);
      reverseTimelineRef.current?.kill();
      reverseTimelineRef.current = null;
      timeline.kill();
      timelineRef.current = null;
    };
  }, [armorRef, songUrl]);

  useEffect(() => {
    if (!import.meta.env.DEV) return undefined;
    function logCue(event) {
      if (event.key.toLowerCase() !== "b" || event.repeat) return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      const audio = audioRef.current;
      if (audio) console.info(`[theme-cue] ${audio.currentTime.toFixed(3)}s`);
    }
    window.addEventListener("keydown", logCue);
    return () => window.removeEventListener("keydown", logCue);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      audio?.pause();
      delete document.documentElement.dataset.theme;
    };
  }, []);

  useEffect(() => {
    if (!songUrl) {
      phaseRef.current = "idle";
      setPlaying(false);
      delete document.documentElement.dataset.theme;
      audioRef.current?.pause();
    }
  }, [songUrl]);

  function startTimelineSync() {
    cancelAnimationFrame(frameRef.current);
    function syncTimeline() {
      const audio = audioRef.current;
      const timeline = timelineRef.current;
      if (!audio || !timeline || isReversingRef.current || audio.paused) return;
      const time = Math.min(audio.currentTime, timeline.duration());
      timeline.time(time, false);
      frameRef.current = requestAnimationFrame(syncTimeline);
    }
    frameRef.current = requestAnimationFrame(syncTimeline);
  }

  function reverseSuitUp() {
    const audio = audioRef.current;
    const timeline = timelineRef.current;
    if (!audio || !timeline) return;
    cancelAnimationFrame(frameRef.current);
    reverseTimelineRef.current?.kill();
    isReversingRef.current = true;
    phaseRef.current = "stopping";
    setPlaying(false);
    setError("");
    delete document.documentElement.dataset.theme;
    const reverse = gsap.timeline({
      onComplete: () => {
        if (!isReversingRef.current) return;
        audio.pause();
        audio.currentTime = 0;
        audio.volume = 0;
        timeline.time(0, true);
        isReversingRef.current = false;
        phaseRef.current = "idle";
      },
    });
    reverseTimelineRef.current = reverse;
    reverse
      .to(audio, { volume: 0, duration: themeCues.reverseDuration, ease: "power2.inOut" }, 0)
      .to(timeline, { progress: 0, duration: themeCues.reverseDuration, ease: "power2.inOut" }, 0);
  }

  async function startSong() {
    const audio = audioRef.current;
    const timeline = timelineRef.current;
    if (!audio || !timeline) return;
    reverseTimelineRef.current?.kill();
    reverseTimelineRef.current = null;
    isReversingRef.current = false;
    phaseRef.current = "starting";
    setError("");
    try {
      if (audio.ended) {
        audio.currentTime = 0;
        audio.volume = 0;
        timeline.time(0, true);
      }
      await audio.play();
      phaseRef.current = "playing";
      setPlaying(true);
      if (prefersReducedMotion()) document.documentElement.dataset.theme = "ironman";
      startTimelineSync();
    } catch (playError) {
      cancelAnimationFrame(frameRef.current);
      audio.pause();
      audio.volume = 0;
      phaseRef.current = "idle";
      setPlaying(false);
      delete document.documentElement.dataset.theme;
      isReversingRef.current = true;
      timeline.time(0, true);
      isReversingRef.current = false;
      setError(playError.message || "The theme song could not be played.");
    }
  }

  function toggleSong() {
    if (phaseRef.current === "playing" || phaseRef.current === "starting") {
      reverseSuitUp();
    } else {
      void startSong();
    }
  }

  function handleEnded() {
    const audio = audioRef.current;
    if (audio) audio.volume = 0;
    reverseSuitUp();
  }

  function handleAudioError() {
    if (!audioRef.current?.error) return;
    cancelAnimationFrame(frameRef.current);
    reverseTimelineRef.current?.kill();
    reverseTimelineRef.current = null;
    phaseRef.current = "idle";
    audioRef.current.pause();
    audioRef.current.volume = 0;
    setPlaying(false);
    delete document.documentElement.dataset.theme;
    isReversingRef.current = true;
    timelineRef.current?.time(0, true);
    isReversingRef.current = false;
    setError("Theme song could not be loaded. Please re-upload the MP3 in Admin.");
  }

  if (!songUrl) return null;

  const Icon = playing ? FaPause : FaPlay;
  const label = playing ? "Pause theme song and return to the blue theme" : "Play theme song and switch to the Iron Man inspired theme";

  return (
    <>
      <audio ref={audioRef} src={songUrl} preload="none" onEnded={handleEnded} onError={handleAudioError} />
      <div className="armor-page-dim" ref={pageDimRef} aria-hidden="true" />
      <div className="armor-energy-ring" ref={energyRingRef} aria-hidden="true" />
      <div className="armor-core-glow" aria-hidden="true" />
      <button ref={buttonRef} className="theme-song-button" type="button" onClick={toggleSong} aria-label={label} aria-pressed={playing}>
        {playing
          ? <span className="theme-song-playing-icon" aria-hidden="true"><FaPause /><span className="theme-song-equalizer"><i /><i /><i /></span></span>
          : <Icon aria-hidden="true" />}
      </button>
      {error && <span className="theme-song-error" role="alert">{error}</span>}
    </>
  );
}

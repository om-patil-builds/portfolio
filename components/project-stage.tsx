"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Project } from "@/content/portfolio";
import type { DeviceStageMode } from "./project-device-3d";

const ProjectDevice3D = dynamic(
  () => import("./project-device-3d").then(mod => ({ default: mod.ProjectDevice3D })),
  { ssr: false },
);

export function ProjectStage({
  project,
  detailed = false,
}: {
  project: Project;
  detailed?: boolean;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [videoEl, setVideoEl] = useState<HTMLVideoElement | null>(null);

  const [mode, setMode] = useState<DeviceStageMode>("desktop");
  const [can3D, setCan3D] = useState(false);
  const [nearView, setNearView] = useState(false);
  const [inView, setInView] = useState(false);
  const [ready3D, setReady3D] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [orbited, setOrbited] = useState(false);
  const [resetNonce, setResetNonce] = useState(0);
  const [videoReady, setVideoReady] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);

  const hasMobile = Boolean(project.mobileImage);
  const hasVideo = Boolean(project.video?.webm || project.video?.mp4);

  useEffect(() => {
    if (!nearView) return;
    const media = matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    const checkWebGL = () => {
      try {
        const test = document.createElement("canvas");
        const gl = test.getContext("webgl2");
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
        return Boolean(gl);
      } catch {
        return false;
      }
    };
    const sync = () => {
      const enabled = media.matches && checkWebGL();
      setCan3D(enabled);
      if (!enabled) setReady3D(false);
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, [nearView]);

  useEffect(() => {
    const node = stageRef.current;
    if (!node || !("IntersectionObserver" in window)) return;

    let intersecting = false;
    const syncVisibility = () => setInView(intersecting && document.visibilityState === "visible");

    const nearObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNearView(true);
      },
      { rootMargin: "260px 0px" },
    );

    const activeObserver = new IntersectionObserver(
      ([entry]) => {
        intersecting = entry.isIntersecting;
        syncVisibility();
      },
      { threshold: 0.04 },
    );

    nearObserver.observe(node);
    activeObserver.observe(node);
    document.addEventListener("visibilitychange", syncVisibility);

    return () => {
      nearObserver.disconnect();
      activeObserver.disconnect();
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  useEffect(() => {
    if (!videoEl || !hasVideo) return;

    if (mode === "video") {
      void videoEl.play().then(() => setVideoPlaying(true)).catch(() => setVideoPlaying(false));
    } else {
      videoEl.pause();
    }
  }, [mode, hasVideo, videoEl]);

  const handle3DReady = useCallback(() => setReady3D(true), []);

  function toggleVideoPlayback() {
    if (!videoEl) return;
    if (videoEl.paused) {
      void videoEl.play().then(() => setVideoPlaying(true)).catch(() => setVideoPlaying(false));
    } else {
      videoEl.pause();
      setVideoPlaying(false);
    }
  }

  const sizes = detailed
    ? "(min-width: 1000px) 1024px, 82vw"
    : "(min-width: 1200px) 670px, (min-width: 761px) 50vw, 84vw";

  const show3D = can3D && nearView;
  const desktopAspect = project.image.width / Math.max(project.image.height, 1);
  const mobileAspect = project.mobileImage
    ? project.mobileImage.width / Math.max(project.mobileImage.height, 1)
    : undefined;

  return (
    <div ref={stageRef} className="project-stage">
      <div className="device-label">
        <div className="device-label-meta">
          <span className="label muted">Project showcase</span>
          <span className="chip">
            {show3D ? "3D stage · Drag" : hasMobile ? "Desktop + mobile" : "Desktop"}
          </span>
        </div>
        <div className="device-controls">
          {(hasMobile || hasVideo) && (
            <div className="switcher device-switcher" role="group" aria-label={`${project.title} preview mode`}>
              <button type="button" aria-pressed={mode === "desktop"} onClick={() => setMode("desktop")}>
                Desktop
              </button>
              {hasMobile && (
                <button type="button" aria-pressed={mode === "mobile"} onClick={() => setMode("mobile")}>
                  Mobile
                </button>
              )}
              {hasVideo && (
                <button type="button" aria-pressed={mode === "video"} onClick={() => setMode("video")}>
                  Video demo
                </button>
              )}
            </div>
          )}
          {mode === "video" && hasVideo && (
            <button
              type="button"
              className="chip stage-reset-btn"
              onClick={toggleVideoPlayback}
              aria-label={videoPlaying ? "Pause demo video" : "Play demo video"}
            >
              {videoPlaying ? "Pause" : "Play"}
            </button>
          )}
          {show3D && orbited && (
            <button
              type="button"
              className="chip stage-reset-btn"
              onClick={() => setResetNonce(n => n + 1)}
              aria-label="Reset 3D device orientation"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      <div
        className={`preview-stage-shell${show3D && ready3D ? " has-3d" : ""}${detailed ? " is-detailed" : ""}${dragging ? " is-dragging" : ""}`}
      >
        {/* Static / Mobile / Reduced-motion / SSR base bezel (instant paint + fallback) */}
        <div className="preview-matte">
          {!detailed && !show3D && (
            <Link
              className="figure-link"
              href={`/work/${project.slug}`}
              tabIndex={-1}
              aria-label={`Read the ${project.title} case study`}
            />
          )}
          <div className="preview-window">
            <div className="window-bar" aria-hidden="true">
              <i />
              <i />
              <i />
              <span>{project.title}</span>
            </div>

            {hasVideo && (
              <video
                ref={setVideoEl}
                className={show3D && ready3D ? "sr-only" : "stage-fallback-video"}
                hidden={mode !== "video" || (show3D && ready3D)}
                muted
                loop
                playsInline
                controls={!show3D && mode === "video"}
                preload="none"
                poster={project.image.src}
                onCanPlay={() => setVideoReady(true)}
                onPlay={() => setVideoPlaying(true)}
                onPause={() => setVideoPlaying(false)}
                onError={() => {
                  setVideoReady(false);
                  setVideoPlaying(false);
                  setMode("desktop");
                }}
              >
                {project.video?.webm && <source src={project.video.webm} type="video/webm" />}
                {project.video?.mp4 && <source src={project.video.mp4} type="video/mp4" />}
              </video>
            )}

            {mode === "mobile" && project.mobileImage && !show3D ? (
              <div className="mobile-fallback-frame">
                <Image
                  src={project.mobileImage}
                  alt={project.imageAlt}
                  loading={detailed ? "eager" : "lazy"}
                  sizes="(min-width: 761px) 320px, 80vw"
                />
              </div>
            ) : (
              !(mode === "video" && hasVideo && !(show3D && ready3D)) && (
                <Image
                  src={project.image}
                  alt={project.imageAlt}
                  loading={detailed ? "eager" : "lazy"}
                  sizes={sizes}
                />
              )
            )}
          </div>
          {project.mobileImage && !detailed && mode !== "mobile" && (
            <div className="phone-frame">
              <Image src={project.mobileImage} sizes="(min-width: 761px) 128px, 17vw" alt="" />
            </div>
          )}
        </div>

        {/* Desktop Interactive 3D Hardware Stage */}
        {show3D && (
          <div
            className="stage-3d-overlay"
            role="img"
            aria-label={`Interactive 3D hardware showcase for ${project.title}. Drag to inspect.`}
          >
            <ProjectDevice3D
              desktopSrc={project.image.src}
              desktopAspect={desktopAspect}
              mobileSrc={project.mobileImage?.src}
              mobileAspect={mobileAspect}
              videoElement={videoEl}
              videoReady={videoReady}
              mode={mode}
              resetNonce={resetNonce}
              activeInView={inView}
              onReady={handle3DReady}
              onDragChange={setDragging}
              onOrbitedChange={setOrbited}
            />
          </div>
        )}
      </div>
    </div>
  );
}

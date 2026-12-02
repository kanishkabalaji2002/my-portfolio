"use client";

import { useEffect, useRef } from "react";
import "./about-ipod.css";

const SONGS = [
  {
    title: "Yellow",
    artist: "Coldplay",
    emoji: "💛",
    color: "#f9ca24",
    url: "https://soundcloud.com/archelle-425093208/coldplay-yellow",
  },
  {
    title: "Write Me Another Song",
    artist: "The Overtunes",
    emoji: "🎸",
    color: "#e67e22",
    url: "https://soundcloud.com/theovertunes-sound/write-me-another-song",
  },
  {
    title: "Diet Mountain Dew",
    artist: "Lana Del Rey",
    emoji: "🌙",
    color: "#9b59b6",
    url: "https://soundcloud.com/gogava/lana-del-rey-diet-mountain-dew",
  },
  {
    title: "Ordinary (Remix)",
    artist: "Alex Warren",
    emoji: "🌿",
    color: "#27ae60",
    url: "https://soundcloud.com/user-541112540/alex-warren-ordinary-pedro-fellipe-remix",
  },
] as const;

/** Matches SoundCloud Widget API usage from ipod.html */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ScWidget = any;

const IDS = {
  scContainer: "about-ipod-sc-container",
  songsView: "about-ipod-songsView",
  nowPlayingView: "about-ipod-nowPlayingView",
  songsList: "about-ipod-songsList",
  npArt: "about-ipod-npArt",
  npEmoji: "about-ipod-npEmoji",
  npTitle: "about-ipod-npTitle",
  npArtist: "about-ipod-npArtist",
  npStatus: "about-ipod-npStatus",
  npProgress: "about-ipod-npProgress",
  npCurrent: "about-ipod-npCurrent",
  npDuration: "about-ipod-npDuration",
  wheel: "about-ipod-wheel",
  centerBtn: "about-ipod-centerBtn",
  wrapper: "about-ipod-wrapper",
} as const;

function gid(id: string): HTMLElement | null {
  return document.getElementById(id);
}

function formatTime(s: number): string {
  if (!s || Number.isNaN(s)) return "0:00";
  return `${Math.floor(s / 60)}:${Math.floor(s % 60)
    .toString()
    .padStart(2, "0")}`;
}

type SoundCloudGlobal = {
  Widget: ((iframe: HTMLIFrameElement) => ScWidget) & { Events: Record<string, string> };
};

function getSC(): SoundCloudGlobal | undefined {
  return (window as unknown as { SC?: SoundCloudGlobal }).SC;
}

export function AboutIpod() {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let cancelled = false;
    let teardown: (() => void) | null = null;
    let initAttempts = 0;
    const MAX_INIT_ATTEMPTS = 900;

    function init() {
      initAttempts++;
      if (initAttempts > MAX_INIT_ATTEMPTS) return;

      const SC = getSC();
      if (!SC?.Widget) {
        if (!cancelled) requestAnimationFrame(init);
        return;
      }

    const widgets: ScWidget[] = [];
    let activeWidget: ScWidget | null = null;
    let currentView: "songs" | "nowplaying" = "songs";
    let selectedSongIndex = 0;
    let currentSongIndex = 0;
    let isPlaying = false;
    let readyCount = 0;
    let scReady = false;
    let isDragging = false;

    const viewEls: Record<string, HTMLElement | null> = {
      songs: gid(IDS.songsView),
      nowplaying: gid(IDS.nowPlayingView),
    };

    function showView(v: "songs" | "nowplaying") {
      Object.values(viewEls).forEach((el) => el?.classList.remove("active"));
      viewEls[v]?.classList.add("active");
      currentView = v;
    }

    function setStatus(msg: string) {
      const el = gid(IDS.npStatus);
      if (el) el.textContent = msg;
    }

    function updateNowPlayingUI(index: number) {
      const song = SONGS[index];
      const t = gid(IDS.npTitle);
      const a = gid(IDS.npArtist);
      const e = gid(IDS.npEmoji);
      const art = gid(IDS.npArt);
      const prog = gid(IDS.npProgress);
      const cur = gid(IDS.npCurrent);
      const dur = gid(IDS.npDuration);
      if (t) t.textContent = song.title;
      if (a) a.textContent = song.artist;
      if (e) e.textContent = song.emoji;
      if (art) {
        art.style.background = `linear-gradient(135deg, ${song.color}88, ${song.color}44)`;
        art.style.boxShadow = `0 4px 16px ${song.color}66`;
      }
      if (prog) prog.style.width = "0%";
      if (cur) cur.textContent = "0:00";
      if (dur) dur.textContent = "—";
    }

    function updateSongSelection() {
      document.querySelectorAll(".about-ipod-root .song-item").forEach((el, i) => {
        el.classList.toggle("selected", i === selectedSongIndex);
      });
    }

    function stopAll() {
      widgets.forEach((w) => {
        try {
          w.pause();
        } catch {
          /* ignore */
        }
      });
      gid(IDS.npArt)?.classList.remove("spinning");
      isPlaying = false;
    }

    function playSong(index: number) {
      if (!scReady) {
        setStatus("Still loading...");
        return;
      }
      stopAll();
      currentSongIndex = index;
      selectedSongIndex = index;
      updateSongSelection();
      updateNowPlayingUI(index);
      activeWidget = widgets[index];
      setStatus("Loading...");
      window.setTimeout(() => {
        activeWidget?.seekTo(0);
        activeWidget?.play();
      }, 150);
      showView("nowplaying");
    }

    function togglePlayPause() {
      if (!scReady) {
        setStatus("Still loading...");
        return;
      }
      if (!activeWidget) {
        playSong(0);
        return;
      }
      if (isPlaying) activeWidget.pause();
      else activeWidget.play();
    }

    const scContainer = gid(IDS.scContainer);
    if (!scContainer) {
      if (!cancelled) requestAnimationFrame(init);
      return;
    }

    scContainer.innerHTML = "";

    SONGS.forEach((song, i) => {
      const iframe = document.createElement("iframe");
      iframe.setAttribute("allow", "autoplay");
      iframe.src = `https://w.soundcloud.com/player/?url=${encodeURIComponent(song.url)}&auto_play=false&buying=false&sharing=false&show_artwork=true&show_comments=false&hide_related=true&visual=false`;
      iframe.style.cssText = "width:1px;height:1px;border:none;";
      scContainer.appendChild(iframe);
      const widget = SC.Widget(iframe);
      widgets.push(widget);

      widget.bind(SC.Widget.Events.READY, () => {
        readyCount++;
        if (readyCount === SONGS.length) {
          scReady = true;
          setStatus("Ready — tap a song");
        }
      });
      widget.bind(SC.Widget.Events.FINISH, () => {
        if (i !== currentSongIndex) return;
        playSong((currentSongIndex + 1) % SONGS.length);
      });
      widget.bind(SC.Widget.Events.PLAY_PROGRESS, (data: { relativePosition: number; currentPosition: number }) => {
        if (i !== currentSongIndex) return;
        const prog = gid(IDS.npProgress);
        const cur = gid(IDS.npCurrent);
        if (prog) prog.style.width = `${data.relativePosition * 100}%`;
        if (cur) cur.textContent = formatTime(data.currentPosition / 1000);
        widget.getDuration((d: number) => {
          const dur = gid(IDS.npDuration);
          if (dur) dur.textContent = formatTime(d / 1000);
        });
      });
      widget.bind(SC.Widget.Events.PLAY, () => {
        if (i !== currentSongIndex) return;
        isPlaying = true;
        gid(IDS.npArt)?.classList.add("spinning");
        setStatus("▶ Now Playing");
      });
      widget.bind(SC.Widget.Events.PAUSE, () => {
        if (i !== currentSongIndex) return;
        isPlaying = false;
        gid(IDS.npArt)?.classList.remove("spinning");
        setStatus("⏸ Paused");
      });
    });

    const songsList = gid(IDS.songsList);
    if (songsList) {
      songsList.innerHTML = "";
      SONGS.forEach((s, i) => {
        const div = document.createElement("div");
        div.className = `song-item${i === 0 ? " selected" : ""}`;
        div.textContent = `${s.emoji} ${s.title} — ${s.artist}`;
        div.addEventListener("click", () => playSong(i));
        songsList.appendChild(div);
      });
    }

    function handleScroll(delta: number) {
      if (currentView === "songs") {
        selectedSongIndex = (selectedSongIndex + delta + SONGS.length) % SONGS.length;
        updateSongSelection();
        document
          .querySelectorAll(".about-ipod-root .song-item")
          [selectedSongIndex]?.scrollIntoView({ block: "nearest" });
      }
    }

    function clickFlash(x: number, y: number) {
      const el = document.createElement("div");
      el.className = "click-flash";
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      document.body.appendChild(el);
      window.setTimeout(() => el.remove(), 300);
    }

    function pointerClient(e: MouseEvent | TouchEvent): { x: number; y: number } | null {
      if ("touches" in e) {
        const t =
          e.touches.length > 0 ? e.touches[0] : e.changedTouches?.[0];
        if (!t) return null;
        return { x: t.clientX, y: t.clientY };
      }
      const m = e as MouseEvent;
      return { x: m.clientX, y: m.clientY };
    }

    function getWheelZone(e: MouseEvent | TouchEvent, el: HTMLElement): string {
      const r = el.getBoundingClientRect();
      const p = pointerClient(e);
      if (!p) return "top";
      const dx = p.x - (r.left + r.width / 2);
      const dy = p.y - (r.top + r.height / 2);
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < (r.width / 2) * 0.36) return "center";
      const angle = Math.atan2(dy, dx) * (180 / Math.PI);
      if (angle > -45 && angle <= 45) return "right";
      if (angle > 45 && angle <= 135) return "bottom";
      if (angle > 135 || angle <= -135) return "left";
      return "top";
    }

    function getAngle(e: MouseEvent | TouchEvent, el: HTMLElement): number {
      const r = el.getBoundingClientRect();
      const p = pointerClient(e);
      if (!p) return 0;
      return (
        Math.atan2(p.y - (r.top + r.height / 2), p.x - (r.left + r.width / 2)) *
        (180 / Math.PI)
      );
    }

    function handleWheelClick(zone: string, x: number, y: number) {
      clickFlash(x, y);
      if (zone === "top") {
        if (currentView === "nowplaying") showView("songs");
      } else if (zone === "right") {
        playSong((currentSongIndex + 1) % SONGS.length);
      } else if (zone === "left") {
        if (!activeWidget) return;
        activeWidget.getPosition((pos: number) => {
          if (pos / 1000 > 3) {
            activeWidget?.seekTo(0);
          } else {
            playSong((currentSongIndex - 1 + SONGS.length) % SONGS.length);
          }
        });
      } else if (zone === "bottom") {
        togglePlayPause();
        if (currentView !== "nowplaying") showView("nowplaying");
      }
    }

    const wheel = gid(IDS.wheel);
    const ANGLE_PER_STEP = 35;
    let wheelAngleStart: number | null = null;
    let lastAngle: number | null = null;
    let angleAccumulator = 0;

    const onWheelMouseDown = (e: MouseEvent) => {
      if (!wheel) return;
      if (getWheelZone(e, wheel) === "center") return;
      wheelAngleStart = getAngle(e, wheel);
      lastAngle = wheelAngleStart;
      isDragging = true;
      angleAccumulator = 0;
      e.preventDefault();
    };

    const onWindowMouseMove = (e: MouseEvent) => {
      if (!isDragging || !wheel || lastAngle === null) return;
      const angle = getAngle(e, wheel);
      let delta = angle - lastAngle;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      angleAccumulator += delta;
      lastAngle = angle;
      while (angleAccumulator > ANGLE_PER_STEP) {
        handleScroll(1);
        angleAccumulator -= ANGLE_PER_STEP;
      }
      while (angleAccumulator < -ANGLE_PER_STEP) {
        handleScroll(-1);
        angleAccumulator += ANGLE_PER_STEP;
      }
    };

    const onWindowMouseUp = (e: MouseEvent) => {
      if (!isDragging || !wheel || wheelAngleStart === null) return;
      const totalMove = Math.abs(getAngle(e, wheel) - wheelAngleStart);
      isDragging = false;
      if (totalMove < 15) handleWheelClick(getWheelZone(e, wheel), e.clientX, e.clientY);
    };

    const onWheelTouchStart = (e: TouchEvent) => {
      if (!wheel) return;
      if (getWheelZone(e, wheel) === "center") return;
      wheelAngleStart = getAngle(e, wheel);
      lastAngle = wheelAngleStart;
      isDragging = true;
      angleAccumulator = 0;
    };

    const onWheelTouchMove = (e: TouchEvent) => {
      if (!isDragging || !wheel || lastAngle === null || !e.touches.length) return;
      const angle = getAngle(e, wheel);
      let delta = angle - lastAngle;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      angleAccumulator += delta;
      lastAngle = angle;
      while (angleAccumulator > ANGLE_PER_STEP) {
        handleScroll(1);
        angleAccumulator -= ANGLE_PER_STEP;
      }
      while (angleAccumulator < -ANGLE_PER_STEP) {
        handleScroll(-1);
        angleAccumulator += ANGLE_PER_STEP;
      }
    };

    const onWheelTouchEnd = (e: TouchEvent) => {
      if (!isDragging || !wheel || wheelAngleStart === null) return;
      isDragging = false;
      const totalMove = Math.abs(getAngle(e, wheel) - wheelAngleStart);
      const te = e.changedTouches[0];
      if (totalMove < 15 && te) {
        handleWheelClick(getWheelZone(e, wheel), te.clientX, te.clientY);
      }
    };

    const onCenterClick = (e: MouseEvent) => {
      clickFlash(e.clientX, e.clientY);
      if (currentView === "songs") playSong(selectedSongIndex);
      else if (currentView === "nowplaying") togglePlayPause();
      e.stopPropagation();
    };

    wheel?.addEventListener("mousedown", onWheelMouseDown);
    window.addEventListener("mousemove", onWindowMouseMove);
    window.addEventListener("mouseup", onWindowMouseUp);
    wheel?.addEventListener("touchstart", onWheelTouchStart, { passive: true });
    wheel?.addEventListener("touchmove", onWheelTouchMove, { passive: true });
    wheel?.addEventListener("touchend", onWheelTouchEnd);

    const centerBtn = gid(IDS.centerBtn);
    centerBtn?.addEventListener("click", onCenterClick);

    const wrapper = gid(IDS.wrapper);
    const onSectionMouseMove = (e: MouseEvent) => {
      if (!wrapper || isDragging) return;
      const rx = ((e.clientY - window.innerHeight / 2) / (window.innerHeight / 2)) * 6;
      const ry = ((e.clientX - window.innerWidth / 2) / (window.innerWidth / 2)) * -10;
      wrapper.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
    };
    const onSectionMouseLeave = () => {
      if (!wrapper) return;
      wrapper.style.transform = "rotateY(-8deg) rotateX(4deg)";
    };
    sectionRef.current?.addEventListener("mousemove", onSectionMouseMove);
    sectionRef.current?.addEventListener("mouseleave", onSectionMouseLeave);

    updateSongSelection();
    updateNowPlayingUI(0);
    setStatus("Initializing...");

    teardown = () => {
      wheel?.removeEventListener("mousedown", onWheelMouseDown);
      window.removeEventListener("mousemove", onWindowMouseMove);
      window.removeEventListener("mouseup", onWindowMouseUp);
      wheel?.removeEventListener("touchstart", onWheelTouchStart);
      wheel?.removeEventListener("touchmove", onWheelTouchMove);
      wheel?.removeEventListener("touchend", onWheelTouchEnd);
      centerBtn?.removeEventListener("click", onCenterClick);
      sectionRef.current?.removeEventListener("mousemove", onSectionMouseMove);
      sectionRef.current?.removeEventListener("mouseleave", onSectionMouseLeave);
      scContainer.innerHTML = "";
      widgets.length = 0;
    };
    }

    init();

    return () => {
      cancelled = true;
      teardown?.();
    };
  }, []);

  return (
    <>
      <div
        ref={sectionRef}
        className="about-ipod-section shrink-0 w-full max-w-full lg:w-auto"
        aria-label="Playlist"
        role="region"
      >
        <div className="about-ipod-root mx-auto flex w-full justify-center lg:justify-start">
          <div id={IDS.scContainer} className="about-ipod-sc-hidden" aria-hidden />

          <div className="scene flex justify-center">
            <div className="ipod-wrapper" id={IDS.wrapper}>
                <div className="ipod">
                  <div className="hold-switch" aria-hidden />
                  <div className="headphone-jack" aria-hidden />

                  <div className="screen-bezel">
                    <div className="screen" id="about-ipod-screen">
                      <div className="view active" id={IDS.songsView}>
                        <div className="screen-header">
                          <span>Songs</span>
                          <div className="battery-icon">
                            <div className="battery-fill" />
                          </div>
                        </div>
                        <div id={IDS.songsList} />
                      </div>

                      <div className="view now-playing-view" id={IDS.nowPlayingView}>
                        <div className="np-art" id={IDS.npArt}>
                          <span id={IDS.npEmoji}>🎵</span>
                        </div>
                        <div className="np-info">
                          <div className="np-title" id={IDS.npTitle}>
                            Select a song
                          </div>
                          <div className="np-artist" id={IDS.npArtist}>
                            —
                          </div>
                        </div>
                        <div className="np-status" id={IDS.npStatus}>
                          Loading...
                        </div>
                        <div className="np-progress-bar">
                          <div className="np-progress-fill" id={IDS.npProgress} />
                        </div>
                        <div className="np-times">
                          <span id={IDS.npCurrent}>0:00</span>
                          <span id={IDS.npDuration}>—</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="wheel-container">
                    <div className="wheel" id={IDS.wheel}>
                      <span className="wheel-label menu">MENU</span>
                      <span className="wheel-label back">⏮</span>
                      <span className="wheel-label forward">⏭</span>
                      <span className="wheel-label play">▶</span>
                      <button type="button" className="center-btn" id={IDS.centerBtn} aria-label="Select or play" />
                    </div>
                  </div>
                  <div className="connector" aria-hidden />
                </div>
              </div>
          </div>
        </div>
      </div>
    </>
  );
}

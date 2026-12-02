"use client";

import { Inter } from "next/font/google";
import { useEffect, useRef } from "react";
import "./about-photobooth.css";

const interPhoto = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-photo-ui",
});

/** Resolved family for canvas `ctx.font` (matches next/font subset). */
const photoCanvasFamily = interPhoto.style.fontFamily;

const PB = {
  video: "about-pb-video",
  liveCanvas: "about-pb-liveCanvas",
  viewfinder: "about-pb-viewfinder",
  startOverlay: "about-pb-startOverlay",
  countdownOverlay: "about-pb-countdownOverlay",
  countdownNum: "about-pb-countdownNum",
  flash: "about-pb-flash",
  shootBtn: "about-pb-shootBtn",
  downloadBtn: "about-pb-downloadBtn",
  statusMsg: "about-pb-statusMsg",
  stripModal: "about-pb-stripModal",
  stripOutput: "about-pb-stripOutput",
  stripCanvas: "about-pb-stripCanvas",
} as const;

function pbEl<T extends HTMLElement>(id: (typeof PB)[keyof typeof PB]): T | null {
  return document.getElementById(id) as T | null;
}

function thumbEl(slot: number): HTMLElement | null {
  return document.getElementById(`about-pb-thumb${slot}`);
}

const FILTERS: {
  name: string;
  fn: ((d: Uint8ClampedArray) => void) | null;
}[] = [
  { name: "Normal", fn: null },
  {
    name: "Noir",
    fn: (d) => {
      for (let i = 0; i < d.length; i += 4) {
        const g = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
        d[i] = d[i + 1] = d[i + 2] = Math.min(255, g * 1.1);
      }
    },
  },
  {
    name: "Warm",
    fn: (d) => {
      for (let i = 0; i < d.length; i += 4) {
        d[i] = Math.min(255, d[i] * 1.15);
        d[i + 1] = Math.min(255, d[i + 1] * 1.05);
        d[i + 2] = Math.max(0, d[i + 2] * 0.82);
      }
    },
  },
  {
    name: "Cool",
    fn: (d) => {
      for (let i = 0; i < d.length; i += 4) {
        d[i] = Math.max(0, d[i] * 0.82);
        d[i + 1] = Math.min(255, d[i + 1] * 1.02);
        d[i + 2] = Math.min(255, d[i + 2] * 1.22);
      }
    },
  },
  {
    name: "Fade",
    fn: (d) => {
      for (let i = 0; i < d.length; i += 4) {
        d[i] = Math.min(255, d[i] * 0.82 + 42);
        d[i + 1] = Math.min(255, d[i + 1] * 0.82 + 38);
        d[i + 2] = Math.min(255, d[i + 2] * 0.82 + 34);
      }
    },
  },
  {
    name: "Vivid",
    fn: (d) => {
      for (let i = 0; i < d.length; i += 4) {
        const a = (d[i] + d[i + 1] + d[i + 2]) / 3;
        d[i] = Math.min(255, a + (d[i] - a) * 1.6);
        d[i + 1] = Math.min(255, a + (d[i + 1] - a) * 1.6);
        d[i + 2] = Math.min(255, a + (d[i + 2] - a) * 1.6);
      }
    },
  },
  {
    name: "Pinky",
    fn: (d) => {
      for (let i = 0; i < d.length; i += 4) {
        d[i] = Math.min(255, d[i] * 1.1 + 20);
        d[i + 1] = Math.max(0, d[i + 1] * 0.88);
        d[i + 2] = Math.min(255, d[i + 2] * 0.92 + 10);
      }
    },
  },
];

export function AboutPhotobooth() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = rootRef.current;
    if (!(mount instanceof HTMLDivElement)) return;
    const hostRoot = mount;

    let stream: MediaStream | null = null;
    let currentFilter = 0;
    const photos: (HTMLCanvasElement | null)[] = [null, null, null, null];
    let shooting = false;
    let currentDesign = 0;
    let rafId = 0;
    let disposed = false;
    let initInFlight = false;

    const v = document.getElementById(PB.video);
    const lc = document.getElementById(PB.liveCanvas);
    if (!(v instanceof HTMLVideoElement) || !(lc instanceof HTMLCanvasElement)) return;
    const videoEl = v;
    const liveCanvasEl = lc;
    const liveCtxRaw = liveCanvasEl.getContext("2d");
    if (!liveCtxRaw) return;
    const liveCtx = liveCtxRaw;

    const W = 320;
    const photoH = Math.round((W * 3) / 4);
    const spacerH = 12;
    const dateStr = new Date().toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });

    function drawPhotos(
      ctx: CanvasRenderingContext2D,
      startY: number,
      gap: number,
      rounded: boolean,
    ) {
      for (let i = 0; i < 4; i++) {
        const y = startY + i * (photoH + gap);
        if (photos[i]) {
          if (rounded) {
            ctx.save();
            ctx.beginPath();
            ctx.roundRect(0, y, W, photoH, 8);
            ctx.clip();
            ctx.drawImage(photos[i]!, 0, y, W, photoH);
            ctx.restore();
          } else {
            ctx.drawImage(photos[i]!, 0, y, W, photoH);
          }
        } else {
          ctx.fillStyle = "#ddd";
          ctx.fillRect(0, y, W, photoH);
        }
      }
    }

    function renderClassic(sc: HTMLCanvasElement) {
      const sprH = 22;
      const headH = 52;
      const footH = 40;
      const totalH = headH + sprH + (photoH + spacerH) * 4 - spacerH + sprH + footH;
      sc.width = W;
      sc.height = totalH;
      const ctx = sc.getContext("2d")!;

      ctx.fillStyle = "#f5f0e8";
      ctx.fillRect(0, 0, W, totalH);

      ctx.fillStyle = "#111";
      ctx.fillRect(0, 0, W, headH);
      ctx.fillStyle = "#fff";
      ctx.font = `bold 20px ${photoCanvasFamily}`;
      ctx.fillText("PHOTO BOOTH", 16, 28);
      ctx.fillStyle = "#888";
      ctx.font = `9px ${photoCanvasFamily}`;
      ctx.fillText(dateStr, 16, 44);

      const drawSprockets = (y: number) => {
        ctx.fillStyle = "#111";
        ctx.fillRect(0, y, W, sprH);
        for (let i = 0; i < 6; i++) {
          ctx.fillStyle = "#000";
          ctx.beginPath();
          ctx.roundRect(16 + i * 50, y + 5, 18, 12, 3);
          ctx.fill();
        }
      };
      drawSprockets(headH);
      drawPhotos(ctx, headH + sprH, spacerH, false);
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = "#f5f0e8";
        ctx.fillRect(0, headH + sprH + (i + 1) * photoH + i * spacerH, W, spacerH);
      }
      drawSprockets(headH + sprH + (photoH + spacerH) * 4 - spacerH);
      const footY = headH + sprH + (photoH + spacerH) * 4 - spacerH + sprH;
      ctx.fillStyle = "#111";
      ctx.fillRect(0, footY, W, footH);
      ctx.fillStyle = "#888";
      ctx.font = `9px ${photoCanvasFamily}`;
      ctx.textAlign = "center";
      ctx.fillText("✦  instant digital prints  ✦", W / 2, footY + 26);
    }

    function renderSoft(sc: HTMLCanvasElement) {
      const pad = 16;
      const gap = 10;
      const headH = 56;
      const footH = 48;
      const innerW = W - pad * 2;
      const iPhotoH = Math.round((innerW * 3) / 4);
      const totalH = headH + (iPhotoH + gap) * 4 - gap + footH + pad;
      sc.width = W;
      sc.height = totalH;
      const ctx = sc.getContext("2d")!;

      ctx.fillStyle = "#fdf6f0";
      ctx.fillRect(0, 0, W, totalH);

      ctx.strokeStyle = "#f0c8c8";
      ctx.lineWidth = 3;
      ctx.strokeRect(6, 6, W - 12, totalH - 12);
      ctx.strokeStyle = "#f0c8c8";
      ctx.lineWidth = 1;
      ctx.strokeRect(10, 10, W - 20, totalH - 20);

      ctx.fillStyle = "#c4808a";
      ctx.font = `italic bold 18px ${photoCanvasFamily}`;
      ctx.textAlign = "center";
      ctx.fillText("~ memories ~", W / 2, 36);
      ctx.fillStyle = "#d4a0a8";
      ctx.font = `9px ${photoCanvasFamily}`;
      ctx.fillText(dateStr, W / 2, 50);

      for (let i = 0; i < 4; i++) {
        const y = headH + i * (iPhotoH + gap);
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(pad, y, innerW, iPhotoH, 10);
        ctx.clip();
        if (photos[i]) ctx.drawImage(photos[i]!, pad, y, innerW, iPhotoH);
        else {
          ctx.fillStyle = "#f0e0e4";
          ctx.fillRect(pad, y, innerW, iPhotoH);
        }
        ctx.restore();
        ctx.strokeStyle = "rgba(200,150,160,0.4)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(pad, y, innerW, iPhotoH, 10);
        ctx.stroke();
      }

      const footY = headH + (iPhotoH + gap) * 4 - gap + 8;
      ctx.fillStyle = "#c4808a";
      ctx.font = `10px ${photoCanvasFamily}`;
      ctx.textAlign = "center";
      ctx.fillText("♡  photo booth  ♡", W / 2, footY + 28);
    }

    function renderNoir(sc: HTMLCanvasElement) {
      const headH = 60;
      const footH = 44;
      const sprH = 18;
      const totalH = headH + sprH + (photoH + spacerH) * 4 - spacerH + sprH + footH;
      sc.width = W;
      sc.height = totalH;
      const ctx = sc.getContext("2d")!;

      ctx.fillStyle = "#0a0a0a";
      ctx.fillRect(0, 0, W, totalH);

      ctx.fillStyle = "#fff";
      ctx.font = `bold 26px ${photoCanvasFamily}`;
      ctx.textAlign = "center";
      ctx.fillText("PHOTO BOOTH", W / 2, 36);
      ctx.fillStyle = "#555";
      ctx.font = `9px ${photoCanvasFamily}`;
      ctx.fillText(dateStr.toUpperCase(), W / 2, 52);

      ctx.fillStyle = "#fff";
      ctx.fillRect(0, headH, W, 1);

      const drawSpr = (y: number) => {
        ctx.fillStyle = "#0a0a0a";
        ctx.fillRect(0, y, W, sprH);
        for (let i = 0; i < 6; i++) {
          ctx.strokeStyle = "#333";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(16 + i * 50, y + 4, 18, 10, 2);
          ctx.stroke();
        }
      };
      drawSpr(headH + 1);
      drawPhotos(ctx, headH + 1 + sprH, spacerH, false);
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = "#0a0a0a";
        ctx.fillRect(0, headH + 1 + sprH + (i + 1) * photoH + i * spacerH, W, spacerH);
      }
      drawSpr(headH + 1 + sprH + (photoH + spacerH) * 4 - spacerH);

      const footY = headH + 1 + sprH + (photoH + spacerH) * 4 - spacerH + sprH;
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, footY, W, 1);
      ctx.fillStyle = "#555";
      ctx.font = `8px ${photoCanvasFamily}`;
      ctx.textAlign = "center";
      ctx.fillText("— INSTANT DIGITAL PRINTS —", W / 2, footY + footH / 2 + 4);
    }

    function renderFunfair(sc: HTMLCanvasElement) {
      const pad = 14;
      const gap = 8;
      const headH = 60;
      const footH = 52;
      const innerW = W - pad * 2;
      const iPhotoH = Math.round((innerW * 3) / 4);
      const totalH = headH + (iPhotoH + gap) * 4 - gap + footH + pad;
      sc.width = W;
      sc.height = totalH;
      const ctx = sc.getContext("2d")!;

      const colors = ["#fffbe6", "#fff0f5", "#f0f8ff", "#f5fff0"];
      for (let i = 0; i < 4; i++) {
        const y = headH + i * (iPhotoH + gap);
        ctx.fillStyle = colors[i];
        ctx.fillRect(0, i === 0 ? 0 : y - gap, W, i === 0 ? y + iPhotoH : iPhotoH + gap);
      }
      ctx.fillStyle = "#fffbe6";
      ctx.fillRect(0, 0, W, headH);
      ctx.fillStyle = "#f0f8ff";
      ctx.fillRect(0, totalH - footH, W, footH);

      const dots = ["#FF6B6B", "#FFD93D", "#6BCB77", "#4D96FF", "#FF6FC8"];
      const dotY = (i: number) => headH + (i * (totalH - headH - footH)) / 20 + 8;
      for (let i = 0; i < 20; i++) {
        ctx.fillStyle = dots[i % dots.length];
        ctx.beginPath();
        ctx.arc(6, dotY(i), 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(W - 6, dotY(i), 4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = "#333";
      ctx.font = `bold 22px ${photoCanvasFamily}`;
      ctx.textAlign = "center";
      ctx.fillText("✨ PHOTO BOOTH ✨", W / 2, 34);
      ctx.fillStyle = "#888";
      ctx.font = `9px ${photoCanvasFamily}`;
      ctx.fillText(dateStr, W / 2, 50);

      for (let i = 0; i < 4; i++) {
        const y = headH + i * (iPhotoH + gap);
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(pad, y, innerW, iPhotoH, 6);
        ctx.clip();
        if (photos[i]) ctx.drawImage(photos[i]!, pad, y, innerW, iPhotoH);
        else {
          ctx.fillStyle = "#eee";
          ctx.fillRect(pad, y, innerW, iPhotoH);
        }
        ctx.restore();
      }

      ctx.fillStyle = "#555";
      ctx.font = `10px ${photoCanvasFamily}`;
      ctx.textAlign = "center";
      ctx.fillText("🎉  have fun!  🎉", W / 2, totalH - footH / 2 + 4);
    }

    function renderVintage(sc: HTMLCanvasElement) {
      const pad = 20;
      const gap = 14;
      const headH = 70;
      const footH = 56;
      const innerW = W - pad * 2;
      const iPhotoH = Math.round((innerW * 3) / 4);
      const totalH = headH + (iPhotoH + gap) * 4 - gap + footH + pad * 2;
      sc.width = W;
      sc.height = totalH;
      const ctx = sc.getContext("2d")!;

      ctx.fillStyle = "#f2e8d5";
      ctx.fillRect(0, 0, W, totalH);

      const vg = ctx.createRadialGradient(W / 2, totalH / 2, totalH * 0.3, W / 2, totalH / 2, totalH * 0.8);
      vg.addColorStop(0, "rgba(0,0,0,0)");
      vg.addColorStop(1, "rgba(80,50,20,0.18)");
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, totalH);

      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = "#b89a6a";
      ctx.lineWidth = 2;
      ctx.strokeRect(8, 8, W - 16, totalH - 16);
      ctx.setLineDash([]);
      ctx.strokeStyle = "#c8aa7a";
      ctx.lineWidth = 1;
      ctx.strokeRect(12, 12, W - 24, totalH - 24);

      ctx.fillStyle = "#6b4f2a";
      ctx.font = `italic bold 15px ${photoCanvasFamily}`;
      ctx.textAlign = "center";
      ctx.fillText("Photographic Memories", W / 2, 38);
      ctx.fillStyle = "#9a7a50";
      ctx.font = `8px ${photoCanvasFamily}`;
      ctx.fillText("— " + dateStr + " —", W / 2, 54);
      ctx.fillStyle = "#b89a6a";
      ctx.font = `8px ${photoCanvasFamily}`;
      ctx.fillText("INSTANT PRINT  No. " + Math.floor(Math.random() * 9999 + 1000), W / 2, 66);

      for (let i = 0; i < 4; i++) {
        const y = headH + i * (iPhotoH + gap);
        ctx.shadowColor = "rgba(0,0,0,0.2)";
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 2;
        ctx.fillStyle = "#fff";
        ctx.fillRect(pad - 2, y - 2, innerW + 4, iPhotoH + 4);
        ctx.shadowColor = "transparent";
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;
        if (photos[i]) ctx.drawImage(photos[i]!, pad, y, innerW, iPhotoH);
        else {
          ctx.fillStyle = "#e8dcc8";
          ctx.fillRect(pad, y, innerW, iPhotoH);
        }
        ctx.strokeStyle = "#c8aa7a";
        ctx.lineWidth = 1;
        ctx.strokeRect(pad, y, innerW, iPhotoH);
      }

      ctx.fillStyle = "#9a7a50";
      ctx.font = `italic 10px ${photoCanvasFamily}`;
      ctx.textAlign = "center";
      const footY = headH + (iPhotoH + gap) * 4 - gap + pad;
      ctx.fillText("~ a moment in time ~", W / 2, footY + 30);
    }

    const designs = [renderClassic, renderSoft, renderNoir, renderFunfair, renderVintage];

    function renderStripCanvas(sc: HTMLCanvasElement) {
      designs[currentDesign](sc);
    }

    function setStatus(msg: string, highlight: boolean) {
      const statusEl = pbEl(PB.statusMsg);
      if (!statusEl) return;
      statusEl.textContent = msg;
      statusEl.classList.toggle("highlight", highlight);
    }

    function applyFilter(ctx: CanvasRenderingContext2D, w: number, h: number) {
      const fn = FILTERS[currentFilter].fn;
      if (!fn) return;
      const id = ctx.getImageData(0, 0, w, h);
      fn(id.data);
      ctx.putImageData(id, 0, 0);
    }

    function liveLoop() {
      if (!stream || disposed) return;
      const w = liveCanvasEl.width;
      const h = liveCanvasEl.height;
      liveCtx.drawImage(videoEl, 0, 0, w, h);
      applyFilter(liveCtx, w, h);
      rafId = requestAnimationFrame(liveLoop);
    }

    function setFilter(i: number) {
      currentFilter = i;
      hostRoot.querySelectorAll(".filter-pill").forEach((p, j) => {
        p.classList.toggle("active", j === i);
      });
    }

    function downloadStrip() {
      const sc = pbEl<HTMLCanvasElement>(PB.stripCanvas);
      if (!sc) return;
      const a = document.createElement("a");
      a.download = `photobooth-${Date.now()}.png`;
      a.href = sc.toDataURL("image/png");
      a.click();
    }

    function closeModal(e: MouseEvent) {
      const modal = pbEl(PB.stripModal);
      if (modal && e.target === modal) modal.classList.remove("show");
    }

    function setDesignModal(i: number) {
      currentDesign = i;
      hostRoot.querySelectorAll(".modal-design-btn").forEach((b, j) => {
        b.classList.toggle("active", j === i);
      });
      const sc = pbEl<HTMLCanvasElement>(PB.stripCanvas);
      if (sc) renderStripCanvas(sc);
    }

    function showStrip() {
      const modal = pbEl(PB.stripModal);
      const out = pbEl(PB.stripOutput);
      const sc = pbEl<HTMLCanvasElement>(PB.stripCanvas);
      if (!modal || !out || !sc) return;
      out.style.animation = "none";
      void out.offsetWidth;
      out.style.animation = "aboutpb-stripFall 1s cubic-bezier(0.22,1,0.36,1) forwards";
      renderStripCanvas(sc);
      modal.classList.add("show");
    }

    function placeThumb(slot: number, canvas: HTMLCanvasElement) {
      const thumb = thumbEl(slot);
      if (!thumb) return;
      thumb.innerHTML = "";
      const cv = document.createElement("canvas");
      cv.width = canvas.width;
      cv.height = canvas.height;
      cv.getContext("2d")!.drawImage(canvas, 0, 0);
      thumb.appendChild(cv);

      const ov = document.createElement("div");
      ov.className = "retake-overlay";
      ov.textContent = "↺ Retake";
      ov.onclick = () => retake(slot);
      thumb.appendChild(ov);

      thumb.classList.add("filled");
      thumb.classList.remove("active-slot");
    }

    function retake(slot: number) {
      if (shooting) return;
      photos[slot] = null;
      const t = thumbEl(slot);
      if (!t) return;
      t.innerHTML = `<div class="strip-thumb-num">${slot + 1}</div>`;
      t.classList.remove("filled");
      t.classList.add("active-slot");
      const dl = pbEl(PB.downloadBtn);
      dl?.classList.remove("show");
      const shootBtn = pbEl<HTMLButtonElement>(PB.shootBtn);
      if (shootBtn) {
        shootBtn.textContent = "📸 TAKE PHOTO";
        shootBtn.onclick = startCountdown;
        shootBtn.disabled = false;
      }
      setStatus(`Retaking photo ${slot + 1} — smile!`, false);
    }

    function capture(slot: number) {
      const flash = pbEl(PB.flash);
      flash?.classList.remove("pop");
      void flash?.offsetWidth;
      flash?.classList.add("pop");

      const cap = document.createElement("canvas");
      cap.width = liveCanvasEl.width;
      cap.height = liveCanvasEl.height;
      const ctx = cap.getContext("2d")!;
      ctx.drawImage(liveCanvasEl, 0, 0);
      photos[slot] = cap;

      placeThumb(slot, cap);

      const filled = photos.filter(Boolean).length;
      const nextSlot = photos.indexOf(null);

      hostRoot.querySelectorAll(".strip-thumb").forEach((t) => t.classList.remove("active-slot"));
      if (nextSlot !== -1) thumbEl(nextSlot)?.classList.add("active-slot");

      const shootBtn = pbEl<HTMLButtonElement>(PB.shootBtn);

      if (filled < 4) {
        setStatus(`Photo ${filled}/4 ✓ — ${4 - filled} more to go!`, true);
        setTimeout(() => {
          shooting = false;
          if (shootBtn) shootBtn.disabled = false;
          setStatus(`Smile! ${4 - filled} photo${4 - filled > 1 ? "s" : ""} left`, false);
        }, 600);
      } else {
        setStatus("Strip complete! 🎉 View your strip below", true);
        pbEl(PB.downloadBtn)?.classList.add("show");
        if (shootBtn) {
          shootBtn.textContent = "🎞 View My Strip";
          shooting = false;
          shootBtn.disabled = false;
          shootBtn.onclick = showStrip;
        }
        setTimeout(showStrip, 800);
      }
    }

    function startCountdown() {
      if (shooting) return;
      const nextSlot = photos.indexOf(null);
      if (nextSlot === -1) {
        showStrip();
        return;
      }

      shooting = true;
      const shootBtn = pbEl<HTMLButtonElement>(PB.shootBtn);
      if (shootBtn) shootBtn.disabled = true;
      let n = 3;
      const co = document.getElementById(PB.countdownOverlay);
      const cnum = document.getElementById(PB.countdownNum);
      if (!(co instanceof HTMLElement) || !(cnum instanceof HTMLElement)) return;

      co.classList.add("show");

      const countEl = cnum;
      const overEl = co;

      function tick() {
        countEl.textContent = String(n);
        countEl.style.animation = "none";
        void countEl.offsetWidth;
        countEl.style.animation =
          "aboutpb-countPop 0.5s cubic-bezier(0.34,1.56,0.64,1)";
        setStatus(`Get ready... ${n}`, true);
        if (n === 0) {
          overEl.classList.remove("show");
          capture(nextSlot);
          return;
        }
        n--;
        setTimeout(tick, 900);
      }
      tick();
    }

    async function initCamera() {
      if (initInFlight || stream || disposed) return;
      initInFlight = true;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: 1280, height: 960 },
          audio: false,
        });
        videoEl.srcObject = stream;
        videoEl.onloadedmetadata = () => {
          if (disposed) return;
          liveCanvasEl.width = videoEl.videoWidth;
          liveCanvasEl.height = videoEl.videoHeight;
          liveLoop();
          setStatus("Smile! Take 4 photos for your strip ✨", false);
          const shootBtn = pbEl<HTMLButtonElement>(PB.shootBtn);
          if (shootBtn) shootBtn.disabled = false;
          document
            .getElementById(PB.startOverlay)
            ?.classList.add("about-pb-start-overlay--hidden");
        };
      } catch {
        setStatus("Camera unavailable — allow access to use", false);
        const shootBtn = pbEl<HTMLButtonElement>(PB.shootBtn);
        if (shootBtn) shootBtn.disabled = true;
      } finally {
        initInFlight = false;
      }
    }

    const shootBtn = pbEl<HTMLButtonElement>(PB.shootBtn);
    if (shootBtn) {
      shootBtn.disabled = true;
      shootBtn.onclick = startCountdown;
    }

    const downloadBtn = pbEl<HTMLButtonElement>(PB.downloadBtn);
    if (downloadBtn) downloadBtn.onclick = showStrip;

    hostRoot.querySelectorAll(".filter-pill").forEach((pill, i) => {
      (pill as HTMLElement).onclick = () => setFilter(i);
    });

    hostRoot.querySelectorAll(".modal-design-btn").forEach((btn, j) => {
      (btn as HTMLElement).onclick = () => setDesignModal(j);
    });

    const stripModal = pbEl(PB.stripModal);
    stripModal?.addEventListener("click", closeModal);

    const modalDownload = hostRoot.querySelector(".about-pb-modal-download");
    const modalClose = hostRoot.querySelector(".about-pb-modal-close");

    const onModalDownloadClick = () => downloadStrip();
    const onModalCloseClick = () => stripModal?.classList.remove("show");

    modalDownload?.addEventListener("click", onModalDownloadClick);
    modalClose?.addEventListener("click", onModalCloseClick);

    const startOverlayEl = pbEl<HTMLButtonElement>(PB.startOverlay);
    const onStartCamera = () => {
      void initCamera();
    };
    startOverlayEl?.addEventListener("click", onStartCamera);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      stream?.getTracks().forEach((t) => t.stop());
      stream = null;
      stripModal?.removeEventListener("click", closeModal);
      modalDownload?.removeEventListener("click", onModalDownloadClick);
      modalClose?.removeEventListener("click", onModalCloseClick);
      if (shootBtn) shootBtn.onclick = null;
      if (downloadBtn) downloadBtn.onclick = null;
      hostRoot.querySelectorAll(".filter-pill").forEach((p) => {
        (p as HTMLElement).onclick = null;
      });
      hostRoot.querySelectorAll(".modal-design-btn").forEach((b) => {
        (b as HTMLElement).onclick = null;
      });
      startOverlayEl?.removeEventListener("click", onStartCamera);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className={`about-photobooth-root shrink-0 ${interPhoto.variable}`}
    >
      <div className="booth-machine">
        <div className="booth-top">
          <div>
            <div className="booth-brand">Photo Booth</div>
            <div className="booth-sub">Instant Digital Prints</div>
          </div>
          <div className="booth-lights">
            <div className="photo-booth-light" aria-hidden />
            <div className="photo-booth-light" aria-hidden />
            <div className="photo-booth-light" aria-hidden />
          </div>
        </div>

        <div className="booth-screen-area">
          <div className="viewfinder" id={PB.viewfinder}>
            <video id={PB.video} autoPlay playsInline muted />
            <canvas className="about-pb-live-canvas" id={PB.liveCanvas} />

            <div className="vf-corner tl" aria-hidden />
            <div className="vf-corner tr" aria-hidden />
            <div className="vf-corner bl" aria-hidden />
            <div className="vf-corner br" aria-hidden />

            <div className="live-badge">
              <div className="live-dot" aria-hidden />
              LIVE
            </div>

            <div className="countdown-overlay" id={PB.countdownOverlay}>
              <div className="countdown-num" id={PB.countdownNum}>
                3
              </div>
            </div>
            <div className="flash" id={PB.flash} />

            <button
              type="button"
              id={PB.startOverlay}
              className="about-pb-start-overlay"
              aria-label="Click to start camera"
            >
              <span className="about-pb-start-emoji" aria-hidden>
                📷
              </span>
              <span className="about-pb-start-title">Click to start camera</span>
              <span className="about-pb-start-hint">Camera only activates when you click</span>
            </button>
          </div>

          <div className="strip-row" id="about-pb-stripRow">
            <div className="strip-thumb active-slot" id="about-pb-thumb0">
              <div className="strip-thumb-num">1</div>
            </div>
            <div className="strip-thumb" id="about-pb-thumb1">
              <div className="strip-thumb-num">2</div>
            </div>
            <div className="strip-thumb" id="about-pb-thumb2">
              <div className="strip-thumb-num">3</div>
            </div>
            <div className="strip-thumb" id="about-pb-thumb3">
              <div className="strip-thumb-num">4</div>
            </div>
          </div>
        </div>

        <div className="booth-controls">
          <div className="filter-label">Choose a filter</div>
          <div className="filter-pills" id="about-pb-filterPills">
            {FILTERS.map((f, i) => (
              <button key={f.name} type="button" className={`filter-pill${i === 0 ? " active" : ""}`}>
                {f.name}
              </button>
            ))}
          </div>

          <div className="shoot-row">
            <button type="button" className="shoot-btn" id={PB.shootBtn}>
              TAKE PHOTO
            </button>
            <button type="button" className="download-btn" id={PB.downloadBtn}>
              View Strip
            </button>
          </div>
          <div className="status-msg" id={PB.statusMsg}>
            Allow camera access to begin
          </div>
        </div>

        <div className="booth-bottom">
          <div className="coin-slot" aria-hidden />
          <div className="booth-footer-text">4 photos · 1 strip</div>
          <div className="coin-slot" aria-hidden />
        </div>
      </div>

      <div className="strip-modal" id={PB.stripModal}>
        <div className="strip-modal-inner">
          <div className="strip-output" id={PB.stripOutput}>
            <canvas id={PB.stripCanvas} />
          </div>
          <div className="strip-modal-designs">
            <button type="button" className="modal-design-btn active">
              🎞 Classic
            </button>
            <button type="button" className="modal-design-btn">
              🌸 Soft
            </button>
            <button type="button" className="modal-design-btn">
              🖤 Noir
            </button>
            <button type="button" className="modal-design-btn">
              🌈 Funfair
            </button>
            <button type="button" className="modal-design-btn">
              💌 Vintage
            </button>
          </div>
          <div className="strip-modal-btns strip-modal-btns--inline">
            <button type="button" className="modal-btn primary about-pb-modal-download">
              ⬇ Download
            </button>
            <button type="button" className="modal-btn secondary about-pb-modal-close">
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

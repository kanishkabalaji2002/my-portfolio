"use client";

import { useEffect, useRef } from "react";
import "./about-dock-tabs.css";

type DockTabKey = "tools" | "books" | "bucketlist";

const DATA: Record<DockTabKey, Array<{ name: string; sub?: string; badge?: string; done?: boolean }>> = {
  tools: [
    { name: "Figma", sub: "Design & prototyping", badge: "daily" },
    { name: "Cursor", sub: "AI code editor", badge: "daily" },
    { name: "Notion", sub: "Notes & planning", badge: "daily" },
    { name: "Claude", sub: "AI thinking partner", badge: "daily" },
    { name: "Framer", sub: "Website building", badge: "often" },
  ],
  books: [
    { name: "The Design of Everyday Things", sub: "Don Norman", badge: "design" },
    { name: "Thinking, Fast and Slow", sub: "Daniel Kahneman", badge: "psych" },
    { name: "Creative Confidence", sub: "Tom & David Kelley", badge: "design" },
    { name: "The Midnight Library", sub: "Matt Haig", badge: "fiction" },
    { name: "Atomic Habits", sub: "James Clear", badge: "self" },
  ],
  bucketlist: [
    { name: "See the Northern Lights", done: false },
    { name: "Live abroad for a month", done: true },
    { name: "Road trip the Amalfi Coast", done: false },
    { name: "Learn to surf", done: false },
    { name: "Visit every continent", done: false },
    { name: "Eat ramen in Tokyo", done: false },
  ],
};

export function AboutDockTabs() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const rootEl = root;

    const toolsBody = rootEl.querySelector<HTMLElement>("#dock-tabs-tools-body");
    const booksBody = rootEl.querySelector<HTMLElement>("#dock-tabs-books-body");
    const bucketBody = rootEl.querySelector<HTMLElement>("#dock-tabs-bucket-body");
    const panelWrap = rootEl.querySelector<HTMLElement>(".dock-tabs-panel-wrap");
    const dock = rootEl.querySelector<HTMLElement>("#dock-tabs-dock");

    if (!toolsBody || !booksBody || !bucketBody || !panelWrap || !dock) return;
    const toolsBodyEl = toolsBody;
    const booksBodyEl = booksBody;
    const bucketBodyEl = bucketBody;
    const panelWrapEl = panelWrap;
    const dockEl = dock;

    function renderTools() {
      toolsBodyEl.innerHTML = "";
      DATA.tools.forEach((t, i) => {
        const row = document.createElement("div");
        row.className = "dock-tabs-item-row";
        row.style.animationDelay = `${i * 40}ms`;
        row.innerHTML = `
          <div class="dock-tabs-item-text">
            <div class="dock-tabs-item-name">${t.name}</div>
            <div class="dock-tabs-item-sub">${t.sub ?? ""}</div>
          </div>
          <div class="dock-tabs-item-badge">${t.badge ?? ""}</div>`;
        toolsBodyEl.appendChild(row);
      });
    }

    function renderBooks() {
      booksBodyEl.innerHTML = "";
      DATA.books.forEach((b, i) => {
        const row = document.createElement("div");
        row.className = "dock-tabs-item-row";
        row.style.animationDelay = `${i * 40}ms`;
        row.innerHTML = `
          <div class="dock-tabs-item-text">
            <div class="dock-tabs-item-name">${b.name}</div>
            <div class="dock-tabs-item-sub">${b.sub ?? ""}</div>
          </div>
          <div class="dock-tabs-item-badge">${b.badge ?? ""}</div>`;
        booksBodyEl.appendChild(row);
      });
    }

    function renderBucket() {
      bucketBodyEl.innerHTML = "";
      DATA.bucketlist.forEach((b, i) => {
        const row = document.createElement("div");
        row.className = "dock-tabs-item-row";
        row.style.animationDelay = `${i * 40}ms`;

        const text = document.createElement("div");
        text.className = "dock-tabs-item-text";

        const name = document.createElement("div");
        name.className = `dock-tabs-item-name${b.done ? " dock-tabs-done" : ""}`;
        name.textContent = b.name;
        text.appendChild(name);

        const check = document.createElement("div");
        check.className = `dock-tabs-bucket-check${b.done ? " dock-tabs-done" : ""}`;
        check.addEventListener("click", () => {
          b.done = !b.done;
          check.classList.toggle("dock-tabs-done", !!b.done);
          name.classList.toggle("dock-tabs-done", !!b.done);
        });

        row.appendChild(text);
        row.appendChild(check);
        bucketBodyEl.appendChild(row);
      });
    }

    renderTools();
    renderBooks();
    renderBucket();

    const items = Array.from(dockEl.querySelectorAll<HTMLElement>(".dock-tabs-dock-item"));
    const NORMAL = 58;
    const MAX = 86;
    const SPREAD = 120;

    function applyMagnify(mouseX: number) {
      items.forEach((item) => {
        const tile = item.querySelector<HTMLElement>(".dock-tabs-dock-tile");
        if (!tile) return;
        const rect = tile.getBoundingClientRect();
        const center = rect.left + rect.width / 2;
        const dist = Math.abs(mouseX - center);
        let scale = 1;
        if (dist < SPREAD) {
          scale = 1 + ((MAX - NORMAL) / NORMAL) * Math.cos((dist / SPREAD) * (Math.PI / 2));
        }
        item.style.transform = `scale(${scale})`;
      });
    }

    function resetMagnify() {
      items.forEach((item) => {
        item.style.transform = "scale(1)";
      });
    }

    let current: DockTabKey | null = null;
    let closeTimer: number | null = null;

    function clearCloseTimer() {
      if (closeTimer !== null) {
        window.clearTimeout(closeTimer);
        closeTimer = null;
      }
    }

    function closeAll() {
      current = null;
      items.forEach((i) => i.classList.remove("dock-tabs-active"));
      rootEl.querySelectorAll<HTMLElement>(".dock-tabs-panel").forEach((p) => p.classList.remove("dock-tabs-active"));
    }

    function openTab(item: HTMLElement) {
      const tab = item.dataset.tab as DockTabKey | undefined;
      if (!tab || tab === current) return;
      current = tab;

      items.forEach((i) => i.classList.remove("dock-tabs-active"));
      item.classList.add("dock-tabs-active");

      rootEl.querySelectorAll<HTMLElement>(".dock-tabs-panel").forEach((p) => p.classList.remove("dock-tabs-active"));
      const next = rootEl.querySelector<HTMLElement>(`#dock-tabs-panel-${tab}`);
      if (!next) return;
      next.classList.add("dock-tabs-active");

      next.querySelectorAll<HTMLElement>(".dock-tabs-item-row").forEach((r, i) => {
        r.style.animation = "none";
        // Force reflow to restart animation.
        void r.offsetWidth;
        r.style.animation = "";
        r.style.animationDelay = `${i * 40}ms`;
      });
    }

    const onDockMouseMove = (e: MouseEvent) => applyMagnify(e.clientX);
    const onDockMouseLeave = () => {
      resetMagnify();
      closeTimer = window.setTimeout(closeAll, 200);
    };
    const onDockMouseEnter = () => clearCloseTimer();
    const onPanelEnter = () => clearCloseTimer();
    const onPanelLeave = () => {
      closeTimer = window.setTimeout(closeAll, 200);
    };

    dockEl.addEventListener("mousemove", onDockMouseMove);
    dockEl.addEventListener("mouseleave", onDockMouseLeave);
    dockEl.addEventListener("mouseenter", onDockMouseEnter);
    panelWrapEl.addEventListener("mouseenter", onPanelEnter);
    panelWrapEl.addEventListener("mouseleave", onPanelLeave);

    const hoverHandlers: Array<{ el: HTMLElement; fn: () => void }> = [];
    const clickHandlers: Array<{ el: HTMLElement; fn: () => void }> = [];

    items.forEach((item) => {
      const onEnter = () => {
        clearCloseTimer();
        openTab(item);
      };
      const onClick = () => {
        item.classList.remove("dock-tabs-bouncing");
        void item.offsetWidth;
        item.classList.add("dock-tabs-bouncing");
      };
      item.addEventListener("mouseenter", onEnter);
      item.addEventListener("click", onClick);
      hoverHandlers.push({ el: item, fn: onEnter });
      clickHandlers.push({ el: item, fn: onClick });
    });

    return () => {
      clearCloseTimer();
      dockEl.removeEventListener("mousemove", onDockMouseMove);
      dockEl.removeEventListener("mouseleave", onDockMouseLeave);
      dockEl.removeEventListener("mouseenter", onDockMouseEnter);
      panelWrapEl.removeEventListener("mouseenter", onPanelEnter);
      panelWrapEl.removeEventListener("mouseleave", onPanelLeave);
      hoverHandlers.forEach(({ el, fn }) => el.removeEventListener("mouseenter", fn));
      clickHandlers.forEach(({ el, fn }) => el.removeEventListener("click", fn));
    };
  }, []);

  return (
    <div ref={rootRef} className="dock-tabs-root shrink-0">
      <div className="dock-tabs-panel-wrap">
        <div className="dock-tabs-panel" id="dock-tabs-panel-tools">
          <div className="dock-tabs-panel-inner">
            <div className="dock-tabs-panel-head">
              <div className="dock-tabs-panel-eyebrow">In my toolkit</div>
              <div className="dock-tabs-panel-title">
                Tools I <em>live in</em>
              </div>
            </div>
            <div className="dock-tabs-panel-body" id="dock-tabs-tools-body" />
          </div>
        </div>

        <div className="dock-tabs-panel" id="dock-tabs-panel-books">
          <div className="dock-tabs-panel-inner">
            <div className="dock-tabs-panel-head">
              <div className="dock-tabs-panel-eyebrow">Reading list</div>
              <div className="dock-tabs-panel-title">
                Books worth <em>your time</em>
              </div>
            </div>
            <div className="dock-tabs-panel-body" id="dock-tabs-books-body" />
          </div>
        </div>

        <div className="dock-tabs-panel" id="dock-tabs-panel-bucketlist">
          <div className="dock-tabs-panel-inner">
            <div className="dock-tabs-panel-head">
              <div className="dock-tabs-panel-eyebrow">Life goals</div>
              <div className="dock-tabs-panel-title">
                Things I want <em>to do</em>
              </div>
            </div>
            <div className="dock-tabs-panel-body" id="dock-tabs-bucket-body" />
          </div>
        </div>
      </div>

      <div className="dock-tabs-dock-outer">
        <div className="dock-tabs-dock" id="dock-tabs-dock">
          <div className="dock-tabs-dock-item" data-tab="tools">
            <div className="dock-tabs-dock-tip">Tools</div>
            <div className="dock-tabs-dock-tile">Tools</div>
            <div className="dock-tabs-dock-dot" />
          </div>

          <div className="dock-tabs-dock-item" data-tab="books">
            <div className="dock-tabs-dock-tip">Books</div>
            <div className="dock-tabs-dock-tile">Books</div>
            <div className="dock-tabs-dock-dot" />
          </div>

          <div className="dock-tabs-dock-item" data-tab="bucketlist">
            <div className="dock-tabs-dock-tip">Travel</div>
            <div className="dock-tabs-dock-tile">Travel</div>
            <div className="dock-tabs-dock-dot" />
          </div>
        </div>
      </div>
    </div>
  );
}

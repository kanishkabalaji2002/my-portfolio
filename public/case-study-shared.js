/*
 * Shared by every case study page.
 * 1) Phone nav: gives the page the same top bar as the Scout case study (see case-study-nav.css).
 * 2) "Get in touch": makes mailto links open reliably from inside the embedded page.
 */
(function () {
  "use strict";

  /* ---------- 1) Phone nav ---------- */
  function initNav() {
    var nav = document.querySelector(
      "nav.sidebar, aside.sidebar, #sidebar, nav#nav",
    );
    // Scout ships its own toggle, so there is nothing to add there.
    if (!nav || nav.querySelector(".sidebar-toggle")) return;

    var back = nav.querySelector(".sidebar-back, .nav-back");
    var list = nav.querySelector(".sidebar-nav-links, .nav-links");
    if (!back || !list) return;

    nav.classList.add("cs-nav");
    back.classList.add("cs-back");
    list.classList.add("cs-links");
    if (!list.id) list.id = "cs-links";

    // Extra links beside Back (e.g. "View live demo") get a copy in the phone list.
    Array.prototype.slice.call(nav.children).forEach(function (el) {
      if (el === back || el === list || el.tagName !== "A") return;
      var copy = el.cloneNode(true);
      copy.classList.add("cs-extra");
      list.appendChild(copy);
    });

    var toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "cs-toggle";
    toggle.setAttribute("aria-controls", list.id);
    toggle.setAttribute("aria-expanded", "false");
    toggle.innerHTML =
      '<span class="cs-toggle-icon" aria-hidden="true"><span></span></span><span class="cs-toggle-label"></span>';
    back.insertAdjacentElement("afterend", toggle);
    var label = toggle.querySelector(".cs-toggle-label");

    var anchors = Array.prototype.slice.call(
      list.querySelectorAll('a[href^="#"]'),
    );
    var entries = anchors
      .map(function (a) {
        var id = a.getAttribute("href").slice(1);
        return { link: a, section: id ? document.getElementById(id) : null };
      })
      .filter(function (e) {
        return e.section;
      });

    function isPhone() {
      return window.matchMedia("(max-width:960px)").matches;
    }

    function updateLabel() {
      if (!entries.length) {
        label.textContent = "Menu";
        return;
      }
      var y = window.scrollY + 72 + 2;
      var current = entries[0];
      entries.forEach(function (e) {
        if (e.section.getBoundingClientRect().top + window.scrollY <= y)
          current = e;
      });
      label.textContent = current.link.textContent.trim();
    }

    function setOpen(open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    }

    toggle.addEventListener("click", function (e) {
      e.stopPropagation();
      setOpen(!nav.classList.contains("is-open"));
    });

    list.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("a") && isPhone())
        setOpen(false);
    });

    document.addEventListener("click", function (e) {
      if (nav.classList.contains("is-open") && !nav.contains(e.target))
        setOpen(false);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });

    window.addEventListener("scroll", updateLabel, { passive: true });
    window.addEventListener("resize", function () {
      if (!isPhone()) setOpen(false);
      updateLabel();
    });
    updateLabel();
  }

  /* ---------- 2) Get in touch ---------- */
  var toastTimer = 0;

  function showToast(message) {
    var toast = document.getElementById("cs-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "cs-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      toast.style.cssText =
        "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483000;" +
        "max-width:calc(100vw - 32px);padding:10px 16px;border-radius:999px;background:#111110;color:#fff;" +
        'font:500 14px/1.3 "General Sans",system-ui,sans-serif;text-align:center;box-shadow:0 6px 24px rgba(0,0,0,.18);' +
        "opacity:0;transition:opacity .2s;pointer-events:none";
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    // Force a reflow so the fade-in runs every time.
    void toast.offsetWidth;
    toast.style.opacity = "1";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.style.opacity = "0";
    }, 3200);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(
        function () {
          return true;
        },
        function () {
          return legacyCopy(text);
        },
      );
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText =
        "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (err) {
      return false;
    }
  }

  function initContact() {
    var links = document.querySelectorAll('a[href^="mailto:"]');
    Array.prototype.forEach.call(links, function (a) {
      // A mailto link inside an iframe is unreliable: some browsers block it or do nothing.
      // Targeting the top window hands it to the mail app like a normal link.
      a.setAttribute("target", "_top");
      a.setAttribute("rel", "noopener");
      a.addEventListener("click", function () {
        var address = decodeURIComponent(
          a
            .getAttribute("href")
            .replace(/^mailto:/i, "")
            .split("?")[0],
        );
        // Some people have no mail app set up, so the address is also copied as a backup.
        copyText(address).then(function (copied) {
          showToast(copied ? address + " copied" : "Email me at " + address);
        });
      });
    });
  }

  function init() {
    initNav();
    initContact();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

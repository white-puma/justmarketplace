/*
 * Content script. Facebook is a single-page app, so after the first load
 * most navigation never hits the network as a page request. This script:
 *   1. stops clicks on links to blocked pages,
 *   2. watches the URL and sends blocked pages back to Marketplace,
 *   3. hides navigation for blocked parts of Facebook (feed tabs, search, notifications).
 */
(function () {
  "use strict";

  let settings = { ...JM.DEFAULT_SETTINGS };
  let lastHref = "";
  let loaded = false; // settings read from storage yet?
  const root = document.documentElement;

  function applyRootClasses() {
    root.classList.toggle("jm-active", settings.enabled);
    root.classList.toggle("jm-no-messenger", settings.enabled && !settings.allowMessenger);
  }

  function checkLocation() {
    if (!loaded) return;
    if (location.href === lastHref) return;
    lastHref = location.href;
    const target = JM.redirectFor(location.href, settings);
    if (target) {
      root.classList.add("jm-blocked");          // hide the page while we leave it
      location.replace(target);
    } else {
      root.classList.remove("jm-blocked");
    }
  }

  // --- 1. Block clicks on links to blocked pages -------------------------
  function linkFromEvent(event) {
    const path = event.composedPath ? event.composedPath() : [];
    for (const el of path) {
      if (el && el.tagName === "A" && el.href) return el;
    }
    return null;
  }

  function onClick(event) {
    if (!loaded || !settings.enabled) return;
    const link = linkFromEvent(event);
    if (!link) return;
    if (JM.redirectFor(link.href, settings)) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }
  ["click", "auxclick"].forEach((type) => window.addEventListener(type, onClick, true));

  // --- 3. Hide navigation to blocked areas --------------------------------
  const NAV_SCOPES = '[role="banner"], [role="navigation"]';
  const HIDDEN_ATTR = "data-jm-hidden";

  function hideBlockedNav() {
    // Undo earlier hiding (settings may have changed), then re-apply.
    document.querySelectorAll("[" + HIDDEN_ATTR + "]").forEach((el) => el.removeAttribute(HIDDEN_ATTR));
    if (!loaded || !settings.enabled) return;

    document.querySelectorAll(NAV_SCOPES).forEach((scope) => {
      scope.querySelectorAll("a[href]").forEach((a) => {
        if (JM.redirectFor(a.href, settings)) {
          const item = a.closest("li") || a;
          if (scope.contains(item)) item.setAttribute(HIDDEN_ATTR, "");
        }
      });
    });

    // The top-bar "Search Facebook" box searches all of Facebook;
    // Marketplace has its own search box in the sidebar.
    document.querySelectorAll('[role="banner"] input[type="search"]').forEach((input) => {
      (input.closest("label") || input).setAttribute(HIDDEN_ATTR, "");
    });
  }

  let scheduled = false;
  function scheduleCleanup() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      checkLocation();
      hideBlockedNav();
    });
  }

  function start() {
    applyRootClasses();
    lastHref = "";
    checkLocation();
    if (document.body) scheduleCleanup();
  }

  // --- 2. Watch the URL ---------------------------------------------------
  window.addEventListener("popstate", checkLocation, true);
  window.addEventListener("hashchange", checkLocation, true);
  setInterval(checkLocation, 400); // catches history.pushState from the page

  const observer = new MutationObserver(scheduleCleanup);
  function observe() {
    observer.observe(document.documentElement, { childList: true, subtree: true });
    scheduleCleanup();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", observe, { once: true });
  } else {
    observe();
  }

  // --- Settings -----------------------------------------------------------
  // Full page loads are already filtered by the background rules, so it is
  // safe to wait for the stored settings before acting.
  chrome.storage.sync.get(JM.DEFAULT_SETTINGS, (stored) => {
    settings = { ...JM.DEFAULT_SETTINGS, ...stored };
    loaded = true;
    start();
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "sync") return;
    for (const key of Object.keys(changes)) settings[key] = changes[key].newValue;
    start();
  });
})();

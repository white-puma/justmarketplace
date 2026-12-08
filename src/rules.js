/*
 * Shared rules for what is allowed on Facebook / Messenger.
 * Loaded by the service worker (importScripts) and by the content script.
 */
(function (root) {
  const DEFAULT_SETTINGS = {
    enabled: true,         // master switch
    allowMessenger: true   // keep Messenger usable for Marketplace chats
  };

  const MARKETPLACE_URL = "https://www.facebook.com/marketplace/";
  const MARKETPLACE_INBOX_URL = "https://www.facebook.com/marketplace/inbox/";

  // Paths on facebook.com that always stay reachable. Besides Marketplace
  // itself, these keep logging in, account security and "Log in with
  // Facebook" on other sites working.
  const ALWAYS_ALLOWED_PATHS = [
    "marketplace",
    "login", "login.php", "logout.php", "checkpoint", "recover",
    "two_step_verification", "two_factor", "auth", "confirmemail.php",
    "cookie", "privacy", "policies", "help", "settings", "security",
    "dialog", "oauth", "x/oauth", "v*/dialog",
    "share"          // share links server-redirect to the real target, which is checked again
  ];

  // Paths that are allowed only while the Messenger toggle is on.
  const MESSENGER_PATHS = ["messages", "t"];

  // Facebook hosts that are not "the site" and must never be redirected
  // (outbound link shim, static assets, etc.).
  const PASSTHROUGH_HOSTS = ["l.facebook.com", "lm.facebook.com", "static.xx.fbcdn.net"];

  // Paths are plain text, except "*" which stands for one path segment.
  function pathToRegex(path) {
    return path.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]+");
  }

  function pathRegexSource(paths) {
    // Matches e.g. /marketplace, /marketplace/, /marketplace?x, /login.php
    return "^https?://([a-z0-9-]+\\.)*facebook\\.com/(" + paths.map(pathToRegex).join("|") + ")([/?#]|$)";
  }

  function allowedPaths(settings) {
    return settings.allowMessenger
      ? ALWAYS_ALLOWED_PATHS.concat(MESSENGER_PATHS)
      : ALWAYS_ALLOWED_PATHS.slice();
  }

  /**
   * Decide where a URL should go. Returns null if the URL is allowed,
   * or the URL to redirect to.
   */
  function redirectFor(urlString, settings) {
    if (!settings.enabled) return null;
    let url;
    try { url = new URL(urlString); } catch (e) { return null; }
    const host = url.hostname.toLowerCase();

    if (PASSTHROUGH_HOSTS.includes(host)) return null;

    if (host === "messenger.com" || host.endsWith(".messenger.com")) {
      return settings.allowMessenger ? null : MARKETPLACE_INBOX_URL;
    }

    if (host === "facebook.com" || host.endsWith(".facebook.com")) {
      const re = new RegExp(pathRegexSource(allowedPaths(settings)), "i");
      if (re.test(url.origin + url.pathname)) return null;
      // A Messenger URL with Messenger turned off goes to the Marketplace inbox.
      if (/^\/(messages|t)([/?#]|$)/i.test(url.pathname)) return MARKETPLACE_INBOX_URL;
      return MARKETPLACE_URL;
    }
    return null;
  }

  root.JM = {
    DEFAULT_SETTINGS,
    MARKETPLACE_URL,
    MARKETPLACE_INBOX_URL,
    PASSTHROUGH_HOSTS,
    pathRegexSource,
    allowedPaths,
    redirectFor
  };
})(typeof self !== "undefined" ? self : this);

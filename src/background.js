/*
 * Service worker: keeps declarativeNetRequest rules in sync with the
 * settings, so full page loads of blocked Facebook pages are redirected
 * before anything renders.
 */
importScripts("rules.js");

// Rule ids. Allow rules get one id per allowed path, starting at ALLOW_BASE.
const RULE_REDIRECT_FB = 1;
const RULE_REDIRECT_MESSENGER = 2;
const RULE_REDIRECT_FB_MESSAGES = 3;
const ALLOW_BASE = 100;

async function getSettings() {
  const stored = await chrome.storage.sync.get(JM.DEFAULT_SETTINGS);
  return { ...JM.DEFAULT_SETTINGS, ...stored };
}

function buildRules(settings) {
  if (!settings.enabled) return [];

  // Highest priority: allowed Facebook pages load normally. One urlFilter
  // rule per path ("||" = facebook.com or any subdomain, "^" = end of the
  // path segment); a single big regex would exceed Chrome's regex size limit.
  const rules = JM.allowedPaths(settings).map((path, i) => ({
    id: ALLOW_BASE + i,
    priority: 3,
    action: { type: "allow" },
    condition: {
      urlFilter: "||facebook.com/" + path + "^",
      resourceTypes: ["main_frame"]
    }
  }));

  rules.push(
    // Messenger pages on facebook.com (when Messenger is off) go to the Marketplace inbox.
    {
      id: RULE_REDIRECT_FB_MESSAGES,
      priority: 2,
      action: { type: "redirect", redirect: { url: JM.MARKETPLACE_INBOX_URL } },
      condition: {
        regexFilter: "^https?://[^/]+/(messages|t)([/?#]|$)",
        isUrlFilterCaseSensitive: true,
        requestDomains: ["facebook.com"],
        resourceTypes: ["main_frame"]
      }
    },
    // Everything else on facebook.com goes to Marketplace.
    {
      id: RULE_REDIRECT_FB,
      priority: 1,
      action: { type: "redirect", redirect: { url: JM.MARKETPLACE_URL } },
      condition: {
        requestDomains: ["facebook.com"],
        excludedRequestDomains: JM.PASSTHROUGH_HOSTS,
        resourceTypes: ["main_frame"]
      }
    }
  );

  if (!settings.allowMessenger) {
    rules.push({
      id: RULE_REDIRECT_MESSENGER,
      priority: 1,
      action: { type: "redirect", redirect: { url: JM.MARKETPLACE_INBOX_URL } },
      condition: {
        requestDomains: ["messenger.com"],
        resourceTypes: ["main_frame"]
      }
    });
  }
  return rules;
}

async function syncRules() {
  const settings = await getSettings();
  try {
    const existing = await chrome.declarativeNetRequest.getDynamicRules();
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: existing.map((rule) => rule.id),
      addRules: buildRules(settings)
    });
  } catch (err) {
    console.error("Just Marketplace: could not update blocking rules", err);
  }
}

chrome.runtime.onInstalled.addListener(async () => {
  // Fill in any missing settings with defaults.
  const stored = await chrome.storage.sync.get(null);
  await chrome.storage.sync.set({ ...JM.DEFAULT_SETTINGS, ...stored });
  await syncRules();
});

chrome.runtime.onStartup.addListener(syncRules);

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && ("enabled" in changes || "allowMessenger" in changes)) {
    syncRules();
  }
});

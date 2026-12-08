const enabledBox = document.getElementById("enabled");
const messengerBox = document.getElementById("allowMessenger");
const messengerRow = document.getElementById("messengerRow");
const statusPill = document.getElementById("status");

function render(settings) {
  enabledBox.checked = settings.enabled;
  messengerBox.checked = settings.allowMessenger;
  messengerRow.classList.toggle("disabled", !settings.enabled);
  statusPill.textContent = settings.enabled ? "Active" : "Paused";
  statusPill.classList.toggle("paused", !settings.enabled);
}

function current() {
  return { enabled: enabledBox.checked, allowMessenger: messengerBox.checked };
}

document.getElementById("version").textContent = "v" + chrome.runtime.getManifest().version;

chrome.storage.sync.get(JM.DEFAULT_SETTINGS, (stored) => {
  render({ ...JM.DEFAULT_SETTINGS, ...stored });
});

enabledBox.addEventListener("change", () => {
  chrome.storage.sync.set({ enabled: enabledBox.checked });
  render(current());
});

messengerBox.addEventListener("change", () => {
  chrome.storage.sync.set({ allowMessenger: messengerBox.checked });
});

document.getElementById("open").addEventListener("click", () => {
  chrome.tabs.create({ url: JM.MARKETPLACE_URL });
  window.close();
});

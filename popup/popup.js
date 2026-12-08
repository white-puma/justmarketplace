const enabledBox = document.getElementById("enabled");
const messengerBox = document.getElementById("allowMessenger");
const messengerRow = document.getElementById("messengerRow");

function render(settings) {
  enabledBox.checked = settings.enabled;
  messengerBox.checked = settings.allowMessenger;
  messengerRow.classList.toggle("disabled", !settings.enabled);
}

chrome.storage.sync.get(JM.DEFAULT_SETTINGS, (stored) => {
  render({ ...JM.DEFAULT_SETTINGS, ...stored });
});

enabledBox.addEventListener("change", () => {
  chrome.storage.sync.set({ enabled: enabledBox.checked });
  messengerRow.classList.toggle("disabled", !enabledBox.checked);
});

messengerBox.addEventListener("change", () => {
  chrome.storage.sync.set({ allowMessenger: messengerBox.checked });
});

document.getElementById("open").addEventListener("click", () => {
  chrome.tabs.create({ url: JM.MARKETPLACE_URL });
  window.close();
});

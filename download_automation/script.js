const downloadBtn = document.getElementById("downloadBtn");
const refValueNode = document.getElementById("refValue");
const refHelpNode = document.getElementById("refHelp");
const toast = document.getElementById("toast");

const urlParts = [
  "https://github.com/",
  "sbisobahan-ship-it/",
  "download_automation/",
  "releases/download/1.0/",
  "app-release.apk"
];

let toastTimer;
let currentRef = "";
let hiddenFrame;
let isStartingDownload = false;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2400);
}

function readRef() {
  const params = new URLSearchParams(window.location.search);
  const queryRef = (params.get("ref") || "").trim();

  if (queryRef) {
    return `ref=${queryRef}`;
  }

  const hashValue = window.location.hash.replace(/^#/, "").trim();
  const cleanHashValue = hashValue.startsWith("?") ? hashValue.slice(1).trim() : hashValue;
  const hashParams = new URLSearchParams(cleanHashValue);
  const hashRef = (hashParams.get("ref") || "").trim();
  if (hashRef) {
    return `ref=${hashRef}`;
  }

  if (cleanHashValue.toLowerCase().startsWith("ref=")) {
    return cleanHashValue.trim();
  }

  const pathSegments = window.location.pathname.split("/").filter(Boolean);
  const lastSegment = decodeURIComponent(pathSegments[pathSegments.length - 1] || "").trim();
  if (lastSegment.toLowerCase().startsWith("ref=")) {
    return lastSegment;
  }

  return "";
}

function updateRefUI(ref) {
  if (ref) {
    refValueNode.textContent = ref;
    refHelpNode.textContent = "This ref value will be copied automatically before the APK download starts.";
    return;
  }

  refValueNode.textContent = "No ref found";
  refHelpNode.textContent = "Use ?ref=abck123 or #ref=abck123 at the end of the URL to auto-detect the value.";
}

async function copyRef(ref) {
  if (!ref) {
    return false;
  }

  try {
    await navigator.clipboard.writeText(ref);
    return true;
  } catch (error) {
    return false;
  }
}

function buildDownloadUrl() {
  const url = new URL(urlParts.join(""));
  url.searchParams.set("t", Date.now().toString());
  return url.toString();
}

function ensureHiddenFrame() {
  if (!hiddenFrame) {
    hiddenFrame = document.createElement("iframe");
    hiddenFrame.style.display = "none";
    hiddenFrame.setAttribute("aria-hidden", "true");
    document.body.appendChild(hiddenFrame);
  }

  return hiddenFrame;
}

function startDownload() {
  const frame = ensureHiddenFrame();
  frame.src = buildDownloadUrl();
}

downloadBtn.addEventListener("click", () => {
  if (isStartingDownload) {
    return;
  }

  isStartingDownload = true;
  downloadBtn.classList.add("is-busy");
  downloadBtn.disabled = true;
  downloadBtn.textContent = "Downloading...";

  try {
    startDownload();
    copyRef(currentRef);
    showToast("Download started.");
  } catch (error) {
    showToast("Download could not start.");
  } finally {
    window.setTimeout(() => {
      isStartingDownload = false;
      downloadBtn.classList.remove("is-busy");
      downloadBtn.disabled = false;
      downloadBtn.textContent = "Download";
    }, 1400);
  }
});

currentRef = readRef();
updateRefUI(currentRef);

import "./style.css";
import { checkBrowserSupport } from "./runtime";
import { getLocalProfile, saveLocalProfile } from "./profile";
import { downloadVersionMetadata, getCachedMetadata } from "./downloader";

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) {
  throw new Error('Missing #app mount element. Check index.html.');
}
const support = checkBrowserSupport();

app.innerHTML = `
  <main class="shell">
    <header class="topbar">
      <div class="brand"><span class="cube">▦</span><div><strong>MINECRAFT</strong><small>BROWSER EDITION <i>v0.1.0</i></small></div></div>
      <span class="status"><span class="dot"></span> EXPERIMENTAL BUILD</span>
    </header>
    <section class="hero">
      <div class="eyebrow">JAVA EDITION · BROWSER RUNTIME</div>
      <h1>Your world.<br><em>Your browser.</em></h1>
      <p class="intro">An experimental attempt to run the original Java client locally in your browser. No cloud gameplay and no remote game server.</p>
      <div class="notice warning"><b>Proof of concept</b><span>This build prepares the browser launcher and checks official version metadata. It does not yet boot the Minecraft client. LWJGL/WebGL compatibility still needs a dedicated integration and test.</span></div>
      <div class="actions">
        <button id="prepare" class="primary">Prepare Minecraft 26.2 <span>→</span></button>
        <button id="runtime" class="secondary">Check browser</button>
      </div>
      <div id="progress" class="progress hidden"><div class="progress-track"><div id="bar"></div></div><span id="progressText">Waiting…</span></div>
    </section>
    <section class="panel-grid">
      <article class="panel">
        <div class="panel-title"><span>01 / LOCAL PROFILE</span><span class="tag">OFFLINE</span></div>
        <label for="username">Player name</label>
        <div class="input-row"><input id="username" maxlength="16" autocomplete="off" placeholder="Steve" /><button id="saveProfile">Save</button></div>
        <p class="muted">A local single-player profile only. This is not a Microsoft-authenticated identity and cannot authenticate to online-mode servers.</p>
      </article>
      <article class="panel">
        <div class="panel-title"><span>02 / RUNTIME STATUS</span><span class="tag amber">NOT CONNECTED</span></div>
        <div id="runtimeStatus" class="runtime-status"></div>
        <p class="muted">CheerpJ is loaded from its official CDN only after you explicitly start a runtime test. No runtime files are bundled in this repository.</p>
      </article>
    </section>
    <section class="panel metadata-panel">
      <div class="panel-title"><span>03 / OFFICIAL VERSION METADATA</span><span id="metadataTag" class="tag">NOT CHECKED</span></div>
      <p id="metadataInfo" class="muted">The launcher can request Mojang's public version manifest. Game binaries and assets are not redistributed by this project.</p>
    </section>
    <footer><span>Independent community project · Not affiliated with Mojang or Microsoft</span><span>Built for local browser execution</span></footer>
  </main>`;

const username = document.querySelector<HTMLInputElement>("#username")!;
username.value = getLocalProfile();
document.querySelector<HTMLButtonElement>("#saveProfile")!.addEventListener("click", () => {
  const name = username.value.trim();
  if (!/^[A-Za-z0-9_]{3,16}$/.test(name)) {
    setStatus("Player name must be 3–16 characters: letters, numbers or underscore.", true);
    return;
  }
  saveLocalProfile(name);
  setStatus(`Saved local profile: ${name}`);
});

document.querySelector<HTMLButtonElement>("#runtime")!.addEventListener("click", async () => {
  const statusEl = document.querySelector<HTMLDivElement>("#runtimeStatus")!;
  statusEl.textContent = "Checking browser APIs…";
  statusEl.innerHTML = support.map(s => `<div class="check"><span class="${s.ok ? "ok" : "bad"}">${s.ok ? "✓" : "!"}</span>${escapeHtml(s.label)}</div>`).join("");
  setStatus(support.every(s => s.ok) ? "Basic browser APIs are available. This does not prove Minecraft/LWJGL compatibility." : "Some browser capabilities are missing.");
});

document.querySelector<HTMLButtonElement>("#prepare")!.addEventListener("click", async () => {
  const button = document.querySelector<HTMLButtonElement>("#prepare")!;
  const progress = document.querySelector<HTMLDivElement>("#progress")!;
  const bar = document.querySelector<HTMLDivElement>("#bar")!;
  const text = document.querySelector<HTMLSpanElement>("#progressText")!;
  const tag = document.querySelector<HTMLSpanElement>("#metadataTag")!;
  const info = document.querySelector<HTMLParagraphElement>("#metadataInfo")!;
  button.disabled = true;
  progress.classList.remove("hidden");
  text.textContent = "Fetching official version manifest…";
  bar.style.width = "15%";
  try {
    const metadata = await downloadVersionMetadata();
    bar.style.width = "100%";
    tag.textContent = "METADATA READY";
    tag.className = "tag";
    info.textContent = `Manifest fetched successfully. Latest release reported by Mojang: ${metadata.latest.release}. Target requested by this project: 26.2.`;
    text.textContent = "Metadata ready. No game files have been downloaded.";
    setStatus("Official manifest fetched and cached. Client launch is not implemented in v0.1.");
  } catch (error) {
    tag.textContent = "FETCH FAILED";
    tag.className = "tag amber";
    text.textContent = error instanceof Error ? error.message : "Unknown error";
    setStatus("Could not fetch official metadata. Check your connection and browser console.", true);
  } finally {
    button.disabled = false;
  }
});

function setStatus(message: string, error = false) {
  const el = document.querySelector<HTMLDivElement>("#runtimeStatus")!;
  el.textContent = message;
  el.style.color = error ? "#ff9b9b" : "#b9c9d8";
}
function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}

export type Capability = { label: string; ok: boolean };

export function checkBrowserSupport(): Capability[] {
  return [
    { label: "WebAssembly", ok: typeof WebAssembly !== "undefined" },
    { label: "WebGL 2", ok: hasWebGL2() },
    { label: "IndexedDB", ok: "indexedDB" in window },
    { label: "Web Workers", ok: "Worker" in window },
    { label: "Web Audio", ok: "AudioContext" in window || "webkitAudioContext" in window }
  ];
}

function hasWebGL2(): boolean {
  const canvas = document.createElement("canvas");
  return !!canvas.getContext("webgl2");
}

/**
 * CheerpJ loader is intentionally not started automatically.
 * Minecraft's LWJGL native integration is not yet implemented in v0.1.
 * Starting a JVM alone does not make the Minecraft client browser-compatible.
 */
export async function loadCheerpJ(): Promise<void> {
  if (document.querySelector('script[data-cheerpj="true"]')) return;
  await new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cjrtnc.leaningtech.com/5.1/loader.js";
    script.dataset.cheerpj = "true";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Could not load CheerpJ 5.1 from the official CDN."));
    document.head.appendChild(script);
  });
}

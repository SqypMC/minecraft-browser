const MANIFEST_URL = "https://piston-meta.mojang.com/mc/game/version_manifest_v2.json";
const CACHE_NAME = "minecraft-browser-metadata-v1";

export type VersionManifest = {
  latest: { release: string; snapshot: string };
  versions: Array<{ id: string; type: string; url: string; time: string; releaseTime: string }>;
};

/**
 * Fetches only Mojang's public version metadata.
 * v0.1 deliberately does not download the Minecraft client, libraries or assets:
 * those require a verified per-version download plan, checksum validation,
 * storage quota handling and compatibility work for CheerpJ/LWJGL.
 */
export async function downloadVersionMetadata(): Promise<VersionManifest> {
  const cache = "caches" in window ? await caches.open(CACHE_NAME) : null;
  let response = cache ? await cache.match(MANIFEST_URL) : undefined;
  if (!response) {
    response = await fetch(MANIFEST_URL, { mode: "cors", cache: "no-cache" });
    if (!response.ok) throw new Error(`Manifest request failed: HTTP ${response.status}`);
    if (cache) await cache.put(MANIFEST_URL, response.clone());
  }
  return await response.json() as VersionManifest;
}

export async function getCachedMetadata(): Promise<VersionManifest | null> {
  if (!("caches" in window)) return null;
  const cache = await caches.open(CACHE_NAME);
  const response = await cache.match(MANIFEST_URL);
  return response ? await response.json() as VersionManifest : null;
}
const KEY = "minecraft-browser:offline-profile";
const DEFAULT_NAME = "Steve";

export function getLocalProfile(): string {
  try { return localStorage.getItem(KEY) ?? DEFAULT_NAME; }
  catch { return DEFAULT_NAME; }
}
export function saveLocalProfile(name: string): void {
  localStorage.setItem(KEY, name);
}
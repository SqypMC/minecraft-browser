# Minecraft Browser Edition — v0.1.0

An experimental browser launcher / runtime proof of concept for investigating whether the original Minecraft Java client can run locally in a browser using CheerpJ.

**Important:** v0.1 is a launcher scaffold, not a working Minecraft port. It does not yet launch Minecraft, download the client JAR, provide Microsoft authentication, or support multiplayer. The first milestone is validating the runtime and LWJGL integration.

## What is included

- Vite + TypeScript static application
- GitHub Pages deployment workflow
- Basic browser capability checks (WebAssembly, WebGL 2, IndexedDB, Workers, Web Audio)
- Local offline profile name stored in localStorage
- Fetch/cache of Mojang's public version manifest only
- Lazy CheerpJ 5.1 loader helper (not auto-started)
- Clear runtime limitation notices

## Requirements

- Node.js 22+
- npm
- A modern browser with WebAssembly and WebGL 2

## Run locally

```bash
npm install
npm run dev
```

Open the URL printed by Vite.

Build:

```bash
npm run build
npm run preview
```

## GitHub Pages deployment

1. Create a GitHub repository named `minecraft-browser`.
2. Push this project to the `main` branch.
3. In repository Settings → Pages, select **GitHub Actions** as the build and deployment source.
4. The workflow at `.github/workflows/deploy.yml` builds and deploys the site.
5. The configured Vite base path assumes the repository is named `minecraft-browser`. If you use another repository name, change `base` in `vite.config.ts`.

## CheerpJ

CheerpJ is loaded from its official CDN only when explicitly requested by a future runtime integration:

`https://cjrtnc.leaningtech.com/5.1/loader.js`

The current code contains a loader helper but does not call `cheerpjInit()` or launch a JAR. A JVM running successfully does not imply Minecraft will run: Minecraft's LWJGL, GLFW, OpenGL, OpenAL, input, windowing and filesystem integration must all be validated.

CheerpJ 5.1 advertises Java 25 and support for native components including LWJGL3, GLFW, OpenAL and FreeType. This is promising, but it is not proof that the full Minecraft 26.2 client works unchanged. The next engineering task is a minimal compatibility test, then a Minecraft-specific bridge.

## Minecraft files and accounts

This repository does not include Minecraft binaries, libraries, assets, credentials, or authentication bypasses.

The current "offline profile" is only a local display/profile name for future single-player integration. It is not a Mojang/Microsoft account and must not be used to impersonate an authenticated player or access online-mode servers.

A future downloader must:
- Resolve the selected version from Mojang's official metadata.
- Download only files permitted by the game's terms and the user's entitlement.
- Verify every artifact against its published SHA-1.
- Handle CORS, interrupted downloads, browser storage quotas and cache eviction.
- Never ship game binaries in this repository or proxy them through an unapproved mirror.

Microsoft authentication, if added, must use an appropriate official OAuth flow and must never collect or store the user's Microsoft password.

## Performance target

60 FPS is a target, not a guarantee. CheerpJ/JVM overhead, browser GPU drivers, memory pressure, chunk generation and Minecraft's own workload can prevent it. Benchmark frame time and game tick time on real hardware before advertising performance.

## Next milestones

- [ ] Confirm Java 25 runtime startup through CheerpJ 5.1.
- [ ] Validate LWJGL3 / GLFW / OpenGL-to-WebGL compatibility.
- [ ] Validate keyboard, pointer lock, resize and audio.
- [ ] Load a minimal Java graphics test before attempting Minecraft.
- [ ] Verify Minecraft 26.2 Java version and exact runtime requirements.
- [ ] Implement official metadata resolution and checksum-verified asset downloads.
- [ ] Implement safe local world storage/export.
- [ ] Add official Microsoft authentication only after single-player works.

## Legal / attribution

Minecraft is a trademark of Mojang Studios / Microsoft. This is an independent, unofficial project and is not affiliated with or endorsed by Mojang or Microsoft. Review the Minecraft EULA and usage guidelines before distributing or operating a public launcher.

CheerpJ licensing depends on the use case. Community use is limited to the cases described by Leaning Technologies and requires the applicable attribution. Review the current [CheerpJ licensing terms](https://cheerpj.com/docs/licensing) before public deployment. Do not assume that a public demo or distribution is automatically covered.


## GitHub Pages blank-page fix (v0.1.1)

This build uses relative asset paths (`base: "./"`) so it works whether the repository is
published at the domain root or under `/minecraft-browser/` (or another repository name).

If GitHub Pages still shows a blank page:

1. Open repository **Settings → Pages**.
2. Set **Build and deployment → Source** to **GitHub Actions**.
3. Open the **Actions** tab and confirm the latest `Deploy to GitHub Pages` workflow completed successfully.
4. Open the deployed site and hard-refresh it (Ctrl+F5).
5. If it still fails, open browser DevTools → Console and Network. A 404 for an `assets/*.js`
   file usually means a stale deployment or an incorrect Pages base path.

Do not deploy the repository root as a plain static folder: this is a Vite app and must be built
by the included GitHub Actions workflow (`npm run build`).

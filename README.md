# Atelier — SD Prompt Builder & Image Generator

A modern web app for building Stable Diffusion prompts via tag selection and generating images via remote A1111/Forge/Reforge APIs.

## Features

- Genre-based tag selection with weight controls (21 genres, 4 complete)
- Auto-generated prompt assembly from tags (6 sections)
- Manual prompt editing with dedup/normalize/copy
- txt2img generation with live progress polling
- LoRA management (browse, weight, insert/remove)
- Model switching
- Preset save/load/export/import
- Gacha randomization with lock system
- Danbooru tag autocomplete
- 16 bipolar fine-tune sliders
- **Plugin system** — install custom genre/tag data via ZIP files (drag & drop)
- Dark mode (shadcn/ui)
- Japanese/English i18n

## Setup

```bash
git clone <repo-url>
cd atelier
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## CORS Setup (CRITICAL)

Atelier runs in your browser but connects to your local/remote SD WebUI API. The SD WebUI server MUST enable CORS.

**A1111 / Forge / ReForge:**

Add these flags to your SD WebUI launch command:

```bash
--api --cors-allow-origins=http://localhost:5173 --listen
```

For remote access:

```bash
--api --cors-allow-origins=https://your-domain.com --listen
```

**ComfyUI**: Not supported in v1.

## Connection Guide

1. Ensure your SD WebUI is running with CORS enabled (see above)
2. Open Atelier at http://localhost:5173
3. Enter your SD WebUI URL in the connection panel (default: http://localhost:7860)
4. Click "Test Connection"
5. Green indicator = connected. You can now generate images.

## Troubleshooting

### "CORS blocked" error

SD WebUI is running but CORS is not enabled. Add `--cors-allow-origins=http://localhost:5173` to your launch command.

### "Cannot reach server" error

SD WebUI is not running or the URL is wrong. Check that your SD WebUI is running and the URL/port is correct.

### "Authentication required"

Your SD WebUI has `--api-auth` enabled. Add credentials or start without authentication for local use.

### Images not generating

Check the SD WebUI console for errors. Ensure your model is loaded and has enough VRAM.

## Tech Stack

- Vite + React 19 + TypeScript
- shadcn/ui + Tailwind CSS v4
- Zustand (state) + TanStack Query (API)
- React Hook Form + Zod (forms)
- Vitest + Testing Library + MSW (testing)

## Plugin System

Atelier supports a plugin system that allows you to extend genre and tag data via ZIP files.

### Installing Plugins

1. Open the **Plugin Management** panel in atelier
2. Drag and drop a plugin ZIP file onto the drop zone
3. The plugin is validated and installed automatically
4. Toggle plugins ON/OFF from the installed list

### Official Data Plugin

The official genre/tag data is distributed as a plugin ZIP. Download it from the [`@atelier/data`](https://github.com/your-org/atelier-data) repository.

### Creating Custom Plugins

See [PLUGIN_GUIDE.md](https://github.com/your-org/atelier-data/blob/main/PLUGIN_GUIDE.md) in the `@atelier/data` repository for a guide on creating your own plugins.

### Architecture

For developers interested in the plugin system internals, see [docs/PLUGIN_SYSTEM.md](./docs/PLUGIN_SYSTEM.md).

## Dependencies

- **`@atelier/data`** — Type definitions, Zod schemas, merge functions, category constants, and i18n translations. Provides the pure data format layer consumed by the plugin system.

## License

MIT

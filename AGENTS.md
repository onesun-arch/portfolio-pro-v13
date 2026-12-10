# HAN / Portfolio Studio — Codex handoff (V9)
- Work in this project folder. Preserve earlier versions and existing feature behavior. Never publish, push, share or deploy externally without the owner's explicit approval.
- Owner: 한태양. Keep private drafts free of school/contact/photo. Verify qualifications and Git author with the owner before public release; current Git identity is a temporary local draft.
- Maintain Korean/English switching, dark/light theme, project gallery, 6 linked project details, certificates, industry RSS news, bookmarks, local Ollama translation/summary, four lab tools, study planner, import/export and PWA.
- Design: full-width, soft lavender/mint/peach, expressive editorial typography and original interlocking project gallery; mobile must reflow, not shrink a desktop collage. Keep keyboard/touch navigation.
- Feature detail button opens the actual section inside the dialog, not a duplicate or a scroll-only action. Restore the original section on Back, Close and Escape.
- Free-only: Python standard library loopback server, Google News RSS, optional GNews free key, local Ollama qwen2.5:3b. Never embed secrets. No paid API by default.
- Entry points: index.html (single-page frontend), server.py (API), launch.py (127.0.0.1:8769), START_V9.bat, sw.js, manifest.webmanifest. No framework required.
- Run node tests/smoke.cjs and python tests/test_server.py after changes. For actual Chrome/Chromium testing start the server, install Playwright, run node tests/browser.cjs. Test 1920, 1440, 768, 390, 320 CSS px, no page-level horizontal overflow, 6 modal actions, bilingual, theme, news diagnostics and offline/online PWA. Do not describe mock response as actual RSS or AI verification.
- Check actual Windows BAT, Ollama inference and mobile PWA on the owner's device. V9 uses a different localhost port; migrate stored bookmarks/tasks via V8 export and V9 import.

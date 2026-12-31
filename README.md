# Nova AI — Hinglish character and story app

Nova AI is a mobile-first app prototype for fictional characters and interactive storytelling, with an Indian-inspired story library.

## Features in this prototype
- Hinglish-first mobile interface
- Starter fictional characters and locally generated original character profiles
- Edit character name, personality and introduction
- Local chat history per character (sample replies only)
- Memory Center: add, edit and delete saved memories
- Automatic memory demo for explicit "remember / yaad rakhna" messages
- Story Studio for creating and saving story ideas
- Searchable library of 500 story starters (25 themes × 20 plot paths)
- PWA manifest and offline caching
- Capacitor Android wrapper configuration
- GitHub Actions workflow to build a debug APK and upload it as an Actions artifact

## Build an Android APK
1. Open the repository's **Actions** tab.
2. Select **Build Nova AI Android APK**.
3. Wait for the workflow to finish successfully.
4. Open that workflow run and download the **Nova-AI-debug-APK** artifact.
5. Extract the ZIP and install `app-debug.apk` on an Android test device.

This is a debug APK for testing, not a Play Store release. A signed release build needs a protected signing key and release configuration.

## Optional web deployment
The GitHub Pages workflow is included. The repository owner may need to enable Pages manually in **Settings → Pages**, select **GitHub Actions** as the source, then re-run the deployment workflow. The current GitHub connection cannot change every repository-level Pages setting.

## Important limitations — not production AI yet
- Chat responses are sample-generated templates, not a live AI model.
- The 500 library entries are story starters, not 500 complete stories.
- Generated characters choose from built-in sample names, traits and goals; they are not autonomous AI agents.
- Chats, characters, stories and memories are stored in this browser/device only. They do not sync between devices and can be lost if app/browser data is cleared.
- No account login, cloud database, live AI backend, server-side moderation service or cloud sync is included.
- No signed release APK or Play Store package has been produced yet.

## Before enabling live AI
A trusted backend, provider credentials stored as server-side secrets, privacy disclosures, age-appropriate safety checks, and testing are required. Never put an API key in `app.js`, `index.html`, or any other client-side file, and do not share API keys in chat.

AI characters are fictional. Keep generated interactions age-appropriate and clearly labelled as AI-generated.


## Live AI backend (setup scaffold)
- `backend/server.js` exposes `POST /api/chat` and calls an OpenAI-compatible chat-completions endpoint. The provider key stays on the server in `AI_API_KEY`; never place it in app files or GitHub commits.
- Set server environment variables: `AI_API_KEY`, `AI_MODEL`, and optionally `AI_API_URL` (defaults to the OpenAI-compatible endpoint). Set `ALLOWED_ORIGIN` to the deployed app origin where possible.
- Deploy the backend to a trusted Node.js host, then set the public endpoint in `api-config.js` as `window.NOVA_API_URL = "https://YOUR-BACKEND-HOST/api/chat";` and rebuild the Android app.
- The app sends recent chat messages and the selected fictional character profile to that backend. Do not send private personal details. Review the provider's age, privacy, and billing terms with a parent/guardian before enabling a provider account.
- This repository contains the backend code, but live AI is **not active** until a provider is chosen, the backend is deployed, and server-side environment variables are configured.

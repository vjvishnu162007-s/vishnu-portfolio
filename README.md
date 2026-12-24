# Vishnu Portfolio

A static, cinematic portfolio with a persistent Three.js scene, GSAP scroll transitions, responsive HTML content, and accessibility fallbacks.

## Run locally

ES modules require an HTTP server:

```bash
cd "D:\vishnu web\vishnu protfolio"
python -m http.server 8000
```

Open `http://localhost:8000`.

In VS Code, the Live Server extension can also serve the folder.

## Edit content

Edit factual content in `js/data/content.js`. The visible HTML is intentionally kept as real text for accessibility and WebGL-free browsing.

## Add a photo

The supplied `images/profile.jpg` is empty. The site shows a designed monogram placeholder instead. When an image is available, uncomment and complete the clearly marked image line in `index.html` inside `.photo-placeholder` and set it to a real image path.

## Deploy

Upload the folder to any static host. For GitHub Pages, enable Pages for the repository and choose the branch containing `index.html`. No build step is required.

## Assumptions and limitations

- The portfolio uses only the facts supplied in the brief.
- No repository or live demo link is shown because none was supplied.
- The seat map and flight route are explicitly labeled illustrations or demo visuals.
- WebGL uses exact pinned CDN builds (`three@0.181.2` and `gsap@3.13.0`) and displays a designed fallback if rendering fails.

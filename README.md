# Collision Course — Galaxy Map

An interactive galaxy map for the *Collision Course* setting. Hover over planets, sectors,
factions, lanes and phenomena for flavor-text toasts; click anything for a detail panel.

**Live site:** https://legacy-vic.github.io/the-collision/ (GitHub Pages, published from `main`; every push updates it within a minute or two).

## Files

- `index.html` — the map itself (rendering, pan/zoom, toasts, search). No build step, no dependencies.
- `data.js` — all of the world content. Edit this to add or change factions, sectors, planets and lanes.

## Running it locally

Open `index.html` in a browser, or serve the folder:

```
python -m http.server 5517
```

then visit http://localhost:5517.

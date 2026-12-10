# Collision Course — Galaxy Map

An interactive galaxy map for the *Collision Course* setting. Hover over planets, sectors,
factions, lanes and phenomena for flavor-text toasts; click anything for a detail panel.

**Live site:** https://legacy-vic.github.io/the-collision/ (GitHub Pages, published from `main`; every push updates it within a minute or two).

**Editor:** https://legacy-vic.github.io/the-collision/#edit edits the map in the browser. Save keeps changes on the
`draft` branch; Publish makes them live. See [EDITING.md](EDITING.md) for setup and the data format.

## Files

- `index.html` — the map itself (rendering, pan/zoom, toasts, search). No build step, no dependencies.
- `data.json` — all of the world content: factions, sectors, systems, planets, lanes, labels. Edit it in the editor,
  or by hand with `tools/galaxydata.py` (keeps the editor's layout). The format is described in [EDITING.md](EDITING.md).
- `orgchart.js` — the faction structure charts.
- `editor.js`, `editor.css` — the in-browser editor, loaded only at `#edit`.

## Running it locally

Serve the folder (the map loads `data.json`, which browsers won't do from a plain file):

```
python -m http.server 5517
```

then visit http://localhost:5517.

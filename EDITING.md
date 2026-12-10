# Editing The Collision

You can change the map in two ways:

- In the browser, with the built-in editor.
- By editing `data.json` directly.

## The in-browser editor

Open **https://legacy-vic.github.io/the-collision/#edit**. It works on any device.

### How Save and Publish work

The repository has two branches:

| Branch | What it is |
|---|---|
| `main` | The live site. GitHub Pages publishes it, and every visitor sees it. |
| `draft` | Your saved work in progress. The editor creates it the first time you use it. |

- **Save** (Ctrl+S) commits your changes to `draft`. Visitors see nothing yet.
- **Publish** shows a list of what will change. After you confirm, it moves `main` up to the draft. The live map updates within a minute or two.

The repository is public, so anyone browsing `draft` on github.com could read unpublished edits. The map site itself only ever shows `main`.

If something is published to `main` from elsewhere (for example, lore added in a Claude session), the editor merges it into the draft the next time you open it. You can also do this with **⋯ → Reload the draft**.

If the draft was saved from another browser since you opened it, Save stops and asks you what to do. It never overwrites the other changes silently.

### Unlocking it (once per browser)

The editor needs a GitHub access key that can write to this repository. Make one at **GitHub → Settings → Developer settings → Fine-grained tokens → [Generate new token](https://github.com/settings/personal-access-tokens/new)** with these settings:

- **Name:** Collision map editor
- **Expiration:** 90 days. You can make a new key whenever one expires.
- **Repository access:** Only select repositories → `legacy-vic/the-collision`
- **Permissions:** Repository permissions → **Contents: Read and write**. Nothing else is needed.

Paste the key into the editor when it asks. The key stays only in that browser's storage. **⋯ → Forget the access key** removes it. Anyone holding the key can change the map, so only use it on your own devices.

### Tools

| Tool | Key | What it does |
|---|---|---|
| Select | V | Click anything to open its form. Drag systems and labels to move them. |
| System | S | Click to place a new star system. |
| Lone world | W | Click to place a world with no known system (a single dot). |
| Sector | R | Click out the corners, then click the first node to close the shape. |
| Lane | L | Click one system, then another. Systems only show once you zoom in. |
| Pass | P | Click out a winding path, then click the last node again or press Enter. |
| Label | T | Click to place text anywhere. |

### Editing borders, sectors, lanes and passes

Select a shape, then:

- **Drag a node** to move it.
- **Drag a handle** to bend the curve. Smooth nodes keep both handles in line; Alt-drag bends one side only.
- **Click the line** to add a node there.
- **Double-click a node** to switch it between smooth and sharp.
- **Select a node and press Delete** to remove it.

To add a second area to a faction's territory, use **Draw a new area** in the faction's form. To edit the galaxy border, click the galaxy when nothing is selected. Clicking the background while something is selected just clears the selection, as on the live map.

### Other controls

- **Undo / redo:** Ctrl+Z / Ctrl+Shift+Z.
- **Esc:** leaves a text field, then cancels the current tool or selection.
- **Unsaved changes** are kept in the browser. If the tab closes, the editor offers to restore them next time.
- **⋯ → Preview as a visitor** shows the map exactly as visitors will see it.
- **⋯ → Everything on the map** lists factions, species, lanes, labels and styles, and lets you add factions and species.

## `data.json` by hand

All of the map's content is in `data.json`.

- Map coordinates are pixels of `assets/collision.webp` (2000 × 1251).
- To keep the layout identical to the editor's, so diffs stay small, edit the file with `tools/galaxydata.py`:

  ```python
  import sys; sys.path.insert(0, "tools")
  from galaxydata import load, save
  G = load("data.json")
  # … change G …
  save("data.json", G)
  ```

### Fields you can put on almost anything

| Field | Meaning |
|---|---|
| `desc` | The short line in the hover card. |
| `lore` | The text shown when the item is clicked. Separate paragraphs with a blank line (`\n\n`). |
| `source` | Where the lore comes from, shown above it (e.g. "Nexton survey"). |
| `sections` | Extra titled sections: `[{ "title", "source", "text" }]`. |
| `aka` | Other names. Search finds them too. |
| `authorNote` | A note for you. It's shown in the editor, never on the map. |

### Shapes

Borders, sectors, lanes and passes are Bézier shapes:

```json
{ "closed": true, "nodes": [ { "x": 1250, "y": 840, "in": [-3, 1], "out": [3, -1] }, … ] }
```

- `in` and `out` are each handle's offset from its node.
- `"corner": true` lets the two handles point in different directions. A node without handles is a sharp corner.
- A plain list of points, `[[x, y], …]`, also works and is drawn with straight edges.

### Sections of the file

- **`galaxy`**
  - `name`, `desc`, `lore`
  - `border`: a shape
  - `labelAt`: `[x, y]`
- **`factions`**, keyed by id
  - `name`, `short` (the map label), `color`, `pending` (lore still to come)
  - `territory`: a list of shapes
  - `labelAt: [x, y]` moves the label; `labelOffset: [dx, dy]` nudges it by screen pixels
  - `institutions`: `[{ id, name, aka, kind, parent, link, unknown, seat, ranks, relations, desc, lore }]`. These make up the faction's **structure chart** (the Structure button on its panel, or `#structure:<faction id>`).
    - `parent`: the institution it answers to. `seat`: a world's id.
    - `link`: how certain the `parent` link is. Leave it out for a direct link; `"indirect"` draws a dotted line (it answers to that body, levels in between unknown); `"suspected"` draws a dashed line with a "?".
    - `kind`: shown on its box (Military, Science…). A kind like Law, Charter or Treaty draws it as a rounded document box.
    - `unknown: true`: a dashed placeholder box for a body known only to exist.
    - `ranks`: a chain of command inside it, top to bottom: `[{ id, name, unit, desc, unknown, relations }]`. `unit` is what the rank commands; `unknown: true` marks the ranks not on record.
    - `relations`: ties that aren't chain of command, drawn as red dashed arrows: `[{ to, label }]`. `to` is an institution's or a rank's id; e.g. `{ "to": "federation-laws", "label": "Veto power" }`.
    - In the editor, open the chart from the faction's form. Drag a box onto another to move it under that one (or onto empty space for the top level), click a line to cycle direct / levels unknown / suspected, and use **+** on a box to add a branch under it.
- **`sectors`**
  - `id`, `name`, `faction`
  - `shape`: optional. Without one, the sector is listed but not drawn.
  - A system joins a sector with `"sector": "<id>"`, or automatically when it lies inside the sector's shape.
- **`systems`**
  - `id`, `name`, `x`, `y`
  - `faction`: optional. If omitted, it comes from the border the system is inside.
  - `bodies`, listed from the star outward. The first body with `"type": "sun"` is the system's star.
  - A world with no known system is a system named after the world, with just that world in `bodies` and no star. It shows as a single dot.
- **Bodies** (the entries in a system's `bodies`)
  - `type`: one of the `bodyTypes`
  - `color`
  - `capital`, `primary`: the world shown when labels are set to "Primary world"
  - `unnamed`: the name isn't known
  - `notable`: shown at the closest zoom. It's true automatically when the body has lore.
  - `orbits: "<planet id>"` makes the body a moon.
  - `details`: a table of facts, `{ "Label": "value" }`
  - `landmarks`: `[{ id, name, kind, location, org, desc, lore }]`
  - `site: { url, label, note, kind }` adds a button that opens another website.
- **`species`**
  - `id`, `name`, `classification`
  - `homeworlds`: a list of body ids
  - `sections`
- **`lanes`**
  - `id`, `a`, `b` (system ids), `type` (one of `laneTypes`), `route`
  - `nodes`: optional bend nodes
  - `ah`, `bh`: optional handles at the two ends
- **`phenomena`**
  - Either a pass, drawn along `shape` with a `width`,
  - or a soft cloud with `x`, `y`, `rx`, `ry`, `rot`.
- **`labels`**
  - `text`, `x`, `y`, `size`, `color`, `rotate`
  - `serif`, `bold`, `italic`, `caps`, `spacing`
  - `grow`: grows with zoom
  - `minStep` / `maxStep`: the zoom steps (presses of +) between which the label shows.

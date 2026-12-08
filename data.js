/* ================================================================
   COLLISION COURSE — GALAXY DATA
   Edit this file to add to the map.
   ----------------------------------------------------------------
   The map is 2000 x 1251: the pixels of the collision image.

   • factions  — `desc` is the short line shown in the hover toast,
                 `lore` is the full text shown when you click.
                 Separate paragraphs with a blank line (\n\n).
   • sectors   — a named territory. Place its `seed` (center) and
                 `reach` (how far it spreads). Neighbouring sectors
                 split the space between them automatically.
   • systems   — star systems: a point on the map. Zoom in close and
                 a system opens into its orbits. `bodies` are listed
                 in order from the star outward.
   • lanes     — hyperlanes between two system ids.
   • phenomena — nebulae, storms, rifts: soft hoverable regions.

   On any item: `desc` = toast flavor text, `lore` = click-panel text.
   On a body: `details` = labelled facts shown in a small table.
   On a body: `primary: true` picks the world shown when system labels are set to
   "Primary world" (otherwise the capital, then the first terrestrial planet).
   ================================================================ */

window.GALAXY = {
  name: "The Celta Galaxy",
  subtitle: "Collision Course",
  // The map's coordinates are pixel positions on the collision image (2000 x 1251).
  // Open assets/collision.webp in any image editor and read x/y off the cursor.
  collisionImage: "assets/collision.webp",
  mapWidth: 2000,
  mapHeight: 1251,
  lightYearsPerUnit: 6,

  factions: {
    nexton: {
      name: "Nexton",
      color: "#4f9dff",
      desc: "A corporate nation risen to dominance in the Celta galaxy, driven by an endless quest for power and profit.",
      lore:
        "A formidable intergalactic nation that has risen to prominence within the Celta galaxy. With its uniquely corporate structure and seemingly endless quest for power and profit, Nexton has become a dominant force, wielding significant influence over its territories and beyond.\n\n" +
        "At the heart of Nexton lies the core worlds, Patria, Nerum, and Mirfair. All of which have been stripped of a majority of their resources due to the rapid expansion and proliferation of the cities governed by the strict corporatocracy; a fate that seems to be inevitable for any planet absorbed into the nation. Nexton operates as a powerful conglomerate, with a hierarchy of executives, board members, and divisions overseeing various sectors.\n\n" +
        "Nexton's economy is dominant within the Celta galaxy. Its industrial and manufacturing branches produce a vast array of goods, ranging from advanced weaponry and vehicles to consumer-focused products such as electronics, body modifications, and luxury items. The company's constant expansion leads to the construction of factories and plantations wherever needed, further fueling its economic growth.\n\n" +
        "Nexton maintains diplomatic relationships with other large factions and nations within The Collision. While publicly promoting diplomacy and peaceful resolutions, Nexton is willing to take any means necessary to achieve its goals, even at the cost of lives, in situations outside of the public eye. Nexton's reputation as a corporate powerhouse and its daunting military force keep rival powers at bay.",
    },
    fas:       { name: "Federation of Allied Systems", color: "#e8b04b", pending: true },
    automaton: { name: "Automaton Empire",             color: "#e0566b", pending: true },
    fpc:       { name: "Free Planet Collective",       color: "#5fd38d", pending: true },
    onthrall:  { name: "Onthrall Hive",                color: "#a77bf3", pending: true },
  },

  bodyTypes: {
    sun:         { label: "Star",               color: "#ffd27a", r: 8 },
    protoplanet: { label: "Proto Planet",       color: "#a88b6e", r: 3 },
    terrestrial: { label: "Terrestrial Planet", color: "#7fb8e8", r: 4.5 },
    gasgiant:    { label: "Gas Giant",          color: "#d9a066", r: 7 },
  },

  laneTypes: {
    major:     { label: "Major Hyperlane",  color: "#f2e6c9", width: 2.4, dash: "" },
    minor:     { label: "Minor Hyperlane",  color: "#9fb3d1", width: 1.3, dash: "" },
    contested: { label: "Contested Lane",   color: "#ff7a59", width: 1.8, dash: "10 6" },
    smuggler:  { label: "Smuggler's Route", color: "#c58bff", width: 1.2, dash: "2 6" },
  },

  sectors: [
    {
      id: "nexton-core", name: "Core World Sector", faction: "nexton",
      seed: [640, 560], reach: 200,   // placeholder until the canon territory map
      desc: "The heart of Nexton territory, home to its core worlds Patria, Nerum and Mirfair.",
    },
  ],

  systems: [
    {
      id: "intima", name: "Intima System", x: 640, y: 560, faction: "nexton",
      desc: "Home system of Nexton and its three core worlds.",
      bodies: [
        { id: "intima-star", name: "Intima", type: "sun" },
        { id: "kenna",   name: "Kenna",   type: "protoplanet" },
        { id: "mirfair", name: "Mirfair", type: "terrestrial", color: "#8fa9b8",
          desc: "One of Nexton's core worlds, stripped of most of its resources by the spread of its cities." },
        {
          id: "patria", name: "Patria", type: "terrestrial", capital: true, color: "#7fae8c",
          desc: "Nexton's capital and crown jewel: continent-spanning megacities caught between recovery and relentless pollution.",
          details: {
            "Function": "Nexton's Capital",
            "Region": "Nexton Territory; Core World Sector",
            "Sentient occupancy": "Primarily Human; Melting Pot",
          },
          lore:
            "The home planet and crown jewel of Nexton. Patria is constantly in an unstable balance between the recovery of its natural state and the aggressive pollution that came with Nexton's hyper-industrialization. The planet used to be in a far more dire condition, although some degree of recovery was attainable after the FAS shared more sophisticated energy sources with the then-nascent conglomerate. Much of the planet is urbanized and contained within the few megacities that can cover huge chunks of a continent at a time, though there are patches of less-touched land where nature is still given free reign - albeit much of the fauna and flora being permanently altered as a consequence of Nexton's activities. This has meant that venturing into the wilderness is extremely dangerous, so more rural populations are uncommon and seem to be slowly decreasing with each passing generation.\n\n" +
            "Patria has one of the densest populations of any Nexton planet with a very large proportion of that populace hailing from other worlds. The contrast between poverty and wealth is extreme here, meaning quality of life can differ wildly depending on who you ask. It's rare that the less fortunate can acquire the means to leave however, creating a sort of trap. Many seek to enlist in military service in order to venture out into the cosmos as a result.\n\n" +
            "It's said that there's secrets buried within the depths of Patria, secrets that betray the origins of the ancient planet, though aside from the absolute top of Nexton's hierarchy, nobody is any the wiser of this.",
        },
        { id: "nerum",  name: "Nerum",  type: "terrestrial", color: "#a3a08a",
          desc: "One of Nexton's core worlds, stripped of most of its resources by the spread of its cities." },
        { id: "ultima", name: "Ultima", type: "gasgiant" },
      ],
    },
  ],

  lanes: [],
  phenomena: [],
};

/* ================================================================
   COLLISION COURSE — GALAXY DATA
   Edit this file to add to the map.
   ----------------------------------------------------------------
   The map is 2000 x 1251: the pixels of the collision image.

   • galaxy    — the Celta Galaxy's border, as a list of [x, y] points.
   • factions  — `desc` is the short line shown in the hover toast,
                 `lore` is the full text shown when you click.
                 Separate paragraphs with a blank line (\n\n).
                 `territory` is the border as [x, y] points (or a list
                 of such lists, for a faction with several regions).
                 `short` is used as the label. `labelAt: [x, y]` moves it;
                 `labelOffset: [dx, dy]` nudges it by screen pixels.
   • sectors   — a named area inside a faction. Give it a `polygon` to
                 draw its border; without one it is listed but not drawn.
                 A system joins a sector with  sector: "<sector id>".
   • systems   — star systems: a dot on the map. Clicking one opens its
                 star-system view (rotating orbits) in the side panel.
                 `bodies` are listed in order from the star outward.
                 At the deepest zoom, notable planets appear around the
                 primary world. A body counts as notable if it's the capital,
                 has `primary: true`, or has a desc/lore; force it either
                 way with `notable: true` / `notable: false`.
   • lanes     — hyperlanes between two system ids.
   • phenomena — nebulae, storms, rifts: soft hoverable regions.

   On any item: `desc` = toast flavor text, `lore` = click-panel text.
   On a body: `details` = labelled facts shown in a small table.
   On a body: `aka: ["Other name"]` lists other names; search finds them too.
   On a body: `primary: true` picks the world shown when system labels are set to
   "Primary world" (otherwise the capital, then the first terrestrial planet).
   ================================================================ */

window.GALAXY = {
  name: "The Collision",
  subtitle: "Collision Course",
  // The map's coordinates are pixel positions on the collision image (2000 x 1251).
  // Open assets/collision.webp in any image editor and read x/y off the cursor.
  collisionImage: "assets/collision.webp",
  mapWidth: 2000,
  mapHeight: 1251,
  lightYearsPerUnit: 6,

  // The Celta Galaxy's border, traced from your territory sketch (white outline).
  galaxy: {
    name: "Celta Galaxy",
    desc: "The galaxy where Nexton has risen to prominence.",
    labelAt: [1380, 700],
    border: [
      [846,859], [847,846], [852,832], [860,819], [871,808], [884,800], [899,795], [914,790],
      [929,786], [944,782], [959,779], [974,775], [989,772], [1004,768], [1019,764], [1034,760],
      [1049,756], [1063,751], [1077,745], [1091,738], [1103,730], [1116,722], [1130,714], [1145,707],
      [1160,701], [1175,695], [1190,690], [1205,684], [1220,678], [1235,672], [1250,668], [1265,665],
      [1280,663], [1295,659], [1310,653], [1324,647], [1339,641], [1353,634], [1368,628], [1383,622],
      [1398,616], [1413,609], [1428,602], [1441,594], [1451,585], [1461,577], [1473,569], [1487,563],
      [1502,558], [1517,555], [1532,554], [1547,553], [1562,555], [1575,561], [1584,572], [1589,586],
      [1591,601], [1589,616], [1586,631], [1581,646], [1574,661], [1568,676], [1562,691], [1557,706],
      [1552,721], [1547,736], [1542,751], [1535,766], [1527,780], [1517,794], [1507,806], [1498,817],
      [1488,828], [1477,837], [1465,846], [1453,855], [1440,865], [1427,875], [1414,884], [1401,894],
      [1388,903], [1374,912], [1360,920], [1345,927], [1330,933], [1315,939], [1300,945], [1285,950],
      [1270,954], [1255,958], [1240,961], [1225,964], [1210,966], [1195,969], [1180,972], [1165,974],
      [1150,977], [1135,980], [1120,983], [1105,986], [1090,987], [1075,988], [1060,988], [1045,987],
      [1030,985], [1015,982], [1000,979], [985,975], [970,972], [955,968], [940,965], [925,960],
      [910,955], [895,947], [882,939], [870,928], [861,915], [855,901], [851,886], [848,873]
    ],
  },

  factions: {
    nexton: {
      name: "Nexton",
      color: "#4f9dff",
      labelOffset: [-50, 6],  // name sits this many screen pixels left of the territory's centre
      // traced from your territory sketch (blue outline)
      territory: [
        [1229,860], [1228,858], [1229,856], [1231,854], [1233,852], [1235,851], [1238,851],
        [1241,852], [1244,854], [1246,855], [1249,856], [1251,858], [1254,859], [1256,861],
        [1257,863], [1259,865], [1260,867], [1260,870], [1260,873], [1258,875], [1257,877],
        [1254,878], [1252,879], [1249,880], [1246,880], [1243,880], [1241,879], [1240,877],
        [1238,875], [1237,873], [1235,871], [1234,869], [1232,867], [1231,865], [1230,863]
      ],
      desc: "A corporate nation risen to dominance in the Celta galaxy, driven by an endless quest for power and profit.",
      lore:
        "A formidable intergalactic nation that has risen to prominence within the Celta galaxy. With its uniquely corporate structure and seemingly endless quest for power and profit, Nexton has become a dominant force, wielding significant influence over its territories and beyond.\n\n" +
        "At the heart of Nexton lies the core worlds, Patria, Nerum, and Mirfair. All of which have been stripped of a majority of their resources due to the rapid expansion and proliferation of the cities governed by the strict corporatocracy; a fate that seems to be inevitable for any planet absorbed into the nation. Nexton operates as a powerful conglomerate, with a hierarchy of executives, board members, and divisions overseeing various sectors.\n\n" +
        "Nexton's economy is dominant within the Celta galaxy. Its industrial and manufacturing branches produce a vast array of goods, ranging from advanced weaponry and vehicles to consumer-focused products such as electronics, body modifications, and luxury items. The company's constant expansion leads to the construction of factories and plantations wherever needed, further fueling its economic growth.\n\n" +
        "Nexton maintains diplomatic relationships with other large factions and nations within The Collision. While publicly promoting diplomacy and peaceful resolutions, Nexton is willing to take any means necessary to achieve its goals, even at the cost of lives, in situations outside of the public eye. Nexton's reputation as a corporate powerhouse and its daunting military force keep rival powers at bay.",
    },
    fas: {
      name: "Federation of Allied Systems", short: "FAS", color: "#e8b04b", pending: true,
      labelOffset: [0, -24],  // name sits this many screen pixels above the territory's centre
      // traced from your territory sketch (orange outline)
      territory: [
        [1221,841], [1221,836], [1224,832], [1228,829], [1232,827], [1236,824], [1240,820],
        [1244,817], [1249,815], [1255,814], [1261,813], [1267,813], [1273,812], [1279,813],
        [1284,815], [1287,819], [1287,825], [1287,831], [1287,836], [1288,842], [1288,847],
        [1285,852], [1281,856], [1276,859], [1271,860], [1266,860], [1261,858], [1256,856],
        [1251,853], [1245,851], [1239,850], [1233,849], [1228,848], [1223,845]
      ],
    },
    automaton: { name: "Automaton Empire",             color: "#e0566b", pending: true },
    fpc:       { name: "Free Planet Collective",       color: "#5fd38d", pending: true },
    onthrall:  { name: "Onthrall Hive",                color: "#a77bf3", pending: true },
  },

  bodyTypes: {
    sun:         { label: "Star",               color: "#ffd27a", r: 8 },
    protoplanet: { label: "Proto Planet",       color: "#a88b6e", r: 3 },
    terrestrial: { label: "Terrestrial Planet", color: "#7fb8e8", r: 4.5 },
    gasgiant:    { label: "Gas Giant",          color: "#d9a066", r: 7 },
    oceanic:     { label: "Oceanic Planet",     color: "#3f8fe0", r: 4.8 },
    toroidal:    { label: "Toroidal Planet",    color: "#9fd3a8", r: 5.5 },  // ring-world: drawn as a ring
  },

  laneTypes: {
    major:     { label: "Major Hyperlane",  color: "#f2e6c9", width: 2.4, dash: "" },
    minor:     { label: "Minor Hyperlane",  color: "#9fb3d1", width: 1.3, dash: "" },
    contested: { label: "Contested Lane",   color: "#ff7a59", width: 1.8, dash: "10 6" },
    smuggler:  { label: "Smuggler's Route", color: "#c58bff", width: 1.2, dash: "2 6" },
  },

  sectors: [
    {
      id: "fas-core", name: "Core World Sector", faction: "fas",
      desc: "The heart of the Federation, home to its capital Pem Prime and the Lothlirian homeworld.",
      // no drawn border yet; add  polygon: [[x,y], ...]  to draw one
    },
    {
      id: "nexton-core", name: "Core World Sector", faction: "nexton",
      // no drawn border yet; add  polygon: [[x,y], ...]  to draw one
      desc: "The heart of Nexton territory, home to its core worlds Patria, Nerum and Mirfair.",
    },
  ],

  systems: [
    {
      id: "intima", name: "Intima System", x: 1245, y: 867, faction: "nexton", sector: "nexton-core",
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
    {
      id: "prismare", name: "Prismare System", x: 1262, y: 833, faction: "fas", sector: "fas-core",
      desc: "Home system of the Lothlirians and seat of the Federation's capital.",
      bodies: [
        { id: "prismare-star", name: "Prismare", type: "sun" },
        { id: "calla", name: "Calla", type: "protoplanet" },
        {
          id: "pem-prime", name: "Pem Prime", type: "toroidal", capital: true, color: "#8fd19e",
          desc: "The Federation's capital: a terraformed ring-world of gardens and sky-linked megatowers, open only to the very richest.",
          details: {
            "Type": "Planet (Toroidal)",
            "Function": "FAS Capital",
            "Region": "Federation Territory; Core World Sector",
            "Sentient occupancy": "Melting Pot",
          },
          lore:
            "Pem Prime was a ring-world situated in the same star system as Loth, homeworld of the Lothlirians. Despite this, the planet was omitted from their burgeoning colonization program, on account of its inhospitable conditions. However, after the formation of the Federation a century later, the ring-world saw renewed interest, principally as a candidate for the federal capital. After its selection as a neutral seat of government for the Federation, the Lothlirians terraformed the surface into pristine grasslands, forests, and ocean.\n\n" +
            "Their terraforming continued until the planet was covered with manicured gardens and great towers that filled the horizon. These megatowers interconnect via elevated paths and monorails, creating a vast network in the sky that connects all structures on the planet. Vast stretches of land remains undeveloped underfoot however, preserving much of the planet's greenery. According to its architects, Pem Prime reflects the nature of the Federation of Allied Systems, lifting up burgeoning civilizations without trampling on their cultural beauty.\n\n" +
            "Pem Prime's tight restrictions on development has artificially restricted the planet's population to the very richest of Federation society, from top media icons to business moguls, as residential units have become invaluable assets as a result. Naturally, of course, the politicians reserve exclusive rights on the planet, such as guaranteed accommodation for the duration of their tenure. Overtime, access to the planet has become more restrictive for non-residents to boot.",
        },
        {
          // Lothlir and "Loth" are the same planet (Loth in the Prismare System list).
          id: "lothlir", name: "Lothlir", aka: ["Loth"], type: "terrestrial", color: "#4fbf7a",
          desc: "A docile, sterile eco-world of seven vast green cities, where its predators survive only in museums.",
          details: {
            "Function": "Core World",
            "Region": "Federation Territory; Core World Sector",
            "Sentient occupancy": "Melting pot",
          },
          lore:
            "The homeworld of the Lothlirians and a core world of the Federation of Allied Systems. Lothlir is an extremely docile and sterile environment. A huge juxtaposition from the rest of the territory it resides in. The predatory fauna of the planet have largely gone extinct, with their memory only being preserved in museums dotted across the planet. There are seven major, astonishingly large cities here, each built to be entirely eco-friendly. The forests are largely tropical, with a single minor desert on the entire planet.",
        },
        { id: "lumare", name: "Lumare", type: "oceanic" },
      ],
    },
  ],

  lanes: [],
  phenomena: [],
};

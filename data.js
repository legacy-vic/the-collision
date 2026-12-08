/* ================================================================
   GALAXY DATA — edit this file to make the map your own.
   ----------------------------------------------------------------
   The map is a 2000 x 2000 grid. (1000, 1000) is the galactic core.
   Everything within `radius` of the core is inside the galaxy disc.

   • factions   — who owns what. Colors tint their sectors & worlds.
   • sectors    — you only place a "seed" point; borders are drawn
                  automatically (each spot belongs to the nearest seed).
                  Add labelAt: [x, y] to place a sector's name by hand.
   • systems    — planets, stations, anomalies. Their sector is worked
                  out automatically from their position.
   • lanes      — connections between two system ids.
   • phenomena  — nebulae, storms, rifts: soft hoverable regions.

   Every "desc" is the flavor text shown in the hover toast.
   An optional "lore" is the longer text shown when you click.
   ================================================================ */

window.GALAXY = {
  name: "The Veyl Expanse",
  subtitle: "Charted Space · Year 3112 of the Concord Reckoning",
  size: 2000,
  radius: 920,
  lightYearsPerUnit: 6, // used to show lane lengths

  factions: {
    concord: {
      name: "Concord of Ashen Thrones",
      color: "#e8b04b",
      motto: "“What is lit, we keep.”",
      desc: "An empire of fire-sworn dynasties ruling from the bright core, bound by oaths older than their stars.",
    },
    halcyon: {
      name: "Halcyon Free Worlds",
      color: "#4fd1c5",
      motto: "“No crown past the tide.”",
      desc: "A loose league of ocean worlds and merchant councils that broke from the Concord two centuries ago and never looked back.",
    },
    orrin: {
      name: "Orrin Syndicate",
      color: "#e0566b",
      motto: "“Everything has a price. Ask twice.”",
      desc: "Part cartel, part government. The Syndicate taxes every ship that passes through the southern drift, and most pay gladly.",
    },
    myrr: {
      name: "Myrr Collective",
      color: "#a77bf3",
      motto: "“We are listening.”",
      desc: "A chorus-mind of linked colonies in the northern spindle. Nobody is sure whether it negotiates or simply predicts.",
    },
    none: {
      name: "Unclaimed Space",
      color: "#8a93a6",
      motto: "“Here be nothing. Probably.”",
      desc: "Frontier, wreckage and silence. Maps here are guesses, and the guesses get people killed.",
    },
  },

  systemTypes: {
    capital: { label: "Capital World" },
    world:   { label: "Inhabited World" },
    station: { label: "Orbital Station" },
    outpost: { label: "Outpost" },
    anomaly: { label: "Anomaly" },
    ruin:    { label: "Dead World" },
  },

  laneTypes: {
    major:     { label: "Major Hyperlane",  color: "#f2e6c9", width: 2.4, dash: "",      flavor: "A deep, stable corridor. Convoys run it on schedule." },
    minor:     { label: "Minor Hyperlane",  color: "#9fb3d1", width: 1.3, dash: "",      flavor: "Narrow and seasonal. Navigators charge extra." },
    contested: { label: "Contested Lane",   color: "#ff7a59", width: 1.8, dash: "10 6",  flavor: "Two flags claim this lane. Expect warships at both ends." },
    smuggler:  { label: "Smuggler's Route", color: "#c58bff", width: 1.2, dash: "2 6",   flavor: "Not on any official chart. You didn't hear about it from us." },
  },

  sectors: [
    { id: "aurelian",  name: "Aurelian Core",  seed: [1000, 1000], faction: "concord", desc: "The blazing heart of the Concord. Its sky is never dark." },
    { id: "cinder",    name: "Cinder March",   seed: [1450, 700],  faction: "concord", desc: "Forge worlds and furnace-moons. The Concord's war machine is built here." },
    { id: "spindle",   name: "Hollow Spindle", seed: [1000, 350],  faction: "myrr",    desc: "A thin arm of stars where the Myrr chorus hums on every frequency." },
    { id: "vesper",    name: "Vesper Reach",   seed: [600, 650],   faction: "halcyon", desc: "Birthplace of the Halcyon revolt. Blue worlds, loud parliaments." },
    { id: "tidewater", name: "Tidewater Belt", seed: [450, 1150],  faction: "halcyon", desc: "Archipelago systems strung along an old comet belt." },
    { id: "gallows",   name: "Gallows Drift",  seed: [1000, 1550], faction: "orrin",   desc: "Syndicate heartland. Every dock has a tollbooth and every tollbooth has a gun." },
    { id: "lantern",   name: "Lantern Verge",  seed: [1550, 1300], faction: "orrin",   desc: "Neon frontier where Syndicate money meets Concord borders." },
    { id: "pale",      name: "The Pale",       seed: [1520, 1620], faction: "none",    desc: "Dim, cold, and strangely quiet. Ships report clocks running slow." },
    { id: "thornwake", name: "Thornwake",      seed: [450, 1600],  faction: "none",    desc: "Battlefield of a war nobody remembers starting. The wrecks are still warm." },
  ],

  systems: [
    // Aurelian Core
    { id: "solace",   name: "Solace",        x: 1000, y: 1000, type: "capital", pop: "41 billion",  desc: "Throne-world of the Concord. Its cities are built in rings around a captive sun.",
      lore: "Solace has been the seat of the Ashen Thrones for eleven centuries. The Ember Court meets beneath the Ring of Kings, where each dynasty keeps a flame that has never been allowed to go out." },
    { id: "meridian", name: "Meridian",      x: 1110, y: 915,  type: "world",   pop: "6 billion",   desc: "Bureaucratic hub. Every Concord permit is stamped here, eventually." },
    { id: "kesh",     name: "Kesh",          x: 890,  y: 1085, type: "world",   pop: "3.2 billion", desc: "Garden world and customs gate where the Gilded Spine meets the Tithe Road." },
    // Cinder March
    { id: "pyre",     name: "Pyre",          x: 1420, y: 670,  type: "world",   pop: "900 million", desc: "A forge world so hot its oceans are molten tin." },
    { id: "ashfall",  name: "Ashfall",       x: 1560, y: 800,  type: "outpost", pop: "40,000",      desc: "Mining camp on a world of grey snow. The snow is not snow." },
    { id: "ember",    name: "Ember Gate",    x: 1290, y: 810,  type: "station", pop: "2 million",   desc: "Fortress-station guarding the Spine. Its guns have never been fired. Yet." },
    // Hollow Spindle
    { id: "myrr",     name: "Myrr Prime",    x: 1000, y: 330,  type: "capital", pop: "Unknown",     desc: "The Collective's first colony. Visitors return calmer, and a little different." },
    { id: "eye",      name: "Spindle Eye",   x: 1110, y: 250,  type: "anomaly",                     desc: "A perfect sphere of darkness one light-hour wide. The Myrr say it is listening back." },
    { id: "lacuna",   name: "Lacuna",        x: 890,  y: 460,  type: "world",   pop: "300 million", desc: "Border world half-absorbed into the chorus. Its people dream in unison." },
    // Vesper Reach
    { id: "halcyon",  name: "Halcyon",       x: 600,  y: 640,  type: "capital", pop: "12 billion",  desc: "Ocean capital of the Free Worlds. Its parliament floats, and occasionally sinks." },
    { id: "wren",     name: "Wren",          x: 490,  y: 555,  type: "world",   pop: "800 million", desc: "Quiet orchard world famous for its wine and its deserters." },
    { id: "bright",   name: "Brightwater",   x: 710,  y: 730,  type: "station", pop: "5 million",   desc: "The largest free port in the Expanse. Anything is for sale; most of it is legal." },
    // Tidewater Belt
    { id: "marrow",   name: "Marrow Sea",    x: 420,  y: 1120, type: "world",   pop: "1.4 billion", desc: "One endless ocean, one floating city, a thousand fishing fleets." },
    { id: "saltglass",name: "Saltglass",     x: 530,  y: 1250, type: "world",   pop: "600 million", desc: "Crystal desert world. The dunes ring like bells at dawn." },
    { id: "vigil",    name: "Vigil",         x: 330,  y: 990,  type: "outpost", pop: "8,000",       desc: "Listening post at the galactic rim. Someone is always on watch." },
    // Gallows Drift
    { id: "gallowsw", name: "Gallows",       x: 1000, y: 1565, type: "capital", pop: "9 billion",   desc: "Syndicate capital. The name is a joke. Mostly.",
      lore: "Gallows was a prison colony until the inmates bought it. The Syndicate's Ledger Council still meets in the old execution hall, and still keeps the rope on display." },
    { id: "rooks",    name: "Rook's Rest",   x: 870,  y: 1490, type: "station", pop: "700,000",     desc: "Casino-station and neutral ground. Debts here are settled in hours, one way or another." },
    { id: "tithe",    name: "Tithe",         x: 1130, y: 1630, type: "world",   pop: "2 billion",   desc: "Counting-house world. Its moons are vaults." },
    // Lantern Verge
    { id: "lanternw", name: "Lantern",       x: 1565, y: 1275, type: "world",   pop: "1.1 billion", desc: "A neon boomtown that never sleeps, because sleeping costs extra." },
    { id: "corsair",  name: "Corsair's Wake",x: 1690, y: 1165, type: "outpost", pop: "15,000",      desc: "Pirate roost tolerated by the Syndicate, for a cut." },
    { id: "fallow",   name: "Fallow",        x: 1440, y: 1390, type: "world",   pop: "250 million", desc: "Farm world on the Concord border. Both sides claim its harvest." },
    // The Pale
    { id: "beacon",   name: "Pale Beacon",   x: 1530, y: 1660, type: "anomaly",                     desc: "A signal repeating every 71 seconds for 900 years. Nobody has answered it." },
    // Thornwake
    { id: "thorn",    name: "Thorn",         x: 470,  y: 1575, type: "ruin",                        desc: "Glassed during the Thornwake War. Scavengers still find the bones of cities." },
    { id: "wreck",    name: "The Wreckyard", x: 590,  y: 1690, type: "station", pop: "~3,000",      desc: "A graveyard of fleets, lashed together into a lawless salvage town." },
  ],

  lanes: [
    // The Gilded Spine — the great trade road from Halcyon to the forges
    { a: "halcyon", b: "bright",  type: "major", route: "The Gilded Spine", desc: "The richest trade road in the Expanse, running sea to forge." },
    { a: "bright",  b: "kesh",    type: "major", route: "The Gilded Spine", desc: "The richest trade road in the Expanse, running sea to forge." },
    { a: "kesh",    b: "solace",  type: "major", route: "The Gilded Spine", desc: "The richest trade road in the Expanse, running sea to forge." },
    { a: "solace",  b: "meridian",type: "major", route: "The Gilded Spine", desc: "The richest trade road in the Expanse, running sea to forge." },
    { a: "meridian",b: "ember",   type: "major", route: "The Gilded Spine", desc: "The richest trade road in the Expanse, running sea to forge." },
    { a: "ember",   b: "pyre",    type: "major", route: "The Gilded Spine", desc: "The richest trade road in the Expanse, running sea to forge." },
    // The Tithe Road
    { a: "kesh",    b: "rooks",   type: "major", route: "The Tithe Road", desc: "Every ship heading south pays the Syndicate twice: once to enter, once to leave." },
    { a: "rooks",   b: "gallowsw",type: "major", route: "The Tithe Road", desc: "Every ship heading south pays the Syndicate twice: once to enter, once to leave." },
    { a: "gallowsw",b: "tithe",   type: "major", route: "The Tithe Road", desc: "Every ship heading south pays the Syndicate twice: once to enter, once to leave." },
    // Minor lanes
    { a: "wren",    b: "halcyon", type: "minor" },
    { a: "halcyon", b: "lacuna",  type: "minor", desc: "Fewer Halcyon ships return from Lacuna each year. The ones that do won't say why." },
    { a: "lacuna",  b: "myrr",    type: "minor" },
    { a: "myrr",    b: "eye",     type: "minor", desc: "The only lane to the Eye. Myrr pilots fly it with their eyes closed." },
    { a: "pyre",    b: "ashfall", type: "minor" },
    { a: "ashfall", b: "corsair", type: "minor" },
    { a: "corsair", b: "lanternw",type: "minor" },
    { a: "lanternw",b: "fallow",  type: "minor" },
    { a: "fallow",  b: "tithe",   type: "minor" },
    { a: "vigil",   b: "wren",    type: "minor" },
    { a: "vigil",   b: "marrow",  type: "minor" },
    { a: "marrow",  b: "saltglass",type: "minor" },
    { a: "saltglass",b: "kesh",   type: "minor" },
    { a: "saltglass",b: "rooks",  type: "minor" },
    // Contested
    { a: "lacuna",  b: "meridian",type: "contested", route: "The Murmur Line", desc: "Concord patrols swear the Myrr hum can be heard in the hull." },
    { a: "fallow",  b: "solace",  type: "contested", route: "The Severance Run", desc: "The Concord calls it a supply line. The Syndicate calls it trespassing." },
    // Smuggler routes
    { a: "tithe",   b: "beacon",  type: "smuggler", desc: "Syndicate couriers run cargo toward the Beacon. Nobody asks what, or for whom." },
    { a: "wreck",   b: "rooks",   type: "smuggler" },
    { a: "thorn",   b: "saltglass",type: "smuggler" },
    { a: "thorn",   b: "wreck",   type: "smuggler" },
  ],

  phenomena: [
    { id: "shroud",   name: "The Shroud",     kind: "Nebula",       x: 1250, y: 470,  rx: 150, ry: 80,  rot: -25, color: "#7a5cff", desc: "Violet dust that eats sensor returns. Fleets hide here; some never come out." },
    { id: "cauldron", name: "The Cauldron",   kind: "Ion Storm",    x: 700,  y: 1400, rx: 120, ry: 95,  rot: 15,  color: "#ff8a3d", desc: "A permanent storm of charged gas. Lightning here can strip a hull to bare metal." },
    { id: "veil",     name: "Thessaly's Veil",kind: "Nebula",       x: 1750, y: 950,  rx: 90,  ry: 170, rot: 10,  color: "#3fb6ff", desc: "Blue nebula at the eastern rim, named for the explorer who charted it and stayed." },
    { id: "scar",     name: "The Long Scar",  kind: "Gravitic Rift",x: 1300, y: 1800, rx: 190, ry: 35,  rot: -12, color: "#ff4d8d", desc: "A tear in local space. Light bends wrong here, and so does time." },
  ],
};

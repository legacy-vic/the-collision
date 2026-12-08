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
   A system with only one notable world is fine: list its star (if named)
   and that world; it shows as a single dot, labelled by either name.
   A world with no known system: make a system named after the world
   with just that world in `bodies` (no star); it shows as a single dot.
   On a body: `orbits: "<planet id>"` makes it a moon circling that planet.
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
      labelOffset: [0, -24],  // name sits this many screen pixels above the territory's centre (Mossot is at the centre)
      // traced from your territory sketch (blue outline)
      territory: [
        [1229,860], [1228,858], [1229,856], [1231,854], [1233,852], [1235,851], [1238,851],
        [1241,852], [1244,854], [1246,855], [1249,856], [1251,858], [1254,859], [1256,861],
        [1257,863], [1259,865], [1260,867], [1260,870], [1260,873], [1258,875], [1257,877],
        [1254,878], [1252,879], [1249,880], [1246,880], [1243,880], [1241,879], [1240,877],
        [1238,875], [1237,873], [1235,871], [1234,869], [1232,867], [1231,865], [1230,863]
      ],
      desc: "A corporate nation risen to dominance in the Celta galaxy, driven by an endless quest for power and profit.",
      source: "Nexton internal record",
      lore:
        "A formidable intergalactic nation that has risen to prominence within the Celta galaxy. With its uniquely corporate structure and seemingly endless quest for power and profit, Nexton has become a dominant force, wielding significant influence over its territories and beyond.\n\n" +
        "At the heart of Nexton lies the core worlds, Patria, Nerum, and Mirfair. All of which have been stripped of a majority of their resources due to the rapid expansion and proliferation of the cities governed by the strict corporatocracy; a fate that seems to be inevitable for any planet absorbed into the nation. Nexton operates as a powerful conglomerate, with a hierarchy of executives, board members, and divisions overseeing various sectors.\n\n" +
        "Nexton's economy is dominant within the Celta galaxy. Its industrial and manufacturing branches produce a vast array of goods, ranging from advanced weaponry and vehicles to consumer-focused products such as electronics, body modifications, and luxury items. The company's constant expansion leads to the construction of factories and plantations wherever needed, further fueling its economic growth.\n\n" +
        "Nexton maintains diplomatic relationships with other large factions and nations within The Collision. While publicly promoting diplomacy and peaceful resolutions, Nexton is willing to take any means necessary to achieve its goals, even at the cost of lives, in situations outside of the public eye. Nexton's reputation as a corporate powerhouse and its daunting military force keep rival powers at bay.",
    },
    fas: {
      name: "Federation of Allied Systems", short: "FAS", color: "#e8b04b", aka: ["FAS"],
      desc: "The largest known political entity in the Collision: an ancient federation ruled, in practice, by its five founding states.",
      source: "Nexton intelligence assessment",
      lore: "An intergalactic supranational federation of system and planet states, otherwise known as the FAS, that exists as the largest known political entity in the Collision by far, in addition to being among the oldest. It has demonstrated a commitment to diplomacy and statesmanship in its admittance of new members to the union, but does not shy away from resolving threats from within or outside of its borders militarily if pressed. The Federation is structured around two political bodies bearing primacy above all else: the Federal Security Commission (FSC), otherwise known as the Pentarchy, and the Federal Senate.\n\nDue to the centralization of political, industrial, and military power within the members of the Pentarchy (the founding five member states), the Federation can be considered oligarchic in nature as newer and less developed member states are governed by the whims of these privileged few. This exploitation is deeply entrenched within the fabric of the Federation, through both economic and political means, and continues to deprive the disenfranchised members of the FAS of their natural wealth. Raw resources and job-seekers alike flow inwards towards the Pentarchy, and manufactured goods alone return at far greater cost in a perpetual cycle.\n\nIn spite of the liberties and democracy they espouse, the Pentarchy is nevertheless subject to intense political and corporate corruption. Furthermore, they liberally admit autocratic and oppressive regimes into the fold so long as they possess natural resources. But, be that as it may, they continue to uphold the democratic process in the election of their local leaders, and the representatives they send to the Federal Senate.\n\nDespite these flaws, the Federation perseveres, for its peerless size buffers it from most threats.",
      // extra titled sections shown after the lore in the faction panel
      sections: [
        { title: "Member States", text: "All nations within the Federation are considered member states of equal status. In practice, however, the five founding members serve as an effective upper class within the institution, and are therefore known collectively as the Pentarchy.\n\nDespite the almost autocratic powers the Pentarchs exercise across the Federation through the Federal Security Commission, they are remarkably egalitarian on a domestic level. In that regard, they champion democratic principles such as the election of political figures, from local leaders to their representatives on the Federal Senate. However, their power extends equally from their economic might. From their enormous economies, centered around services and advanced manufacturing, they enjoy significant budgetary surpluses which translates to vast influence across the Federation. The Pentarchs cooperate widely with one another, promoting social cohesion and reducing interstellar crime between them.\n\nThe other member states, meanwhile, possess only a limited voice in the Federal Senate. They traditionally employ more regressive forms of government such as absolute monarchies and dictatorships; the senators that represent them in the Federal Senate are usually handpicked loyalists from their respective planets. These backwater states typically revolve around agriculture and resource-extraction, with insignificant monetary and political resources at their disposal to invest domestically or influence abroad. There is usually little integration with one another to speak of, facilitating interstellar crime." },
      ],
      // institutions get their own panel; `parent` nests one under another, `seat` names a body id
      institutions: [
        {
          id: "fsc",
          name: "Federal Security Commission",
          aka: ["FSC", "Pentarchy"],
          desc: "The five founding states of the Federation, wielding near-unchecked power in the name of security.",
          source: "Nexton intelligence assessment",
          lore: "A political body and military force consisting of the founding member states of the Federation, colloquially known as the Pentarchy. It wields unchecked legislative power across the FAS, due to its capacity to veto and pass any laws on the basis of security. It typically operates beyond this parameter, however, and weighs in on most matters concerning the FAS—typically at the expense of other FAS member states. It commands the greatest military power in Federation space, organized under an executor of their choosing, due to the collective wealth of its members facilitating robust investment in their combative capabilities.",
        },
        {
          id: "fdf",
          name: "Federal Defense Force",
          aka: ["FSC Military Branch"],
          parent: "fsc",
          desc: "The Federation's armed forces: vast, yet far too small for the territory they must guard.",
          source: "Nexton intelligence assessment",
          lore: "The armed forces at the forefront of the Federation's security and defense. Commanded by an executor who reports directly to the FSC, it is principally responsible for maintaining order across key territories of the FAS, such as the Pentarchy, and strategic locations of interest. It is a vast force, but still far too small relative to the size of the Federation, leaving large swathes of territory vulnerable to lawlessness, particularly on the border.\n\nFormerly known as the FSC Military Branch.",
        },
        {
          id: "senate",
          name: "Federal Senate",
          seat: "pem-prime",
          desc: "One senator from every member state: long on ideals, short on passed bills.",
          source: "Nexton intelligence assessment",
          lore: "A law-making body consisting of one senator from every member state, headquartered on Pem Prime. These officials can be handpicked by local government or elected by their citizens. It aims to standardize policy across the FAS and empower member states to voice their concerns. Despite the ideals it champions, the Senate is largely ineffective: it seldom passes any bills and the few that do are typically blocked by the Security Commission. Despite these shortcomings, all member states value its existence, even the Pentarchy (if only for the impression of legitimacy).",
        },
        {
          id: "fara",
          name: "Federal Advanced Research Agency",
          aka: ["FARA"],
          desc: "Once devoted to civil advancement, now the Pentarchy's covert engine of unchecked projects.",
          source: "Nexton intelligence assessment",
          lore: "Formerly an agency devoted to civil advancement across the Federation, it was co-opted by the Pentarchy to covertly develop and implement new technologies to aid the Federation's security interests. With little to no oversight and unfettered jurisdiction across the Federation, the agency has grown exponentially in scale. It is involved in countless projects across FAS territory—many of which have become increasingly problematic. Those we have identified range from bio-mechanical monstrosities to engineering feats encompassing entire planets.",
        },
        {
          id: "wexis-guild",
          name: "Wexis Mining Guild",
          seat: "wexis-iii",
          desc: "The guild that rose on Wexis III to mine its energy-rich crystals, fuel for the Federation's war against the Onthralls.",
        },
        {
          id: "fpa",
          name: "Federal Prison Authority",
          aka: ["FPA"],
          seat: "morgas",
          desc: "The federal agency behind Morgas, the penal world, run in practice by private corporations.",
          source: "Nexton intelligence assessment",
          lore: "The Federal Prison Authority (FPA) is an agency established by the Federal Senate to oversee the administration and operation of Morgas as the Federation's designated penal world. Its jurisdiction is limited to signatories of the corresponding federal legislation, which permits participating member states to transfer convicted individuals to its facilities. Participation is voluntary and primarily employed by less developed member states lacking the resources or infrastructure to maintain extensive domestic prison systems.\n\nAlthough ostensibly a federal institution, the FPA is predominantly administered by a consortium of private corporations. These companies operate the vast majority of Morgas's penal facilities and exercise considerable influence over agency policy, making the FPA little more than a public-facing framework for what is effectively an entirely privatized industry.\n\nThe Pentarchy themselves remain outside its jurisdiction, maintaining their own correctional facilities on their respective worlds, regulated by stringent legislation. Nevertheless, their corporations are among the principal beneficiaries of the agency and its operations, enjoying both preferential access to federal contracts and remarkably generous terms as part of them.\n\nSome attempts have been made to overhaul the FPA and rectify its corruption, however, intensive corporate lobbying has largely thwarted these efforts. But the popularity of a distant planet where prisoners are sent to rot cannot be overstated.",
        }
      ],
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
    // the Onthrall Hive lies west of Nexton and FAS territory (border not drawn yet)
    onthrall:  { name: "Onthrall Hive",                color: "#a77bf3", pending: true },
  },

  bodyTypes: {
    sun:         { label: "Star",               color: "#ffd27a", r: 8 },
    protoplanet: { label: "Proto Planet",       color: "#a88b6e", r: 3 },
    terrestrial: { label: "Terrestrial Planet", color: "#7fb8e8", r: 4.5 },
    gasgiant:    { label: "Gas Giant",          color: "#d9a066", r: 7 },
    moon:        { label: "Moon",               color: "#bcd6e6", r: 3.5 },
    desert:      { label: "Desert Planet",      color: "#d6a35c", r: 4.5 },
    oceanic:     { label: "Oceanic Planet",     color: "#3f8fe0", r: 4.8 },
    planet:      { label: "Planet",             color: "#b9c3d6", r: 4.5 },  // type not known yet
    icegiant:    { label: "Ice Giant",          color: "#8fd3e8", r: 6.5 },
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
      id: "intima", name: "Intima System", x: 1236, y: 860, faction: "nexton", sector: "nexton-core",
      desc: "Home system of Nexton and its three core worlds.",
      bodies: [
        { id: "intima-star", name: "Intima", type: "sun" },
        { id: "kenna",   name: "Kenna",   type: "protoplanet" },
        {
          id: "mirfair", name: "Mirfair", type: "terrestrial", color: "#c9a77a",
          desc: "An arid core world over hidden water caverns, grown from a colonial outpost into one of Nexton's foremost industrial hubs.",
          details: {
            "Function": "Residential; Academia; Advanced Manufacturing",
            "Region": "Nexton Territory; Core Worlds",
            "Sentient occupancy": "Human; Melting Pot",
          },
          landmarks: [
            {
              id: "galactic-defence-academy",
              name: "Galactic Defence Academy",
              kind: "Academy",
              location: "Mirfair",
              desc: "One of the prestigious universities and institutes on Mirfair.",
            },
          ],
          source: "Nexton internal record",
          lore: "Mirfair is a largely arid planet that exists in the same system as Patria. As such, it was soon colonized by Nexton upon their entry into space exploration and colonization. Despite its dry exterior, the planet is actually host to countless subterranean water caverns beneath the surface, not to mention the polar ice caps. These pockets of water have enabled Nexton's small colonial outposts on the planet to subsist largely independent of aid via strict water conservation and hydroponic farms, with occasional imports of various foodstuffs from Patria itself.\n\nHowever, as Nexton's technology increasingly advanced and more planets were colonized, myriad corporations began purchasing large swaths of land on Mirfair for the construction of manufacturing plants and similar industrial purposes. These developments naturally required a significant population to adequately staff, which could now be sustained due to strides in technology, such as deeper extraction of water reserves beneath the surface and importation of foodstuff from fertile planets.\n\nWhat was once a legacy colonial project soon grew to become one of the foremost industrial hubs of Nexton, and an increasing number of corporations began basing their headquarters on the planet. Massive immigration took place to coincide, resulting in a surge of service sectors developing on the planet to meet the demand of its well-to-do population.\n\nIn contemporary times, Mirfair is one of the urbanized core worlds of Nexton, alongside the capital itself - Patria. It is a melting pot of different cultures and races due to the extensive migration it continues to receive even today, which is attributed to its high quality of life. Mirfair is home to numerous prestigious universities and institutes, among which is the Galactic Defence Academy.",
        },
        {
          id: "patria", name: "Patria", type: "terrestrial", capital: true, color: "#7fae8c",
          desc: "Nexton's capital and crown jewel: continent-spanning megacities caught between recovery and relentless pollution.",
          details: {
            "Function": "Nexton's Capital",
            "Region": "Nexton Territory; Core World Sector",
            "Sentient occupancy": "Primarily Human; Melting Pot",
          },
          source: "Nexton internal record",
          lore:
            "The home planet and crown jewel of Nexton. Patria is constantly in an unstable balance between the recovery of its natural state and the aggressive pollution that came with Nexton's hyper-industrialization. The planet used to be in a far more dire condition, although some degree of recovery was attainable after the FAS shared more sophisticated energy sources with the then-nascent conglomerate. Much of the planet is urbanized and contained within the few megacities that can cover huge chunks of a continent at a time, though there are patches of less-touched land where nature is still given free rein - albeit much of the fauna and flora being permanently altered as a consequence of Nexton's activities. This has meant that venturing into the wilderness is extremely dangerous, so more rural populations are uncommon and seem to be slowly decreasing with each passing generation.\n\n" +
            "Patria has one of the densest populations of any Nexton planet with a very large proportion of that populace hailing from other worlds. The contrast between poverty and wealth is extreme here, meaning quality of life can differ wildly depending on who you ask. It's rare that the less fortunate can acquire the means to leave however, creating a sort of trap. Many seek to enlist in military service in order to venture out into the cosmos as a result.\n\n" +
            "It's said that there are secrets buried within the depths of Patria, secrets that betray the origins of the ancient planet, though aside from the absolute top of Nexton's hierarchy, nobody is any the wiser of this.",
        },
        {
          id: "nerum", name: "Nerum", type: "moon", orbits: "ultima", color: "#bcd6e6",
          desc: "A small ice moon of deep mines and heated, crater-sunk cities, where rare crystals form ever deeper toward the core.",
          details: {
            "Type": "Moon",
            "Function": "Core World; Mining",
            "Region": "Nexton Territory",
            "Sentient occupancy": "Human; Melting Pot",
          },
          source: "Nexton survey",
          lore: "Nerum is a small ice moon furthest away from the other two core planets. Nerum is used primarily for mining and resource extraction, but there are cities here as well. The mines run deep within the planet, even going as far as the core, much like the mines on Patria. Odine is found here deep within the planet's crust, much like on Patria, but there are rare small crystals that form more and more the deeper you go. These crystals are believed to be the same crystals found on Wexis III, but unfortunately for Nexton, there isn't nearly enough on Nerum to provide the same amount of firepower acquired on Wexis.\n\nThe cities are still cyberpunk in design, but with a steampunk flair. Each building requires its own dedicated heat supply and the many machines and generators sprinkled around the city complement this. The cities themselves are dug into circular man-made craters left over from unsuccessful quarries. This is to minimize exposure to the harsh winds on the planets surface. The humans here still retain many of their visual traits from Patria but are much more resistant to the cold, and even have a much easier time building muscle. The wildlife on Nerum consists of an entirely crustacean ecosystem, all of which inhabit the caves.",
        },
        { id: "ultima", name: "Ultima", type: "gasgiant" },
      ],
    },
    {
      id: "prismare", name: "Prismare System", x: 1258, y: 821, faction: "fas", sector: "fas-core",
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
          // notable places on or around this world; `org` links an institution
          landmarks: [
            {
              id: "senate-centre",
              name: "Federal Senate Centre",
              kind: "Megastructure",
              org: "senate",
              location: "Pem Prime (surface)",
              desc: "A tower piercing the sky, crowned by the chamber hall where the Senate casts its votes.",
              source: "Public FAS record",
              lore: "The greatest megastructure on Pem Prime's surface, it is a massive tower piercing the sky, and at its zenith, stands the chamber hall. This great atrium extends into the tower below and is responsible for hosting the many functions of the Federal Senate, but most importantly, its votes. A manicured garden and plaza extends around the tower's top, with ample landing pads for authorized senators to dock at. The structure is connected with the planet-wide monorail network, and principally, to the many political official accommodations situated in proximity, facilitating the daily commute. Its lower levels host senate offices, meeting rooms, additional accommodation, and stations for other government affiliated staff.",
            },
            {
              id: "pem-space-port",
              name: "Pem Space Port",
              kind: "Space Port",
              location: "Pem Prime (ocean)",
              desc: "The capital's gateway, its hangars sunk beneath the ocean and entered through the waterfalls.",
              source: "Public FAS record",
              lore: "A megastructure located within Pem Prime's ocean that serves as the gateway for the capital. Tearing the surface of the water asunder, its vast hangars extend vertically and horizontally underneath the ocean, accessed through openings in the waterfalls. All non-governmental or otherwise authorized traffic must land within these confines and traverse the planet through public transport, such as sanctioned carrier craft and the planetary monorail system.",
            },
            {
              id: "fsc-hq",
              name: "Federal Security Commission Headquarters",
              aka: ["FSC HQ"],
              kind: "Orbital Station",
              org: "fsc",
              location: "Orbit of Pem Prime",
              desc: "Where the Pentarchy's heads of government meet, in orbit above the capital. Heavily guarded.",
              source: "Nexton intelligence assessment",
              lore: "Situated in orbit of Pem Prime, it is the stage for the commission's upper brass, specifically, the heads of government for each member of the Pentarchy, to meet and discuss various concerns regarding the Federation. Even among the core worlds and Pem Prime itself, it is considered heavily guarded.",
            }
          ],
          source: "Nexton intelligence assessment",
          lore:
            "Pem Prime was a ring-world situated in the same star system as Loth, homeworld of the Lothlirians. Despite this, the planet was omitted from their burgeoning colonization program, on account of its inhospitable conditions. However, after the formation of the Federation a century later, the ring-world saw renewed interest, principally as a candidate for the federal capital. After its selection as a neutral seat of government for the Federation, the Lothlirians terraformed the surface into pristine grasslands, forests, and ocean.\n\n" +
            "Their terraforming continued until the planet was covered with manicured gardens and great towers that filled the horizon. These megatowers interconnect via elevated paths and monorails, creating a vast network in the sky that connects all structures on the planet. Vast stretches of land remain undeveloped underfoot however, preserving much of the planet's greenery. According to its architects, Pem Prime reflects the nature of the Federation of Allied Systems, lifting up burgeoning civilizations without trampling on their cultural beauty.\n\n" +
            "Pem Prime's tight restrictions on development has artificially restricted the planet's population to the very richest of Federation society, from top media icons to business moguls, as residential units have become invaluable assets as a result. Naturally, of course, the politicians reserve exclusive rights on the planet, such as guaranteed accommodation for the duration of their tenure. Over time, access to the planet has become more restrictive for non-residents to boot.",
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
          source: "Public FAS record",
          lore:
            "The homeworld of the Lothlirians and a core world of the Federation of Allied Systems. Lothlir is an extremely docile and sterile environment. A huge juxtaposition from the rest of the territory it resides in. The predatory fauna of the planet have largely gone extinct, with their memory only being preserved in museums dotted across the planet. There are seven major, astonishingly large cities here, each built to be entirely eco-friendly. The forests are largely tropical, with a single minor desert on the entire planet.",
        },
        { id: "lumare", name: "Lumare", type: "oceanic" },
      ],
    },
    {
      // position is a placeholder in the outer reaches of FAS territory: move it freely
      id: "moverna", name: "Moverna System", x: 1281, y: 821, faction: "fas",
      desc: "A remote system on the edge of Federation territory, home to the penal world Morgas.",
      bodies: [
        { id: "moverna-star", name: "Moverna", type: "sun" },
        {
          id: "morgas", name: "Morgas", type: "desert",
          desc: "The Federation's prison world: a remote desert where inmates mine and manufacture in buried, privately run penitentiaries.",
          details: {
            "Type": "Planet",
            "Function": "Prison World",
            "Region": "Federation Territory",
            "Sentient occupancy": "Varied",
          },
          source: "Nexton intelligence assessment",
          lore: "Morgas is an inhospitable desert planet situated in the outer reaches of Federation territory, far removed from any systems of note. It serves as the Federation's designated prison world, housing criminals ranging from the most heinous offenders convicted by the Federal Security Commission, to petty offenders transferred into its custody by member states' governments.\n\nNaturally, as the Federation's only publicly acknowledged penal world, it accommodates a vast and diverse prison population, drawn from nearly every planet under the FAS. To meet this demand, countless penitentiaries are scattered across its surface, each tailored to the particular needs and security requirements of its inmates. Almost all of these facilities are privately operated, predominantly by companies originating from the Pentarchy.\n\nForced labor is commonplace throughout Morgas's prisons. Inmates rotate tirelessly between unskilled manufacturing and subterranean mining, from extracting rare minerals found in relative abundance beneath the planet's surface, to developing hardware that is shipped all across FAS territory, including to the Pentarchy itself. The FPA's shoddy excuse for this inhumane practice justifies it as a form of rehabilitation that builds character, lazily tied together with the promise of sentence reductions. In practice, these seldom materialize.\n\nFor the corporations operating on Morgas, the arrangement is immensely lucrative, particularly when supplemented by clandestine dealings with corrupt officials from unscrupulous member states, who, our sources indicate, use the facilities to quietly dispose of political dissidents and other inconvenient individuals.\n\nBesides its isolation, Morgas was selected for its unforgiving environmental conditions, which make escape exceedingly difficult, if not impossible. However, these same conditions also make topside development suboptimal, therefore, most facilities and infrastructure are buried deep beneath the surface.",
        },
      ],
    },
    {
      // position is a placeholder inside Nexton territory: move it freely
      id: "hhhett", name: "Hhhett System", x: 1246, y: 873, faction: "nexton",
      desc: "A sweltering Nexton frontier system, home to the failed colony world Kurmaria.",
      bodies: [
        { id: "hhhett-star", name: "Hhhett", type: "sun" },
        {
          id: "kurmaria", name: "Kurmaria", type: "terrestrial", color: "#4f9a4a",
          desc: "A storm-lashed jungle world of dangerous natives, where Nexton's Outpost Kreegyr met a brutal end.",
          details: {
            "Type": "Planet",
            "Function": "Prospective Colonization",
            "Region": "Nexton Territory",
            "Sentient occupancy": "Sztata; Neek; Knokth",
          },
          landmarks: [
            {
              id: "outpost-kreegyr",
              name: "Outpost Kreegyr",
              kind: "Former colony",
              location: "Kurmaria (a strait between two continents)",
              desc: "Antione Kreegyr's ill-fated domed colony, overrun by the native sztata.",
            },
          ],
          source: "Nexton survey",
          lore: "Kurmaria's surface is covered in dense jungles and forests that are home to a variety of unique and dangerous species, including the neek, sztata, and knokth. The planet experiences high temperatures throughout the day, with an average of 98°F, and somewhat cooler temperatures at night, averaging around 77°F. The humidity on Kurmaria is consistently high, with an average of 74%, which is near unbearable for humankind. The planet also experiences frequent tropical storms and hurricanes, causing devastating damage to the environment and massive changes within an ecosystem.\n\nOutpost Kreegyr was a prospective colony on Kurmaria that was established prematurely by Antione Kreegyr, who had rather ambitious prospects to turn Kurmaria into a 'utopia' that could rival even the core worlds. Given the planet's conditions and native fauna, that went about as well as you would expect. The outpost was located between two continents on a strait that allowed them to construct a hydroelectric facility that provided most of the power. The middle sector consisted of a series of interconnected domes that were pressurized and climate-controlled to allow humans to survive unbothered within Kurmaria's atmosphere. The outpost itself had a population of just over 1,000 people, who were mostly scientists, engineers, security, and support staff. They lived in cramped conditions, with limited resources and constant structural integrity failures that exposed the inhabitants to the hostile, humid environment outside. Despite this, the outpost was able to maintain productive resource extraction operations for several rotations before it was brutally attacked by the native sztata. The fate of the outpost remains a cautionary tale among the Nexton colonials. Although, most tend to look at this as a massive lapse in judgement by Antione, who refused to establish even a basic military presence on Kurmaria for the sake of not posing a threat.\n\nIn short, Kurmaria is a harsh and unforgiving environment that is not suitable for human habitation without significant developments and protection.",
        },
        {
          id: "reima", name: "Reima", type: "terrestrial",
          desc: "Kurmaria's far more docile neighbour, and the reason the neek are the only Kurmarian species Nexton has integrated at scale.",
          details: { "Sentient occupancy": "Neek" },
        },
        { id: "tohhma", name: "Tohhma", type: "protoplanet" },
      ],
    },
    {
      // a world with no known system yet: shown as a single dot under its own name.
      // on Nexton's northern border with FAS, north of Criffat; it was once within FAS space (placed by the user)
      id: "crothelia-sys", name: "Crothelia", x: 1238, y: 851, faction: "nexton",
      bodies: [
        {
          id: "crothelia", name: "Crothelia", type: "terrestrial", color: "#8a9a5b",
          desc: "A Nexton border world, once within FAS space, of ruins and oil-bearing trees, fought over in the War for Crothelia.",
          landmarks: [
            {
              id: "crothelian-oil-refinery",
              name: "Crothelian Oil Refinery",
              kind: "Refinery",
              location: "Crothelia (the Torn Valley)",
              desc: "A vast refinery and arms works in the Torn Valley, staffed by synthetics and feeding Nexton's military.",
              source: "Nexton internal record",
              lore: "Built among the many ruins spread across the Torn Valley, this refinery was the center stage during the War for Crothelia. The materials refined here go beyond the oils collected from the trees here, and include metals and gemstones found within the caverns deep below the planet's crust. Nonetheless, most of the resources gathered go to Nexton's military and the AEGIS program. The many weapons and tools are constructed within this large facility by the droves of synthetics working assembly lines within the mid levels.",
            },
          ],
        },
      ],
    },
    {
      // position is a placeholder on the edge of Nexton territory: move it freely
      id: "cerulea-sys", name: "Cerulea System", x: 1260, y: 868, faction: "nexton",
      desc: "A quiet system on the edge of Nexton space, where a blue moon keeps watch for pirates.",
      bodies: [
        // the star and the gas giant have no names yet
        { id: "cerulea-giant", name: "Unnamed gas giant", type: "gasgiant", color: "#7cc47a" },
        {
          id: "cerulea", name: "Cerulea", type: "moon", orbits: "cerulea-giant", color: "#3fa9e0",
          desc: "A blue-forested frontier moon: Nexton's fuel stop, relay and customs post on the edge of its space.",
          details: {
            "Type": "Moon",
            "Function": "Fueling depot; Communications relay; Immigration & customs",
            "Region": "Nexton Territory",
            "Sentient occupancy": "Human",
          },
          source: "Nexton survey",
          lore: "Vibrant blue foliage covers the entirety of Cerulea's terrestrial surface. The numerous craters dotted across the surface are small and usually filled with water. Cerulea's water must be filtered as the water is poisonous to non-native organisms due to the sediments in the soil. There's an impressive array of underground biomes occupied by bioluminescent fauna. Most of which are docile and small compared to humans.\n\nSitting just on the edge of Nexton space, the Cerulea system isn't frequented often. But Nexton maintains a steady occupancy on the moon in case a band of pirates decide to have a go at any nearby inhabited planets.",
        },
      ],
    },
    {
      // system Wexis (only Wexis III is known so far). Near the centre of FAS territory, per the user
      id: "wexis", name: "Wexis", x: 1252, y: 839, faction: "fas",
      bodies: [
        {
          id: "wexis-iii", name: "Wexis III", type: "terrestrial", color: "#b48ad0",
          landmarks: [
            { id: "the-spire", name: "The Spire", kind: "Superweapon", location: "Wexis III", desc: "A vast energy weapon built to fire from either end. It has never been used, and no one knows if it works." },
          ],
          desc: "A Federation mining world of amethyst spice geysers and energy crystals, crowned by a never-fired superweapon: the Spire.",
          details: {
            "Type": "Planet",
            "Function": "Mining; Military Training; Housing",
            "Region": "Federation Territory",
            "Sentient occupancy": "Melting pot",
          },
          source: "Nexton intelligence assessment",
          lore: "Before federalization, Wexis was a small mining planet renowned for its salts and amethyst spice geysers. The discovery of small crystals yielding disproportionately large amounts of energy beneath the planet's crust sparked the interest in many within nearby federal worlds and gave rise to the Wexis Mining Guild. The use of these crystals in new energy weapons proved useful in the Onthrall war efforts, causing the Federation to establish a military presence on the world for easier access and defense of an essential resource.\n\nThe spire, as it's now known, was developed with a large energy weapon in mind that could unleash devastating power out of each end. It is unknown whether the superweapon is operational as it has never been used. With the Onthralls slowly inching the frontlines closer and closer to the Cantarthian pass, the day in which the spire is used draws ever closer.",
        },
      ],
    },
    {
      // position is a placeholder near the Nexton border: move it freely
      id: "ovar", name: "Ovar", x: 1241, y: 846, faction: "fas",
      bodies: [
        {
          id: "ovar", name: "Ovar", type: "terrestrial", color: "#9cc27a",
          landmarks: [
            { id: "new-hope", name: "New Hope", kind: "City", location: "Ovar", desc: "Ovar's largest settlement, named for the settlers' hope of a new beginning." },
          ],
          desc: "A once-barren world settled by human emigrants from Nexton space, now a careful spaceport and farming world.",
          details: {
            "Type": "Planet",
            "Function": "Spaceport; Trade; Food production",
            "Region": "Federation Territory",
            "Sentient occupancy": "Human",
          },
          source: "Public FAS record",
          lore: "Once a barren, uncivilized world until humans from Nexton space immigrated into FAS territory and settled on this planet, making it their new home.\n\nThe settlers have built several cities and settlements across the planet, each with its own unique culture and way of life. The largest of these settlements is called New Hope, named after the settlers' hope for a new beginning on Ovar.\n\nThe planet's ecosystem isn't diverse at all, but it's still fragile and in need of protection. The settlers have taken great care to ensure that their activities do not harm the planet's delicate balance. Having implemented sustainable practices and technology to minimize their impact on the environment.",
        },
      ],
    },
    {
      // system Sa (only Kalakra is known so far). Position is a placeholder inside Nexton territory: move it freely
      id: "sa", name: "Sa", x: 1245, y: 870, faction: "nexton",
      bodies: [
        {
          id: "kalakra", name: "Kalakra", type: "desert", color: "#c8a24e",
          landmarks: [
            { id: "koryte-mines", name: "Koryte Mines", kind: "Ruined mines", location: "Kalakra", desc: "Mines destroyed in the first battle between Nexton colonists and the Kalakrans." },
          ],
          desc: "An arid, rocky frontier world where Nexton mines and trains troops, under an uneasy truce with the native Kalakrans.",
          details: {
            "Type": "Planet",
            "Function": "Mining; Military Training; Prospective Colonization",
            "Region": "Nexton Territory",
            "Sentient occupancy": "Human; Kalakran",
            "Name origin": "From the native saying \"Ka la kra\", heard by Nexton at first contact",
          },
          sections: [
            { title: "Climate & the Haze", source: "Nexton intelligence assessment; Kalakran accounts", text: "Kalakra follows a long, elongated orbit around Sa. The heat never truly breaks, but the planet's closest pass to its star brings scorching summers that dwarf the rest of the year.\n\nEvery few years, Kalakra is swallowed by a haze of iron-rich dust that lingers for long stretches at a time. Nexton has yet to weather one since colonization. What we know comes from banded iron layers in the planet's rock, which show the cycle to be ancient and regular, and from the Kalakrans themselves, who speak of it in religious terms. Our geologists' working theory is that pressure builds within the iron-rich crust and vents every few years, though this remains unconfirmed.\n\nThe Kalakrans appear to be built for it. Their efficient oxygen transport may well be an adaptation to the haze itself, and they drink the iron-laden water it leaves behind without harm. The ravine forests are said to fall quiet while it lasts, and much of the fauna that depends on them moves on or goes dormant. Even the albino outcasts reportedly move openly during a haze, hidden by it and spared the sun. When it lifts, communities hold celebrations of their own, though these appear to be local gatherings rather than any tribe's religious observance.\n\nIts effect on our own operations is harder to predict. Particulate of this density is expected to blind sensors, disrupt communications, ground air traffic and wear down drills and vehicles. The FOB's ventilation and air-quality systems have not been tested against prolonged exposure. Command has proposed that the next haze be treated as a training opportunity, and does not currently consider protective breathing equipment a priority for personnel operating outside.\n\nHow the tribes, and the Kalakrans held in our custody, will respond when the haze next arrives is a question no one here has yet answered." },
          ],
          source: "Nexton survey",
          lore: "Kalakra is a planet with a warm, arid climate and a largely rocky and barren terrain. The planet has small pockets of foliage that are mostly dry and spiky, making them hard to consume for your average herbivore. Luckily for the fauna of Kalakra, they've evolved many adaptations to help them thrive in these harsh conditions without the need for soft, moist plant matter. Speaking of which, there are yellowish-green forests that grow within mountain ravines and hideaways, containing lush, sprawling vegetation. Likely due to the amount of underground aquifers that exist near these formations. All water on Kalakra is freshwater, and it has a green tint due to the high concentration of iron minerals, which in the oceans, contains a concentration that is lethal to ingest for humans. The rivers, streams and underground water are the safest to drink.\n\nRecently, Kalakra has been colonized by Nexton, who uses Kalakra as a mining world and created a FOB where they train their military personnel. Early on, the Kalakrans greeted Nexton colonists, which quickly escalated into a tense battle that stemmed from a fundamental clash of interests. This battle led to the destruction of the Koryte Mines and the loss of several ground units, as well as the eradication of many native towns and villages. Commander Arenreich's term has expired since, but relations remain tense between Nexton and the Kalakrans, and mining on the world has slowed down as word spread fast throughout the tribes about the battle.\n\nWhile Nexton recognizes the strategic value of Kalakra, they are also aware of the risks involved in pressing matters too aggressively. With tensions already running high, any further missteps could have serious consequences, both in terms of their relationship with the Kalakrans and the political fallout back home. As a result, Nexton has adopted a cautious approach to Kalakra, prioritizing diplomacy and negotiation over forceful action. However, their continued presence on the planet remains a source of tension, and leads to a sense of mistrust and hostility that has persisted ever since. It is unclear whether a lasting peace between Nexton and the Kalakrans can ever be achieved.",
        },
      ],
    },
    {
      // moon of an unknown planet. Position is a placeholder inside Nexton territory: move it freely
      id: "criffat-sys", name: "Criffat", x: 1238, y: 855, faction: "nexton",
      bodies: [
        {
          id: "criffat", name: "Criffat", type: "moon", color: "#c9a27e",
          landmarks: [
            { id: "criffat-research-station", name: "Criffat Research Station", kind: "Research station", location: "Criffat", desc: "Catalogues the wildlife of nearby systems, and disinfects criffati crustaceans before export." },
          ],
          desc: "A hot, storm-scoured research moon of boiling springs and hollow crustacean spires, and a source of off-world seafood.",
          details: {
            "Type": "Moon",
            "Function": "Research Colony; Food production",
            "Region": "Nexton Territory",
            "Sentient occupancy": "Human",
          },
          source: "Nexton survey",
          lore: "Criffat is a warm, barren world with sparse pockets of water and a unique ecosystem of crustacean organisms. The planet is subject to intense dust storms that can last for several days, covering the skies and making it difficult to breathe. Criffat's terrain is rugged and rocky with shallow canyons and short cliffs, with springs that can reach temperatures of up to 238°F in the summertime, suggesting that the planet has some geothermal activity. There are also massive conical structures on the planet that project out of the ground like spires. These structures are hollow and are believed to be the shells of a now extinct species of megafauna crustacean, which now act as homes for smaller organisms.\n\nThe research station on Criffat is used to study nearby systems and their planets' fauna and flora in order to officially register them within their respective taxon. Nexton as a corporation naturally doesn't care about the environments of the creatures' homeworlds, however, Admiral Kiegan personally assigned the researchers stationed on Criffat responsible for maintaining the wildlife within the nearby systems.\n\nThe criffati crustaceans are also shipped off-world to be used in many dishes within Nexton territories. However they must be disinfected at the research facility before being shipped off since natural pathogens that thrive on Criffat are known to be harmful to humans. Boiling the meat doesn't work as Criffat's boiling waters have allowed the pathogens to develop a resistance.",
        },
      ],
    },
    {
      // Wild Space, just outside the FAS border above Morgas (placed by the user)
      id: "site-3e", name: "Catastrophe Site 3E", x: 1281, y: 805,
      desc: "A shattered system beyond the FAS border, opposite Nexton, centred on a cold ball of energy of unknown origin.",
      bodies: [
        { id: "site-3e-core", name: "Unknown energy mass", type: "sun", color: "#bfe8ff", notable: false },
        {
          id: "zebulon", name: "Zebulon", type: "terrestrial", color: "#8a6f7e",
          desc: "A hazardous world torn apart from the inside, circling a cold ball of energy no one can explain.",
          details: {
            "Type": "Planet",
            "Function": "N/A",
            "Region": "Wild Space",
            "Sentient occupancy": "*Selph*",
          },
          source: "Nexton survey",
          lore: "Not much is known about Zebulon prior to the catastrophe, or even about the catastrophe itself. What's clear is that Zebulon is now a hazardous world that was torn apart from the inside. Catastrophe Site 3E is located on the far side of the FAS border, opposite Nexton. It's close to the territory of the Automatons, but they aren't suspected to be occupying the world. In the center of the system rests a massive ball of energy, of unknown origin. It isn't radioactive, but it's exceptionally cold. Perhaps a sort of negative energy? Whatever this specific case may be, we here within Nexton are puzzled about what exactly Zebulon represents.",
        },
      ],
    },
    {
      // Wild Space, just beyond Nexton's southern border (placed by the user)
      id: "seraphos-sys", name: "Seraphos", x: 1248, y: 889,
      desc: "A lone dwarf star in Celta's southern belt, with the ruined world Seraphos locked to it.",
      bodies: [
        { id: "seraphos-star", name: "Unnamed dwarf star", type: "sun", color: "#ffb36b" },
        {
          id: "seraphos", name: "Seraphos", type: "terrestrial", color: "#d08a52",
          landmarks: [
            { id: "seraphia", name: "Seraphia", kind: "Ancient city", source: "Nexton field expedition", location: "Seraphos (centre of the bright hemisphere)", desc: "The vast dead city of the winged Seraphites, still guarded by tireless automaton-like sentinels.", lore: "The central city on Seraphos. From the outside, it may look desolate, devoid of life. And in many ways, it is. But after conducting many expeditions to chart and map out the city (which we have yet to cover in its entirety), Seraphite culture, architecture, and technology are proving to be something worth further study. The primary and largest city, dubbed 'Seraphia' by our teams, spans approximately 1 million square kilometers. The architecture, despite looking rather primitive, showcases signs of meticulous design and construction. This paired with the size of the known civilization itself suggests the Seraphites were a highly organized and developed society, capable of large-scale urban planning and implementation.\n\nThe citadel is a central focal point, an impressive 5 kilometers tall. It exhibits signs of advanced engineering far beyond our current understanding. Even in its deteriorated state, the citadel emits a residual energy pulsation. It's apparent the structure was of high importance to the Seraphites. We can only postulate its true purpose for now, but the energy suggests some form of advanced, possibly self-sustaining, power source. We hypothesize that the citadel functioned as a governmental, religious, or scientific center, possibly a combination of these.\n\nThere is no evidence of war, however, there are automaton-like entities that are incredibly well-preserved. They actively engage any organism entering the city, seeming to be following a pre-determined directive to protect the city, or perhaps a failsafe response activated in the face of an impending apocalypse. This level of technology and engineering is far superior to our own, as even our finest androids break down after a decade without proper maintenance. Perhaps being powered by the citadel? We have yet to fully chart the city, so all hypotheses will remain just that until further evidence is concluded.\n\nWe've encountered the remains of what we believe to be Seraphites. The mummified bodies present a humanoid figure but with noticeable differences. Notably, skeletal wings are attached to their backs, granting an uncanny resemblance to the mythological Seraphs from our own legends. These beings were not human, but the parallels are difficult to ignore. The bodies appear to have been preserved in a state of desperation – some found holding onto each other, others clutching artifacts or gathered around what looks like primitive, makeshift shelters. Their fate was inevitable, and all that's left are bleak husks to remind us of who they once were." },
            { id: "seraphite-citadel", name: "The Citadel", kind: "Ancient ruin", location: "Seraphia, Seraphos", desc: "A 5-kilometre derelict citadel at the heart of a vast ruined city. It still pulses with residual energy." },
          ],
          desc: "A tidally locked ruin-world: a sun-scorched desert with a vast dead city on one face, glowing forests in endless night on the other.",
          details: {
            "Type": "Planet",
            "Function": "N/A",
            "Region": "Wild Space",
            "Sentient occupancy": "N/A",
          },
          source: "Nexton field expedition",
          lore: "A hostile planet located within the southern belt of Celta, tidally locked to its dwarf star. The bright hemisphere of the planet is a vast, sun-scorched desert, where temperatures can soar up to 134°F. Its flat, arid plains are occasionally interrupted by the crumbling ruins of an ancient civilization, now no more than monolithic echoes of a past long gone. But within the direct center of this hemisphere lies the supermassive ancient city ruins, covering approximately 1 million square kilometers, with the derelict citadel at its heart. The citadel reaches an impressive height of 5 kilometers, attributed to the lower gravity of the bright hemisphere, which is about 0.85 times that of Patria. The dwarf star creates an arid environment where only a select few life forms can survive. Wild, fiery winds whip up dust storms that can sweep even our heaviest hauler vessel off of the ground, that is if the pelting beads of sand don't disintegrate it in the process. The aftermath of these storms creates the best shade you'll find on the bright side if you manage to survive the initial storm itself. The dense shroud of dust blots out the sunlight and turns the day into a hellish twilight.\n\nThe dark hemisphere, as you could guess, is covered in perpetual darkness that provides a much cooler climate. A massive percentage of this hemisphere is covered in dense forests usually swathed by a ghostly mist created by the condensation of the moist air. The flora has evolved to survive without sunlight, and the eerie glow of their luminescence provides the only source of illumination. The fauna has adapted to the eternal night, evolving bioluminescence as well that complements unique patterns and anatomical structures.\n\nOur findings suggest that the event which caused Seraphos to become tidally locked to its star led to the decline of the ancient civilization that once inhabited it. Their remnants leave behind bleak stories of their struggle to survive a dying world. And mysteriously, the citadel still pulses with residual energy. We've yet to discover the purpose of the citadel but it's clear that this structure was greatly significant to the culture of the ancient Seraphites.",
        },
      ],
    },
    {
      // western side of FAS territory, at the end of the Cantarthian Pass (position set with the user)
      id: "cantor-sys", name: "Cantor", x: 1230, y: 838, faction: "fas",
      desc: "A young near-white star with a single world, Cantor, and its four moons.",
      bodies: [
        { id: "cantor-star", name: "Unnamed young star", type: "sun", color: "#f2f6ff" },
        {
          id: "cantor", name: "Cantor", type: "terrestrial", color: "#d98fb0",
          desc: "A guarded Federation forge-world of twenty continents and a pink ocean, home of the treeko.",
          details: {
            "Type": "Planet",
            "Function": "Weapon manufacturing; Ship manufacturing; Cultivation of goods",
            "Region": "Federation Territory",
            "Sentient occupancy": "Treeko; Lothlirian; Aurren",
            "Day": "30.90 hours",
            "Year": "420 days",
          },
          source: "Nexton intelligence assessment",
          lore: "Cantor, the lone planet of its system, is home to a diverse array of fauna and foliage, as well as the sentient treeko species. Here, a single day lasts 30.90 hours and a year lasts 420 days. Cantor is made up of twenty continents, most separated by a pink ocean. Four moons orbit the planet and the planet itself orbits a young near-white star.\n\nThere are seven known primary facilities dedicated to providing resources to the Federation and its systems. Each of which is fitted with accommodations for active staff and dummy farms where cloned organisms are used as test subjects for the various experiments that take place there.\n\nDue to its importance, Cantor has a capital ship and a high concentration of Federation battleships within orbit, as well as instant support from the Wexis grand army due to its proximity to the Cantor system.",
        },
        { id: "cantor-moon-1", name: "Unnamed moon", type: "moon", orbits: "cantor", unnamed: true },
        { id: "cantor-moon-2", name: "Unnamed moon", type: "moon", orbits: "cantor", unnamed: true },
        { id: "cantor-moon-3", name: "Unnamed moon", type: "moon", orbits: "cantor", unnamed: true },
        { id: "cantor-moon-4", name: "Unnamed moon", type: "moon", orbits: "cantor", unnamed: true },
      ],
    },
    {
      // system Velder (only Pannahine is known so far), on the outskirts of Nexton territory. Position is a placeholder: move it freely
      id: "velder", name: "Velder System", x: 1233, y: 861, faction: "nexton",
      bodies: [
        {
          id: "pannahine", name: "Pannahine", type: "terrestrial", color: "#5f9e5a",
          desc: "A temperate world of millennium-old Epoch Oaks, prized for their wood but laced with too much argon for a colony.",
          details: {
            "Type": "Planet",
            "Function": "Timber Harvesting; Research Facilities",
            "Region": "Nexton Territory",
            "Sentient occupancy": "Humans; Veldans",
          },
          source: "Nexton survey",
          lore: "Pannahine lies within the Velder System on the outskirts of Nexton Territory. It is known for its colossal, millennium-old trees called 'Epoch Oaks' that all support unique ecosystems. On paper, Pannahine seems perfect for colonization, with its temperate climate and resource rich landscapes, but it falls short due to its high levels of atmospheric Argon. While breathable to an extent, long-term exposure could pose serious health risks to humans, rendering it unsuitable for the development of a colony of ours.\n\nPannahine is a planet rich in timber, with wood from its gargantuan trees being highly sought after for various reasons. Epoch Oaks, home to unique rainforest-like ecosystems and several native settlements, take millennia to mature. These trees serve as the cradle of life on Pannahine. Each tree houses rainforest-like biomes within its branches and massive trunk, using a natural irrigation system that, conveniently, is replenished by the consistent rainfall. These trees shelter not only an array of fauna and flora but also support one to four native villages each. The epoch wood is exceptional in its color, texture, and durability. Qualities that make it a prized commodity within the Celta Galaxy. Its non-renewable nature, due to the trees' slow growth rate, only enhances its allure which has led to Nexton's protection of the planet, guarding the trees from pirates and other unsavory opportunists.\n\nThe world unfortunately has become ground zero for several battles in the past. Remnants of old Nexton vehicles, mechs, and other equipment, next to by-products of Onthrall occupancy. It's a stark reminder of a time when Nexton embraced technology like no other, utilizing hyper-effective android models. It wasn't until the great dying when Nexton introduced the AEGIS program, which aimed to put an end to the overuse of resource-heavy military equipment and androids.",
        },
      ],
    },
    {
      // system Mossot (only Mossot is known so far), at the centre of Nexton territory (placed by the user)
      id: "mossot-sys", name: "Mossot System", x: 1244, y: 866, faction: "nexton",
      bodies: [
        {
          id: "mossot", name: "Mossot", type: "oceanic", color: "#3fc1c9",
          desc: "Nexton's tropical paradise near the core worlds: a resort and home for the wealthy, and a testing ground for marine tech.",
          details: {
            "Type": "Planet",
            "Function": "Recreational; Residential; Marine Research",
            "Region": "Nexton Territory",
            "Sentient occupancy": "Humans",
          },
          source: "Nexton internal record",
          lore: "Mossot has risen to prominence for its tropical climate, scenic geography and proximity to the core worlds of Nexton. These three factors have culminated in Mossot growing to become one of the most desirable planets for habitation and vacationing within the collective consciousness of Nexton's citizens. Marketing by countless corporations has played a significant role in developing the planet's reputation towards this end.\n\nWhile many middle class Patrian citizens vacation to the planet on a yearly basis, an increasing number of individuals from the upper echelons of Patrian society live on Mossot permanently due to its pristine waters, flora, and fauna. This is due to the exceptionally high cost of living on the planet, as all daily necessities must be imported and waste likewise exported - as a result of the restrictive environmental protections. Additionally, the planet is Nexton's foremost testing ground for various experimental marine technologies, many of which are related to the corporation's military endeavors.",
        },
      ],
    },
    {
      // Wild Space on the Onthrall border, right on Nexton's western edge by Velder (placed by the user)
      id: "site-5c", name: "Catastrophe Site 5C", x: 1230.0, y: 863.3,
      bodies: [
        {
          id: "eidris", name: "Eidris", type: "terrestrial", color: "#8e6b4f",
          desc: "A razed, abandoned world on the Onthrall border, where Nexton, the Onthralls and the demon Eiz'kral fought over its tunnels.",
          details: {
            "Type": "Planet",
            "Function": "Former Military Objective",
            "Region": "Wild Space; Onthrall Territory Border",
            "Sentient occupancy": "Eidran",
          },
          source: "Nexton military record",
          lore: "Eidris in its natural state was an open planet predominantly covered in grasslands, savannahs and shrubs with an intricate network of tunnels beneath the planet's surface. The native species, Eidrans, would make use of these tunnels to create sprawling subterranean cities which allowed them to avoid the intense heat and dangerous predators that lived on the surface. The deposits that covered these tunnels, while worthless to the somewhat primitive Eidrans, proved valuable to Nexton upon discovery due to their malleable form and high conductivity, which would prove useful in manufacturing of electronics. Eidrans themselves were quite tribalistic in nature and extremely religious, though they lived largely in fear, blaming all the misfortunes of their dangerous planet on a malicious entity they called \"Eiz'kral\". Our analysts conclude that this collective belief manifested the entity itself, and that its presence has prevented the civilisation from making any major advancements.\n\nUnfortunately, not long after Nexton made initial contact the Onthrall arrived to claim the planet for their own. The conflict was vicious and between Nexton's orbital bombardments and the Onthrall's terraforming attempts quickly razed the exterior of the planet.\n\nA-Class AEGIS were deployed to attempt to stabilise the subterranean segments in a ground war once the Onthrall began to focus on breaching the cities beneath, and the battle became threefold when Eiz'kral was disturbed by the seismic activity the conflict generated, possessing an Eidran as his avatar and using it to emerge and attack both sides. The demon claimed myriad lives on both fronts, including a couple of A-Class AEGIS before it was bested by AEGIS operator Ryker Black.\n\nThe fallout from the battle was immense, with both parties abandoning the now useless planet, although Nexton salvaged what resources they could from Eidris' husk before departing. Many of the surviving and compliant Eidrans were evacuated and temporarily given refuge on a colonised moon where they might attempt to recover, with much of the able-bodied pledging allegiance to Nexton in some fashion when offered the prospect of revenge.\n\nDamaged beyond repair, Eidris' condition now seems terminal, and the future for its remaining abandoned people, who have since descended into total anarchy, extremely bleak.",
        },
      ],
    },
    {
      // southeast of FAS space, directly east of Nexton space (placed by the user)
      id: "cez", name: "Cez System", x: 1276, y: 868,
      desc: "Home system of Artisans, a world with an encyclopedia of its own.",
      bodies: [
        { id: "cez-star", name: "Cez", type: "sun" },
        { id: "enoch", name: "Enoch", type: "terrestrial" },
        {
          id: "artisans", name: "Artisans", type: "terrestrial", color: "#e0b872", primary: true,
          desc: "A world of two great continents, Athura and Icos, and of the peoples who share them.",
          // `site` links a world to its own website: a button in its panel opens it
          site: { url: "https://legacy-vic.github.io/artisans/index.html", label: "Open the Artisans wiki", note: "An encyclopedia of the known world", kind: "wiki" },
        },
        { id: "rhodia", name: "Rhodia", type: "protoplanet" },
        { id: "adenus", name: "Adenus", type: "terrestrial" },
        { id: "moru", name: "Moru", type: "icegiant" },
      ],
    },
  ],

  // sentient species: homeworlds are body ids; each species is listed on its homeworlds' panels
  species: [
    {
      id: "neek", name: "Neek", classification: "Reptibian", homeworlds: ["kurmaria", "reima"],
      source: "Nexton xenobiology record",
      desc: "Small, wall-climbing reptibians of Kurmaria and Reima, whose quiet canopy cities shun anything loud or flashy.",
      sections: [
        { title: "Biology", text: "This xeno-type specimen is a sentient bipedal animal hailing from both Reima and Kurmaria of the Hhhett system. Our xenobiologists here had struggled initially trying to classify these beings. It was debated whether neeks were either reptiles or amphibians but it was concluded that they blurred the line so much, a new classification was made, now being recognized officially as reptibians. Female neeks grow the largest, the tallest standing at 3'9, whereas the males don't go beyond 3'2. As you would expect, they're capable of climbing and sticking to most surfaces as well as detaching and regenerating most parts of their body. While the neek on Reima don't possess this trait, it's important to note that certain sub-species on Kurmaria are venomous and poisonous. It's believed this is due to the fact that their environmental pressures on Kurmaria are far more volatile than what's seen on Reima. Neek also have two pits on both sides of their face, positioned just in front of their eyes on their maxilla. This organ is heat-sensitive, allowing them to feel even in the dark, when their natural prey or predators are near." },
        { title: "Civilization & Culture", text: "Their civilization before our interference was surprisingly robust. On Kurmaria, they live in large cities within the canopies of the lush jungles and swamps, away from the dangers down below. On Reima, they have villages of a similar structure but they're far smaller than their Kurmarian counterparts. They also have larger settlements above and beneath the waves of freshwater rivers and lakes. Culturally, they're quite muted. No colorful parades or lively events anywhere, as being loud and flashy is looked down upon on Reima, and feared on Kurmaria. This makes sense on Kurmaria because of how frighteningly intelligent their predators are, but it presents a curious case on Reima. We believe it's a latent survival instinct dating back to their Kurmarian ancestors. Which brings us to another topic. The Reima neeks originated from Kurmaria, quite obviously, but by what means did they get from Kurmaria to Reima?" },
      ],
    },
    {
      id: "sztata", name: "Sztata", classification: "Homeothermic reptile", homeworlds: ["kurmaria"],
      source: "Nexton xenobiology record",
      desc: "Towering, four-tongued Kurmarian hunters with no apparent empathy, blamed for the fall of Outpost Kreegyr.",
      sections: [
        { title: "Biology", text: "This xeno-type specimen is another sentient bipedal animal that comes from Kurmaria of the Hhhett system. The sztata is a homeothermic reptile that lives within the jungles and forests of Kurmaria. Their tongues are forked, but instead of the typical two-pronged tongues like most recorded reptiles, they have four. Much like the neek, the sztata has nearly identical pits on their maxilla. The female sztata, much like most species on Kurmaria, are larger than the males. The tallest female was estimated to be around 8'4, but the subject was quickly lost due to her volatile nature coming into conflict with our security, her remains were not recovered. Curiously, that's a major point of conflict between human-sztata relations. They seem to lack empathy entirely, even amongst themselves. We have recorded numerous instances of female sztata outright disemboweling their mates because of petty disputes over food. Such instances cement to us that they're completely incapable of being integrated into Nexton territories, and bring about questions regarding their intelligence. We know they're sentient because of their usage of tools and ability to pass the Ollum Intelligence Test, but they're completely content with living out simple lives within the wild." },
        { title: "Civilization & Culture", text: "When the Kurmarian colony was still active, we did manage to acquire enough of an understanding about their culture. Despite not having much in the way of civilized structures, the sztata do however possess a complex and hard-to-follow hierarchy. What we know currently suggests that combat seems to be their way of life. The males respect the females in their culture as they're highly revered because of how dangerous they are. Neither party plays a role in looking after their offspring. Once they hatch, it's a matter of survival against the elements. A strange element about their culture seemed to have sparked their rage against our research base. They seemed indifferent to the presence of humans for the first eight rotations. On the ninth, a strange hiss, followed by a low vibration occurred and is thought to have originated from within the depths of the jungle. Before security could investigate any further, a horde of sztata launched a brutal attack on the base, resulting in six hundred and fifty-two missing persons and four hundred and three casualties. Thirteen made it off-world, no attempt was made to reclaim the lost colony. To many this sounds like a horror story, but to our xenobiologists this is an extraordinary case that almost seemed supernatural. What more are the sztata hiding from us, and what produced the hiss?" },
      ],
    },
    {
      id: "knokth", name: "Knokth", classification: "Homeothermic reptile", homeworlds: ["kurmaria"],
      source: "Nexton xenobiology record; neek accounts",
      desc: "Armoured, slow-moving Kurmarian watchers who sit like stones in the wild and answer to a brood mother.",
      sections: [
        { title: "Biology", text: "This xeno-type specimen is the tertiary sentient homeothermic reptile from Kurmaria of the Hhhett system. More in line with standard reptiles, the knokth are by nature slow-moving opportunists that inhabit the lowlands with the sztata. They have an armored carapace that shields the majority of their body, only excluding their limbs and bird-like neck and head. Unlike the other reptiles of Kurmaria, males don't differ much from females, both coming in at around 6'2 once fully grown. Females do however possess a brush of quills on their tail, and much like the spurs on the joints of knokth, they're venomous." },
        { title: "Civilization & Culture", text: "Given the hostile environment that Kurmaria is, it's rather surprising to see any creature living the way the knokth do. Seemingly unbothered by the hunters of the ecosystem, the knokth make their civilizations within the roots of rotting trees. Each tribe of knokth lives by way of a matriarch, walking in single-file lines to and from their root village every twilight to appeal to their brood mother. Outside of these hours, knokth spend the rest of their time in the wilds, intently observing the environment around them while they sit like immovable stones. Adorning the head of each knokth is a headdress, hastily put together by random materials they find while on their watches. They can also be seen carrying oddly shaped sticks, some of which may be decorated similarly to their headdresses." },
      ],
    },
    {
      id: "treeko", name: "Treeko", classification: "Amphibimal", homeworlds: ["cantor"],
      source: "Nexton intelligence assessment",
      desc: "Peaceful, colour-signalling amphibimals of Cantor whose living weapons arm the Federation, and whose engineers Onthrall raiders seize.",
      sections: [
        { title: "Biology", text: "The treeko are a sentient biped species that inhabits the planet Cantor within Federation territory. Their designation is amphibimals, and much like your average mammal, they're homeothermic. They possess no offensive or defensive body structures, and are extremely vulnerable to any external threats that happen upon their planet. They have various forms of communication, utilizing chromatophores in their skin to display diverse patterning on their body, using air sacs in their heads to chirp and croak, and using their mouth and lips just like humans." },
        { title: "Civilization & Culture", text: "Before being absorbed into the Federation systems, unlike most of their contemporaries, the treeko civilization was already well-off and almost capable of space exploration themselves. They faced little to no opposition from the fauna of their world, and were all the more peaceful because of it. They formed several religions and social structures over the millennia, and despite their differences, never once was violence an option. Fast forward to the present day, much has changed. Their conditional pacifism is useful to the Federation, seeing as they provide weapons, ships and goods to their patrons. Their weapons are unique, in that they're made from organic resources, such as plants and organisms. The ammunition for most of these weapons consists of trollids, or Cantor slugs. These gastropods come in various shapes and sizes and are bred specifically for each weapon make and model. As inefficient as it may sound to us Patrians, the treeko weapons are nothing to underestimate, and as expected, the Onthralls have taken notice. Many Cantorian vessels are a prime target for Onthrall scout ships, and are raided for their treeko engineers. Our intelligence suggests the subjugated treeko in question are often put to work by their slavers in hostile conditions, forced to make better weapons and ships." },
      ],
    },
    {
      id: "kalakran", name: "Kalakran", classification: "Humanoid", homeworlds: ["kalakra"],
      source: "Nexton xenobiology record",
      desc: "Horned, tailed natives of Kalakra who live in tribes divided by complexion, each worshipping its own deity.",
      sections: [
        { title: "Biology", text: "Kalakrans are humanoid in shape, with horns protruding from their cranium that vary in size, shape, and number; reflective eyes, which are an adaptation to the shaded ravines and caverns their ancestors called home; long, thin prehensile tails, and pointed ears. Their skin colors vary from region to region, with the most abundant skin colors being red and orange, followed by yellow, beige/peach, blue/teal, and brown/black (with albino and melanistic specimens being exceptionally rare). Albino Kalakrans are outcast from civilization, being hunted down anytime they're spotted which forces them to take on a reclusive lifestyle. Due to the intense heat Kalakra endures year round, many of the fauna have adapted to the scorching summers and the Kalakrans are no exception. Having relied on the iron-rich waters of Kalakra since the dawn of time, Kalakrans have evolved many adaptations through the generations such as being able to ingest the toxic waters without filtration, efficient oxygen transport, infection resistance, improved healing, durable bones, and increased muscle mass." },
        { title: "Civilization & Culture", text: "The Kalakrans have a diverse range of complexions, however strangely, or not so much, they segregate themselves based on their complexions. Each tribe has its own set of laws and social structures, all having an individual who they worship as a deity. The red Kalakrans worship a young, child princess who goes by the name 'Ta'. But this child has evidently been a child for as long as the natives of Kalakra can remember. A being that simply refuses to age. Despite the tribes all being very segregated, there seems to be very little tendency for violence, and they each trade and commune with one another commonly. The Kalakrans have a holiday called 'Hos Tas Ra' which takes place in large craters, where a stage is set and a play is performed, detailing the deities bringing about the separation of the tribes long ago. Although the term 'Kalakran' is used to describe the species as a whole, the Kalakrans themselves have unique names for individuals with a specific complexion.\n\nRed = Ta Be, Orange = Ha Be, Yellow = Hae Be, Beige = Ko Be, Peach = Korr Be, Blue = Iet Be, Teal = Iete Be, Brown = Yi Be, Black = I Be." },
      ],
    },
    {
      id: "eidran", name: "Eidran", classification: "Humanoid", homeworlds: ["eidris"],
      source: "Nexton internal record",
      desc: "A dwindling, faith-driven people from ruined Eidris, sheltered by Nexton and sworn to fight the Onthralls.",
      sections: [
        { title: "Biology", text: "Eidrans possess very deep, guttural voices but are otherwise not too physically different from Patrians. This relative lack of any unique traits stunts their opportunities within Nexton compared to more specialized species, but their allegiance to Nexton is still worth the manpower and serves as good representation to spectators. They require less oxygen intake than humans however, which means in the future they could be good for scouting less breathable atmospheres." },
        { title: "Civilization & Culture", text: "Eidrans are few in number following the destruction of their planet during Nexton's conflict with the Onthrall. They're a faith-driven tribalistic species which has left Nexton unsure of how much work would be required to integrate them into their core society. In the wake of their way of life being destroyed in such a short time coupled with being exposed to the wider galaxy, many of their customs and ways have lost a lot of meaning to them, leaving them in an age of uncertainty.\n\nMany have pledged their allegiance to Nexton in exchange for being evacuated to sanctuary and being offered the opportunity to aid in the effort against the Onthrall in revenge, not shrewd enough to realize that Nexton arrived to exploit their home world too. Much of their tribal ways have started to already shift to become more democratic in the face of the rapidly advancing galaxy around them, with the indoctrinated chieftains coming together to form a crude council to better coordinate with their Nexton stewards.\n\nThey are a timid people by nature, but loyal and willing to face adversity if it means the survival of their people. Whether they have what it takes to survive in a universe full of terrors remains to be seen." },
      ],
    },
  ],
  lanes: [],
  phenomena: [
    {
      // a winding route: `path` is a list of [x, y] points (drawn as a smooth curve), `width` its breadth
      id: "cantarthian-pass", name: "Cantarthian Pass", kind: "Passage", color: "#9fe3ff", width: 3,
      path: [[1256,824], [1263,829], [1263,837], [1257,843], [1249,845], [1243,840], [1239,834], [1234,833], [1231,837]],
      desc: "A winding route through Federation space, from Pem Prime past Wexis III and around to Cantor.",
    },
  ],
};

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
      name: "Federation of Allied Systems", short: "FAS", color: "#e8b04b", aka: ["FAS"],
      desc: "The largest known political entity in the Collision: an ancient federation ruled, in practice, by its five founding states.",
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
          lore: "A political body and military force consisting of the founding member states of the Federation, colloquially known as the Pentarchy. It wields unchecked legislative power across the FAS, due to its capacity to veto and pass any laws on the basis of security. It typically operates beyond this parameter, however, and weighs in on most matters concerning the FAS—typically at the expense of other FAS member states. It commands the greatest military power in Federation space, organized under an executor of their choosing, due to the collective wealth of its members facilitating robust investment in their combative capabilities.",
        },
        {
          id: "fdf",
          name: "Federal Defense Force",
          aka: ["FSC Military Branch"],
          parent: "fsc",
          desc: "The Federation's armed forces: vast, yet far too small for the territory they must guard.",
          lore: "The armed forces at the forefront of the Federation's security and defense. Commanded by a executor who reports directly to the FSC, it is principally responsible for maintaining order across key territories of the FAS, such as the Pentarchy, and strategic locations of interest. It is a vast force, but still far too small relative to the size of the Federation, leaving large swathes of territory vulnerable to lawlessness, particularly on the border.\n\nFormerly known as the FSC Military Branch.",
        },
        {
          id: "senate",
          name: "Federal Senate",
          seat: "pem-prime",
          desc: "One senator from every member state: long on ideals, short on passed bills.",
          lore: "A law-making body consisting of one senator from every member state, headquartered on Pem Prime. These officials can be handpicked by local government or elected by their citizens. It aims to standardize policy across the FAS and empower member states to voice their concerns. Despite the ideals it champions, the Senate is largely ineffective: it seldom passes any bills and the few that do are typically blocked by the Security Commission. Despite these shortcomings, all member states value its existence, even the Pentarchy (if only for the impression of legitimacy).",
        },
        {
          id: "fara",
          name: "Federal Advanced Research Agency",
          aka: ["FARA"],
          desc: "Once devoted to civil advancement, now the Pentarchy's covert engine of unchecked projects.",
          lore: "Formerly an agency devoted to civil advancement across the Federation, it was co-opted by the Pentarchy to covertly develop and implement new technologies to aid the Federation's security interests. With little to no oversight and unfettered jurisdiction across the Federation, the agency has grown exponentially in scale. It is involved in countless projects across FAS territory—many of which have become increasingly problematic. These projects vary from bio-mechanical monstrosities to engineering feats encompassing entire planets.",
        },
        {
          id: "fpa",
          name: "Federal Prison Authority",
          aka: ["FPA"],
          seat: "morgas",
          desc: "The federal agency behind Morgas, the penal world, run in practice by private corporations.",
          lore: "The Federal Prison Authority (FPA) is an agency established by the Federal Senate to oversee the administration and operation of Morgas as the Federation's designated penal world. Its jurisdiction is limited to signatories of the corresponding federal legislation, which permits participating member states to transfer convicted individuals to its facilities. Participation is voluntary and primarily employed by less developed member states lacking the resources or infrastructure to maintain extensive domestic prison systems.\n\nAlthough ostensibly a federal institution, the FPA is predominantly administered by a consortium of private corporations. These companies operate the vast majority of Morgas's penal facilities and exercise considerable influence over agency policy, making the FPA little more than a public-facing framework for what is effectively an entirely privatized industry.\n\nThe Pentarchy themselves remain outside its jurisdiction, maintaining their own correctional facilities on their respective worlds, regulated by stringent legislature. Nevertheless, their corporations are among the principal beneficiaries of the agency and its operations, enjoying both preferential access to federal contracts and remarkably generous terms as part of them.\n\nSome attempts have been made to overhaul the FPA and rectify its corruption, however, intensive corporate lobbying has largely thwarted these efforts. But the popularity of a distant planet where prisoners are sent to rot cannot be understated.",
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
          lore:
            "The home planet and crown jewel of Nexton. Patria is constantly in an unstable balance between the recovery of its natural state and the aggressive pollution that came with Nexton's hyper-industrialization. The planet used to be in a far more dire condition, although some degree of recovery was attainable after the FAS shared more sophisticated energy sources with the then-nascent conglomerate. Much of the planet is urbanized and contained within the few megacities that can cover huge chunks of a continent at a time, though there are patches of less-touched land where nature is still given free reign - albeit much of the fauna and flora being permanently altered as a consequence of Nexton's activities. This has meant that venturing into the wilderness is extremely dangerous, so more rural populations are uncommon and seem to be slowly decreasing with each passing generation.\n\n" +
            "Patria has one of the densest populations of any Nexton planet with a very large proportion of that populace hailing from other worlds. The contrast between poverty and wealth is extreme here, meaning quality of life can differ wildly depending on who you ask. It's rare that the less fortunate can acquire the means to leave however, creating a sort of trap. Many seek to enlist in military service in order to venture out into the cosmos as a result.\n\n" +
            "It's said that there's secrets buried within the depths of Patria, secrets that betray the origins of the ancient planet, though aside from the absolute top of Nexton's hierarchy, nobody is any the wiser of this.",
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
          lore: "Nerum is a small ice moon furthest away from the other two core planets. Nerum is used primarily for mining and resource extraction, but there are cities here as well. The mines run deep within the planet, even going as far as the core, much like the mines on Patria. Odine is found here deep within the planets crust, much like on Patria, but there are rare small crystals that form more and more the deeper you go. These crystals are believed to be the same crystals found on Wexis III, but unfortunately for Nexton, there isn't nearly enough on Nerum to provide the same amount of firepower acquired on Wexis.\n\nThe cities are still cyberpunk in design, but with a steampunk flare. Each building requires its own dedicated heat supply and the many machines and generators sprinkled around the city compliment this. The cities themselves are dug into circular man-made craters left over from unsuccessful quarries. This is to minimize exposure to the harsh winds on the planets surface. The humans here still retain many of their visual traits from Patria but are much more resistant to the cold, and even have a much easier time building muscle. The wildlife on Nerum consists of an entirely crustacean ecosystem, all of which inhabit the caves.",
        },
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
          // notable places on or around this world; `org` links an institution
          landmarks: [
            {
              id: "senate-centre",
              name: "Federal Senate Centre",
              kind: "Megastructure",
              org: "senate",
              location: "Pem Prime (surface)",
              desc: "A tower piercing the sky, crowned by the chamber hall where the Senate casts its votes.",
              lore: "The greatest megastructure on Pem Prime's surface, it is a massive tower piercing the sky, and at its zenith, stands the chamber hall. This great atrium extends into the tower below and is responsible for hosting the many functions of the Federal Senate, but most importantly, its votes. A manicured garden and plaza extends around the tower's top, with ample landing pads for authorized senators to dock at. The structure is connected with the planet-wide monorail network, and principally, to the many political official accommodations situated in proximity, facilitating the daily commute. Its lower levels host senate offices, meeting rooms, additional accommodation, and stations for other government affiliated staff.",
            },
            {
              id: "pem-space-port",
              name: "Pem Space Port",
              kind: "Space Port",
              location: "Pem Prime (ocean)",
              desc: "The capital's gateway, its hangars sunk beneath the ocean and entered through the waterfalls.",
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
              lore: "Situated in orbit of Pem Prime, it is the stage for the commission's upper brass, specifically, the heads of government for each member of the Pentarchy, to meet and discuss various concerns regarding the Federation. Even among the core worlds and Pem Prime itself, it is considered heavily guarded.",
            }
          ],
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
          lore: "Morgas is an inhospitable desert planet situated in the outer reaches of Federation territory, far removed from any systems of note. It serves as the Federation's designated prison world, housing criminals ranging from the most heinous offenders convicted by the Federal Security Commission, to petty offenders transferred into its custody by member states governments.\n\nNaturally, as the Federation's only publicly acknowledged penal world, it accommodates a vast and diverse prison population, drawn from nearly every planet under the FAS. To meet this demand, countless penitentiaries are scattered across its surface, each tailored to the particular needs and security requirements of its inmates. Almost all of these facilities are privately operated, predominantly by companies originating from the Pentarchy.\n\nForced labor is commonplace throughout Morgas's prisons. Inmates rotate tirelessly between unskilled manufacturing and subterranean mining, from extracting rare minerals found in relative abundance beneath the planet's surface, to developing hardware that is shipped all across FAS territory, including to the Pentarchy itself. The FPA's shoddy excuse for this inhumane practice justifies it as a form of rehabilitation that builds character, lazily tied together with the promise of sentence reductions. In practice, these seldom materialize.\n\nFor the corporations operating on Morgas, the arrangement is immensely lucrative, particularly when supplemented by clandestine dealings with corrupt officials from unscrupulous member states, who use the facilities to quietly dispose of political dissidents and other inconvenient individuals.\n\nBesides its isolation, Morgas was selected for its unforgiving environmental conditions, which make escape exceedingly difficult, if not impossible. However, these same conditions also make topside development suboptimal, therefore, most facilities and infrastructure is buried deep beneath the surface.",
        },
      ],
    },
    {
      // position is a placeholder inside Nexton territory: move it freely
      id: "hhhett", name: "Hhhett System", x: 1236, y: 858, faction: "nexton",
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
          lore: "Kurmaria's surface is covered in dense jungles and forests that are home to a variety of unique and dangerous species, including the neek, sztata, and knokth. The planet experiences high temperatures throughout the day, with an average of 98°F, and somewhat cooler temperatures at night, averaging around 77°F. The humidity on Kurmaria is consistently high, with an average of 74%, which is near unbearable for humankind. The planet also experiences frequent tropical storms and hurricanes, causing devastating damage to the environment and massive changes within an ecosystem.\n\nOutpost Kreegyr was a prospective colony on Kurmaria that was established prematurely by Antione Kreegyr, who had rather ambitious prospects to turn Kurmaria into a 'utopia' that could rival even the core worlds. Given the planet's conditions and native fauna, that went about as well as you would expect. The outpost was located between two continents on a strait that allowed them to construct a hydroelectric facility that provided most of the power. The middle sector consisted of a series of interconnected domes that were pressurized and climate-controlled to allow humans to survive unbothered within Kurmaria's atmosphere. The outpost itself had a population of around 500 people, who were mostly scientists, engineers, security, and support staff. They lived in cramped conditions, with limited resources and constant structural integrity failures that exposed the inhabitants to the hostile, humid environment outside. Despite this, the outpost was able to maintain productive resource extraction operations for several rotations before it was brutally attacked by the native sztata. The fate of the outpost remains a cautionary tale among the Nexton colonials. Although, most tend to look at this as a massive lapse in judgement by Antione, who refused to establish even a basic military presence on Kurmaria for the sake of not posing a threat.\n\nIn short, Kurmaria is a harsh and unforgiving environment that is not suitable for human habitation without significant developments and protection.",
        },
        { id: "reima", name: "Reima", type: "terrestrial" },
        { id: "tohhma", name: "Tohhma", type: "protoplanet" },
      ],
    },
    {
      // a world with no known system yet: shown as a single dot under its own name.
      // position is a placeholder inside Nexton territory: move it freely
      id: "crothelia-sys", name: "Crothelia", x: 1254, y: 874, faction: "nexton",
      bodies: [
        {
          id: "crothelia", name: "Crothelia", type: "terrestrial", color: "#8a9a5b",
          desc: "A Nexton world of ruins and oil-bearing trees, fought over in the War for Crothelia.",
          landmarks: [
            {
              id: "crothelian-oil-refinery",
              name: "Crothelian Oil Refinery",
              kind: "Refinery",
              location: "Crothelia (the Torn Valley)",
              desc: "A vast refinery and arms works in the Torn Valley, staffed by synthetics and feeding Nexton's military.",
              lore: "Built among the many ruins spread across the Torn Valley, this refinery was the center stage during the War for Crothelia. The materials refined here go beyond the oils collected from the trees here, and include metals and gemstones found within the caverns deep below the planets crust. Nonetheless, most of the resources gathered go to Nexton's military and the AEGIS program. The many weapons and tools are constructed within this large facility by the droves of synthetics working assembly lines within the mid levels.",
            },
          ],
        },
      ],
    },
    {
      // position is a placeholder on the edge of Nexton territory: move it freely
      id: "cerulea-sys", name: "Cerulea System", x: 1243, y: 877, faction: "nexton",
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
          lore: "Vibrant blue foliage covers the entirety of Cerulea's terrestrial surface. The numerous craters dotted across the surface are small and usually filled with water. Cerulea's water must be filtered as the water is poisonous to non-native organisms due to the sediments in the soil. There's an impressive array of underground biomes occupied by bioluminescent fauna. Most of which are docile and small compared to humans.\n\nSitting just on the edge of Nexton space, the Cerulea system isn't frequented often. But Nexton maintains a steady occupancy on the moon in case a band of pirates decide to have a go at any nearby inhabited planets.",
        },
      ],
    },
  ],

  lanes: [],
  phenomena: [],
};

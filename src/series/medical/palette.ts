import { colors } from "../../theme";

/**
 * Series-only medical illustration palette harmonized with `#F7F8F4` paper
 * and `#17211C` obsidian ink. Consistent top-left lighting throughout.
 */
export const medicalPalette = {
  // Canvas & ink (mirrored from canonical theme tokens)
  paper: colors.paper,
  ink: colors.ink,
  inkMuted: colors.muted,
  inkHairline: "rgba(23, 33, 28, 0.26)",
  inkSoftLine: "rgba(23, 33, 28, 0.14)",

  // Myocardium (deep cardiac muscle red + highlight + shadow + fiber accents)
  myocardiumHighlight: "#D24B54",
  myocardiumBase: "#A5242E",
  myocardiumMid: "#891A23",
  myocardiumShadow: "#580F16",
  myocardiumFiberLight: "rgba(255, 224, 220, 0.17)",
  myocardiumFiberDark: "rgba(52, 7, 11, 0.24)",
  endocardium: "#CC5B64",
  epicardium: "#BD3F48",

  // Great vessels & coronary vasculature
  arterialHighlight: "#F47368",
  arterialRed: "#D72B2E",
  arterialShadow: "#811319",
  aortaHighlight: "#EB6A67",
  aortaRed: "#C92A33",
  aortaShadow: "#73131A",
  venousHighlight: "#7D80C4",
  venousBluePurple: "#4B4E8A",
  venousShadow: "#2A2C54",

  // Epicardial fat & atherosclerotic plaque
  epicardialFatHighlight: "#FCE697",
  epicardialFat: "#EFC54E",
  epicardialFatShadow: "#C29224",

  plaqueLipidHighlight: "#F9DE7E",
  plaqueLipid: "#E6B535",
  plaqueLipidShadow: "#AE7D18",
  cholesterolCleft: "rgba(255, 250, 232, 0.68)",

  fibrousCapHighlight: "#FFF9EE",
  fibrousCap: "#F3E6CE",
  fibrousCapShadow: "#CEB996",

  // Arterial wall layers
  adventitiaHighlight: "#F3E3D7",
  adventitia: "#E4CEBF",
  adventitiaShadow: "#C4A795",
  adventitiaFiber: "rgba(136, 98, 76, 0.26)",

  mediaHighlight: "#DE898D",
  media: "#C46368",
  mediaShadow: "#913E44",
  mediaFiber: "rgba(110, 32, 38, 0.22)",

  intima: "#EBB1A7",
  endothelium: "#F5CEC7",
  lumenHighlight: "#7A1F27",
  lumenBg: "#5A1219",
  lumenDeep: "#38090D",

  // Cells, lipids & thrombus
  ldlHighlight: "#FFF199",
  ldlParticle: "#F3C026",
  ldlRim: "#B4800C",

  macrophageHighlight: "#FFFFFF",
  macrophage: "#EAEFF7",
  macrophageShadow: "#B6C2D9",
  macrophageNucleus: "#7888B2",

  foamCellHighlight: "#FDF2BE",
  foamCell: "#F3DC86",
  foamCellRim: "#BE9B3C",

  plateletHighlight: "#F2EAFD",
  platelet: "#D7C6F0",
  plateletShadow: "#957CC0",

  fibrinHighlight: "#FFFDF7",
  fibrin: "#F6ECD7",
  fibrinShadow: "#D1C09E",

  rbcHighlight: "#F3645F",
  rbc: "#D4242A",
  rbcCore: "#871016",
  rbcShadow: "#5E080C",

  thrombusHighlight: "#8E1B28",
  thrombusCore: "#5E0E18",
  thrombusDeep: "#36070D",

  // Ischemia & necrosis progression
  ischemicHighlight: "#A3829E",
  ischemicViolet: "#7C5A77",
  ischemicShadow: "#4D3249",

  necroticHighlight: "#9E999E",
  necroticGrey: "#7D787D",
  necroticShadow: "#4E4A4E",

  // Interventional hardware (guidewire, balloon, stent)
  steelHighlight: "#F4F8FB",
  steel: "#B6C2CC",
  steelShadow: "#5B6873",

  balloonHighlight: "rgba(232, 247, 255, 0.84)",
  balloonBlue: "rgba(110, 190, 244, 0.56)",
  balloonRim: "#429AD8",
  catheterShaft: "#4B6D86",

  // Symptom pulse & clinical accents
  symptomRed: "#E62E2D",
  symptomSoft: "rgba(230, 46, 45, 0.24)",
  highlightGlow: "#FFD700",

  // Upgraded cardiac shading, veins & rim highlights
  myocardiumRim: "rgba(255, 230, 222, 0.42)",
  arterialSpecular: "#FFB6AC",
  coronaryVeinHighlight: "#8E9BD4",
  coronaryVein: "#515E96",
  coronaryVeinShadow: "#2E3663",

  // BodyScan porcelain/clay figure, bone, lungs & X-ray tint
  clayHighlight: "#F6F0E9",
  clayBase: "#E7DDD1",
  clayMid: "#D4C7B7",
  clayShadow: "#B6A695",
  clayCrevice: "#8F7E6F",
  clayRim: "rgba(255, 252, 248, 0.72)",
  clayOutline: "rgba(96, 82, 70, 0.32)",

  boneHighlight: "#F7F3EA",
  boneBase: "#E4DCC6",
  boneShadow: "#B8A98E",
  cartilageHighlight: "#DFE9E6",
  cartilage: "#BDCCC9",
  cartilageShadow: "#8C9F9D",

  lungHighlight: "#F5C4C9",
  lungBase: "#DF929C",
  lungShadow: "#AE5A68",
  lungBronchus: "rgba(138, 58, 72, 0.36)",

  xraySkin: "rgba(148, 214, 232, 0.22)",
  xraySkinEdge: "#56B4D0",
  xrayBoneHighlight: "#E4FAFF",
  xrayBoneBase: "#7AD0E8",
  xrayBoneShadow: "#2A728B",
  xrayLungHighlight: "#7CD6EC",
  xrayLungBase: "#3A8EA8",
  xrayLungDeep: "#1A4D64",
  xrayScanCore: "#E8FEFF",
  xrayScanBeam: "#5EEAD4",
  xrayScanGlow: "#22B8D8",

  heartWarmGlow: "#FF9F43",
  heartPulseCore: "#FFD76A",
} as const;

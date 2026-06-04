/** Public folder images — served from / at runtime */
export const images = {
  background: "/background.jpg",
  extinguisher: "/extinguisher.jpg",
  types: "/types.jpg",
  usage: "/usage.jpg",
} as const;

/** Team photos in /Team/ — use JPEG/JPG only (HEIC is not supported in browsers) */
export const teamPhotos = {
  cyusaDelin: "/Team/Cyusa Delin.jpeg",
  cyomoroEdourd: "/Team/Stephen Curry.jpg",
  muhetoAngel: "/Team/download.jpg",
} as const;

export const trustedBrands = [
  { name: "Northline", tagline: "Facilities", gradient: "from-slate-700 to-slate-900", monogram: "NL" },
  { name: "Stackform", tagline: "Operations", gradient: "from-primary-500 to-primary-700", monogram: "SF" },
  { name: "Meridian", tagline: "Healthcare", gradient: "from-emerald-500 to-emerald-700", monogram: "MH" },
  { name: "Clearpath", tagline: "Compliance", gradient: "from-amber-500 to-orange-600", monogram: "CP" },
  { name: "Vertex Labs", tagline: "Safety Tech", gradient: "from-violet-500 to-purple-700", monogram: "VL" },
  { name: "TZW LTD", tagline: "Fire Safety", gradient: "from-red-500 to-red-700", monogram: "TZ" },
] as const;

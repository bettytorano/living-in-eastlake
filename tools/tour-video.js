// Structured data (VideoObject) for Betty's "Eastlake Full Tour" YouTube video.
// tools/seo.js adds it to every page whose PAGES entry has `video: true`.
const SITE = "https://sellingeastlake.com";
const ID = "GBlqY4H-Oec";

const CHAPTERS = [
  [0, "Eastlake, 20 minutes from downtown San Diego"],
  [24, "Eastlake history"],
  [56, "The lake and the Beach Club"],
  [77, "Eastlake schools"],
  [101, "Golf, parks, and the outdoors"],
  [135, "Shopping and the commute (SR-125)"],
  [156, "Eastlake's 7 neighborhoods"],
  [173, "Eastlake Hills"],
  [225, "Eastlake Shores"],
  [266, "Eastlake Greens"],
  [310, "Eastlake Trails"],
  [359, "Trails North"],
  [383, "The Woods"],
  [426, "Eastlake Vistas"],
  [463, "Eastlake's 3 master HOAs"],
  [491, "Mello-Roos"],
  [510, "My first question: lake or golf?"],
  [526, "Let's talk"],
];
const LENGTH = 546;

module.exports = {
  "@type": "VideoObject",
  "@id": `${SITE}/#eastlake-full-tour-video`,
  name: "Living in Eastlake, Chula Vista: All 7 Neighborhoods Compared (San Diego Full Tour)",
  description: "Betty Torano, an Eastlake resident since 1987, tours all 7 Eastlake neighborhoods in Chula Vista: Eastlake Hills, Eastlake Shores, Eastlake Greens, Eastlake Trails, Trails North, The Woods and Eastlake Vistas, plus the lake, schools, parks, the three master HOAs and Mello-Roos.",
  thumbnailUrl: `https://i.ytimg.com/vi/${ID}/hqdefault.jpg`,
  uploadDate: "2026-12-18",
  duration: "PT9M6S",
  embedUrl: `https://www.youtube.com/embed/${ID}`,
  url: `https://www.youtube.com/watch?v=${ID}`,
  inLanguage: "en-US",
  author: { "@id": `${SITE}/#betty` },
  hasPart: CHAPTERS.map(([start, name], i) => ({
    "@type": "Clip",
    name,
    startOffset: start,
    endOffset: CHAPTERS[i + 1] ? CHAPTERS[i + 1][0] : LENGTH,
    url: `https://www.youtube.com/watch?v=${ID}&t=${start}s`,
  })),
};

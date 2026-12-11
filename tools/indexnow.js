// Tell Bing (and other IndexNow search engines) which pages changed.
// Run after a push goes live:  node tools/indexnow.js            (all pages in sitemap.xml)
//                              node tools/indexnow.js /about /eastlake-market-report
const fs = require("fs");
const KEY = "f7a1a6c73eae166709f2a9cf495d43cc";
const HOST = "sellingeastlake.com";
let urls = process.argv.slice(2).map((p) => "https://" + HOST + (p.startsWith("/") ? p : "/" + p));
if (!urls.length) urls = [...fs.readFileSync(__dirname + "/../sitemap.xml", "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: "https://" + HOST + "/" + KEY + ".txt", urlList: urls }),
}).then((r) => console.log("IndexNow:", r.status, r.statusText, "-", urls.length, "URLs"));

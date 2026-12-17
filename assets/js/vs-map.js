// Eastlake vs. Otay Ranch map (Leaflet + OpenStreetMap tiles). Pins are approximate.
var VS_PLACES = [
  { n: "Eastlake Shores & the lake", c: "el", d: "left", lat: 32.6525, lng: -116.9765 },
  { n: "Eastlake Hills", c: "el", d: "left", lat: 32.6575, lng: -116.9835 },
  { n: "Eastlake High School", c: "el", d: "left", lat: 32.6444, lng: -116.9663 },
  { n: "Enagic Golf Club", c: "el", d: "bottom", lat: 32.6420, lng: -116.9595 },
  { n: "The Woods", c: "el", lat: 32.6556, lng: -116.9450 },
  { n: "Eastlake Greens", c: "el", lat: 32.6345, lng: -116.9579 },
  { n: "Eastlake Trails", c: "el", lat: 32.6445, lng: -116.9498 },
  { n: "Eastlake Trails North", c: "el", d: "left", lat: 32.6500, lng: -116.9512 },
  { n: "Eastlake Vistas", c: "el", lat: 32.6392, lng: -116.9425 },
  { n: "Eastlake Middle School", c: "el", d: "left", lat: 32.6544, lng: -116.9480 },
  { n: "Chula Vista Elite Athlete Training Center", c: "el", lat: 32.6303, lng: -116.9372 },
  { n: "Otay Ranch Town Center", c: "or", lat: 32.6240, lng: -116.9675 },
  { n: "Millenia", c: "or", lat: 32.6176, lng: -116.9640 },
  { n: "Windingwalk", c: "or", d: "top", lat: 32.6265, lng: -116.9531 },
  { n: "Otay Ranch High School", c: "or", lat: 32.6205, lng: -116.9906 },
  { n: "Olympian High School", c: "or", lat: 32.6090, lng: -116.9731 },
  { n: "Heritage (Village 1)", c: "or", d: "left", lat: 32.6238, lng: -116.9972 },
  { n: "Escaya", c: "or", lat: 32.5979, lng: -116.9986 },
  { n: "C\u00f4ta Vera", c: "or", lat: 32.6042, lng: -116.9793 },
  { n: "Montecito", c: "or", lat: 32.6132, lng: -116.9934 },
  { n: "Lomas Verdes", c: "or", lat: 32.6316, lng: -116.9839 }
];
document.addEventListener("DOMContentLoaded", function () {
  var el = document.getElementById("vs-map");
  if (!el || typeof L === "undefined") return;
  var map = L.map(el, { zoomSnap: 0.25, scrollWheelZoom: false, dragging: !L.Browser.mobile, tap: !L.Browser.mobile });
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19, detectRetina: true,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  var wide = el.clientWidth >= 700;
  var pts = [];
  VS_PLACES.forEach(function (p) {
    var m = L.circleMarker([p.lat, p.lng], {
      radius: 8, weight: 3, color: "#fff", fillOpacity: 1,
      fillColor: p.c === "el" ? "#3670bd" : "#c9973f"
    }).addTo(map);
    if (wide) {
      m.bindTooltip(p.n, { permanent: true, direction: p.d || "right", offset: { left: [-8, 0], top: [0, -8], bottom: [0, 8] }[p.d] || [8, 0], className: "vs-tip vs-tip-" + p.c });
    } else {
      m.bindPopup(p.n, { closeButton: false, offset: [0, -4] });
    }
    pts.push([p.lat, p.lng]);
  });
  map.fitBounds(pts, { padding: [24, 24] });
});

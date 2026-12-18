// Adds search-engine structured data (JSON-LD), FAQ sections and the sitemap.
// Run from the site folder after editing pages:  node tools/seo.js
// It only rewrites the parts between <!-- schema:start/end --> and <!-- faq:start/end -->.

const fs = require("fs");
const path = require("path");

const SITE = "https://sellingeastlake.com";
const TOUR_VIDEO = require("./tour-video"); // Eastlake Full Tour (YouTube)
const REVIEWED = "2026-10-08"; // bump when pages are reviewed
const ROOT = path.join(__dirname, "..");

const agent = {
  "@type": "RealEstateAgent",
  "@id": `${SITE}/#agent`,
  name: "Betty Torano, REALTOR®",
  url: `${SITE}/`,
  telephone: "+1-619-851-6028",
  email: "betty.torano@exprealty.com",
  image: `${SITE}/assets/img/betty-torano.png`,
  description: "Eastlake, Chula Vista real estate agent and Eastlake resident since 1987, helping sellers, buyers and investors in Eastlake and throughout San Diego County.",
  address: { "@type": "PostalAddress", streetAddress: "10620 Treena St", addressLocality: "San Diego", addressRegion: "CA", postalCode: "92131", addressCountry: "US" },
  areaServed: [
    { "@type": "Place", name: "Eastlake, Chula Vista, CA" },
    { "@type": "City", name: "Chula Vista, CA" },
    { "@type": "AdministrativeArea", name: "San Diego County, CA" }
  ],
  parentOrganization: { "@type": "Organization", name: "eXp Realty of Southern California, Inc." },
  employee: { "@id": `${SITE}/#betty` },
  sameAs: ["https://www.instagram.com/bettytorano/", "https://www.facebook.com/BettyToranoRealtor/", "https://www.tiktok.com/@bettytoranorealtor", "https://www.youtube.com/@bettytoranorealtor", "https://bettytorano.com/"]
};

const person = {
  "@type": "Person",
  "@id": `${SITE}/#betty`,
  name: "Betty Torano",
  jobTitle: "REALTOR®",
  worksFor: { "@id": `${SITE}/#agent` },
  homeLocation: { "@type": "Place", name: "Eastlake, Chula Vista, CA" },
  memberOf: [
    { "@type": "Organization", name: "Chula Vista Woman's Club" },
    { "@type": "Organization", name: "The Institute for Luxury Home Marketing" }
  ],
  award: ["PSAR R.E.A.L. Award, Top 10% of San Diego County REALTORS® (2024)", "PSAR R.E.A.L. Award, Top 10% of San Diego County REALTORS® (2020)", "PSAR R.E.A.L. Award, Top 5% of San Diego County REALTORS® (2019)", "Circle of Excellence Award, SDAR (2019)"],
  alumniOf: { "@type": "CollegeOrUniversity", name: "San Diego State University" },
  knowsAbout: ["Eastlake, Chula Vista real estate", "Mello-Roos and HOAs", "Interior decor and home staging", "Seniors real estate", "Probate and trust sales", "Real estate digital marketing"],
  hasCredential: [
    { "@type": "EducationalOccupationalCredential", credentialCategory: "license", name: "California DRE License #01922296", recognizedBy: { "@type": "GovernmentOrganization", name: "California Department of Real Estate" } },
    { "@type": "EducationalOccupationalCredential", credentialCategory: "designation", name: "Seniors Real Estate Specialist® (SRES®)", recognizedBy: { "@type": "Organization", name: "National Association of REALTORS®" } },
    { "@type": "EducationalOccupationalCredential", credentialCategory: "designation", name: "Master Certified Negotiation Expert (MCNE®)", recognizedBy: { "@type": "Organization", name: "Real Estate Negotiation Institute" } },
    { "@type": "EducationalOccupationalCredential", credentialCategory: "certificate", name: "Probate & Trust Certification", recognizedBy: { "@type": "Organization", name: "California Association of REALTORS®" } }
  ],
  sameAs: ["https://www.instagram.com/bettytorano/", "https://www.facebook.com/BettyToranoRealtor/", "https://www.tiktok.com/@bettytoranorealtor", "https://www.youtube.com/@bettytoranorealtor"]
};

const website = { "@type": "WebSite", "@id": `${SITE}/#website`, name: "Living in Eastlake", url: `${SITE}/`, publisher: { "@id": `${SITE}/#agent` }, inLanguage: "en-US" };

const NEIGHBORHOODS = [
  ["Eastlake Hills", "eastlake-hills", "Eastlake I"],
  ["Eastlake Shores", "eastlake-shores", "Eastlake I"],
  ["Eastlake Greens", "eastlake-greens", "Eastlake II"],
  ["Eastlake Trails", "eastlake-trails", "Eastlake III"],
  ["Eastlake Trails North", "eastlake-trails-north", "Eastlake III"],
  ["The Woods", "the-woods", "Eastlake III"],
  ["Eastlake Vistas", "eastlake-vistas", "Eastlake III"]
];

// FAQ answers: HTML allowed (links); the schema copy is stripped to text.
const FAQ = {
  "neighborhoods.html": [
    ["What neighborhoods are in Eastlake, Chula Vista?", "Eastlake's residential neighborhoods are Eastlake Hills, Eastlake Shores, Eastlake Greens, Eastlake Trails, Eastlake Trails North, The Woods and Eastlake Vistas. The community also includes the Eastlake Village Center and Business Center."],
    ["How many HOAs does Eastlake have?", "Three master associations. Eastlake I covers the Shores and Hills, Eastlake II covers the Greens, and Eastlake III covers the Trails, Trails North, Vistas and the Woods. Many homes also belong to a smaller sub-association, so always ask for the total monthly dues."],
    ["Do all Eastlake neighborhoods pay Mello-Roos?", "No. It depends on the parcel. Some original neighborhoods have paid off their school Mello-Roos, while city open space maintenance charges, which are assessments rather than Mello-Roos, are designed to continue. See my <a href=\"/mello-roos-eastlake\">Mello-Roos in Eastlake guide</a> for how to check any home."],
    ["Which school districts serve Eastlake?", "Eastlake is served by the Chula Vista Elementary School District for elementary grades and the Sweetwater Union High School District for middle and high school. Boundaries can change, so confirm the assigned schools for a specific address with each district."],
    ["Where can I see homes for sale in a specific Eastlake neighborhood?", "Each neighborhood section on this page has a \"See homes for sale\" button with current listings, or you can <a href=\"https://bettytorano.com/neighborhood/158384753/eastlake\" rel=\"noopener\">search all Eastlake homes</a>."]
  ],
  "relocation-guide.html": [
    ["How far is Eastlake from downtown San Diego?", "About 16 miles, roughly a 20 to 25 minute drive without traffic via State Route 125 and State Route 54 or Interstate 805. Weekday rush hour can add a lot, so test your commute at the time you would actually drive it."],
    ["How far is Eastlake from the San Diego military bases?", "Without traffic, Naval Base San Diego is about 20 minutes away, Naval Amphibious Base Coronado and MCAS Miramar about 30 minutes, Naval Air Station North Island about 30 to 35 minutes, and Camp Pendleton about an hour. Morning traffic can add 15 to 30 minutes or more."],
    ["Can I use a VA loan to buy in Eastlake?", "Yes. With full VA entitlement there is no VA loan limit, so many buyers purchase with no down payment. Condos and townhomes must be in a VA-approved project, and lenders count HOA dues and Mello-Roos in your monthly budget, so confirm those early."],
    ["Can I buy a home in Eastlake before I move to San Diego?", "Yes. I tour homes with out-of-town buyers by live video, and offers, disclosures and most escrow paperwork are signed electronically. Escrow often takes about 30 to 45 days."],
    ["What should I budget for besides the mortgage?", "Property tax (a base of 1% of the purchase price plus local charges), HOA dues for the master association and any sub-association, Mello-Roos or other special taxes if the home has them, and homeowners insurance."],
    ["Which school districts serve Eastlake?", "The Chula Vista Elementary School District for grades K–6 and the Sweetwater Union High School District for grades 7–12. Boundaries can change, so confirm the assigned schools for a specific address with each district."]
  ],
  "buyers-guide.html": [
    ["Does every Eastlake home have Mello-Roos?", "No. Whether a home pays Mello-Roos, and how much, depends on the parcel and when it was built. Check the property tax bill for special tax lines. My <a href=\"/mello-roos-eastlake\">Mello-Roos in Eastlake guide</a> walks through it step by step."],
    ["Does Mello-Roos go up when I buy a resale home?", "No. Mello-Roos is set by each district’s formula, often per home or by square footage, not by the price you pay. Your base property tax is reassessed when you buy, but Mello-Roos stays with the home through every sale. It changes only by any annual increase the district allows, until the tax ends."],
    ["Are HOA dues and Mello-Roos the same thing?", "No. HOA dues are billed by your association and pay for common areas and amenities. Mello-Roos is a special tax collected on your county property tax bill that pays for schools, infrastructure or ongoing public maintenance."],
    ["How do I find the HOA dues for an Eastlake home?", "Before you make an offer, ask your agent to confirm the monthly dues for the master association and any sub-association, added together. Once you're in escrow, the seller provides the full HOA documents (Civil Code §4525), which you can review during your contingency period."],
    ["When did the Eastlake schools open?", "EastLake Elementary opened in 1989, Eastlake High School in 1992, Olympic View Elementary in 1995, Arroyo Vista Charter School in 1999, EastLake Middle School in 2003 (about 16 years after the first residents moved in) and Salt Creek Elementary in 2004."],
    ["Can you help me compare the total monthly cost of two Eastlake homes?", "Yes. I'll line up price, HOA dues, Mello-Roos and other special taxes, and estimated property tax side by side so you can compare the real monthly cost. <a href=\"#ask\">Send me your question</a>."]
  ],
  "about.html": [
    ["How long has Betty Torano lived in Eastlake?", "Since 1987. Betty and her husband moved to Eastlake Hills when Eastlake was brand new, raised their family there, and have lived there ever since. She has called Chula Vista home since she was ten."],
    ["What areas does Betty Torano serve?", "Betty specializes in Eastlake, Chula Vista, including Eastlake Hills, Shores, Greens, Trails, Trails North, The Woods and Vistas, and also helps buyers and sellers throughout San Diego County."],
    ["Does Betty help with downsizing, probate or trust sales?", "Yes. Betty is a Seniors Real Estate Specialist® (SRES®) and holds the C.A.R. Probate & Trust Certification, so she can help longtime owners plan a move and work alongside attorneys and trustees on estate and trust sales."],
    ["How can I contact Betty Torano?", "Call 619-851-6028, email betty.torano@exprealty.com, or request a free home value on this site. Betty is a REALTOR® with eXp Realty of Southern California, CA DRE #01922296."]
  ],
  "life-in-eastlake.html": [
    ["What is there to do in Eastlake, Chula Vista?", "Each of Eastlake's three HOAs has its own amenities for its residents. Eastlake I (Hills and Shores) has the Beach Club, the lagoon and paddleboats, and the walking path around the Eastlake lake is open to everyone. Eastlake II (Greens) has the Tennis & Swim Club, Dolphin Beach and Augusta Park. Eastlake III (Trails, Trails North, The Woods and Vistas) has the Creekside and Woods clubhouses and Eastlake Pond. Open to everyone nearby are the Enagic Golf Club, Eastlake Little League, Mountain Hawk Park, the Otay Lakes, Mother Miguel Mountain, the Elite Athlete Training Center, Sesame Place San Diego and the North Island Credit Union Amphitheatre."],
    ["Is Eastlake close to the Otay Lakes?", "Yes. The Lower Otay Reservoir sits on Eastlake's eastern edge, near Eastlake Vistas, The Woods and Mountain Hawk Park, with fishing, boating, picnics and trails."],
    ["Where do Eastlake residents shop?", "Most everyday shopping is at the Eastlake Village Center, Eastlake Village Marketplace and Village Walk at Eastlake. Otay Ranch Town Center, an outdoor mall with dining and a movie theater, is just south."],
    ["How far is Eastlake from Downtown San Diego?", "Downtown San Diego is about 16 miles from Eastlake, roughly a 20 to 25 minute drive without traffic via State Route 125 and State Route 54 or Interstate 805. San Diego International Airport is about 18 miles away. Allow extra time during weekday rush hours."],
    ["What is the closest beach to Eastlake?", "Imperial Beach is the closest ocean beach, about 14 miles away, or roughly a 20 to 25 minute drive. Coronado Beach is about 17 miles away, roughly 25 to 30 minutes. For the bay, the Chula Vista Bayfront and its parks, marina and waterfront walking paths are about 10 miles away, roughly 15 to 20 minutes. Drive times are approximate and vary with traffic."],
    ["Do Eastlake HOAs include amenities?", "Yes. Each of Eastlake's three HOAs has its own amenities for residents, such as the Beach Club in Eastlake I, the Tennis & Swim Club in Eastlake II and the Creekside and Woods clubhouses in Eastlake III. See the Eastlake HOAs and amenities guide on this site to compare them."]
  ],
  "sellers-guide.html": [
    ["How do I find out what my Eastlake home is worth?", "Request a free home value. I prepare it personally using recent Eastlake sales near you, and I account for things online estimates miss, like views, upgrades, HOA and Mello-Roos status."],
    ["What documents do Eastlake sellers need?", "Every seller completes the standard California disclosures, including the Transfer Disclosure Statement (TDS) and Seller Property Questionnaire (SPQ), which I give you when we list so your answers are ready before escrow. Eastlake sellers also usually need HOA documents for the Eastlake I, II or III association (Civil Code §4525) and the Notice of Special Tax for any Mello-Roos district on the home (Civil Code §1102.6b)."],
    ["Should I stage my Eastlake home before selling?", "In most cases, yes. Staged homes photograph better and help buyers picture themselves living there. With my background in interior decor and staging homes for agents, I'll tell you exactly what's worth doing and what isn't."],
    ["Do you help with senior moves and probate or trust sales?", "Yes. I'm a Seniors Real Estate Specialist® (SRES®) and hold the C.A.R. Probate & Trust Certification, so I can help with downsizing, estate and trust sales alongside your attorney or trustee."],
    ["How long does it take to sell a home in Eastlake?", "It depends on price, condition and the market at the time. I'll share current Eastlake days-on-market data for homes like yours when we talk about your plan."]
  ],
  "home-value.html": [
    ["Is the Eastlake home value report really free?", "Yes. It's free, private and there is no obligation to list or sell."],
    ["How is this different from an online estimate?", "Online estimates can't see your upgrades, your view or your lot, and they don't know whether your neighborhood still pays Mello-Roos. I prepare your report personally using recent Eastlake sales near you."],
    ["How long does it take?", "I review every request personally and usually reply within one business day."],
    ["Do I have to be ready to sell?", "Not at all. Many homeowners just want to know where they stand, for refinancing, planning a move or simple curiosity."]
  ],
  "mello-roos-eastlake.html": [
    ["Does Eastlake have Mello-Roos?", "Yes. Mello-Roos taxes come from Community Facilities Districts (CFDs). In Eastlake these include Sweetwater Union High School District's CFD No. 1 (Eastlake), which funds school facilities, and the City of Chula Vista's CFD 07M, a maintenance district for the Woods and Vistas. Some original neighborhoods have paid off their school Mello-Roos. Separately, the city's Open Space District 101 (Eastlake Maintenance District #1) is an assessment district, not Mello-Roos, even though the county lists it with the CFD charges. Which ones apply depends on the exact parcel."],
    ["Do older Eastlake neighborhoods still pay Mello-Roos?", "Some original neighborhoods have paid off their school Mello-Roos. My Eastlake Hills home paid it for 25 years and then it ended. You may still see a small city open space maintenance assessment on the bill. That is not Mello-Roos, and it is designed to continue permanently."],
    ["What is EASTLK MAINT #1 on my Eastlake property tax bill?", "It is the City of Chula Vista's Eastlake Maintenance District #1 (Open Space District 101), which pays for open space and parkway landscaping, irrigation and lighting in Eastlake Hills, Eastlake Shores, the Village Center, the Business Center and the northern portion of Eastlake Greens. The \"ZN\" letter is your zone. The county may list it with the CFD charges, but it is a city maintenance assessment, not a Mello-Roos tax."],
    ["How do I find out if a home has Mello-Roos?", "Look up the property tax bill at sdttc.com, find the special tax and assessment lines, and call the agency listed for each one to ask the current amount and end date. Buyers should also watch for the Notice of Special Tax, which usually arrives during escrow with the seller’s other disclosures."],
    ["Is Mello-Roos the same as HOA dues?", "No. Mello-Roos is a special tax on your county property tax bill. HOA dues are billed separately by your association."],
    ["Does Mello-Roos go up when I buy a resale home?", "No. Mello-Roos is set by each district’s formula, often per home or by square footage, not by the price you pay. Your base property tax is reassessed when you buy, but Mello-Roos stays with the home through every sale. It changes only by any annual increase the district allows, until the tax ends."],
    ["Will Mello-Roos increase every year?", "It can. Many districts allow a set annual increase, and City of Chula Vista open space assessment increases are capped at the lower of two published inflation measures unless property owners approve more. Ask the agency for the formula for your district."],
    ["Do sellers have to disclose Mello-Roos?", "Yes. California Civil Code §1102.6b requires sellers to make a good-faith effort to get the Notice of Special Tax from each agency that levies a Mello-Roos tax on the home and give it to the buyer. It usually arrives during escrow with the seller’s other disclosures."]
  ]
};

// Per-page schema details
const PAGES = {
  "index.html":            { url: "/",                  type: "WebPage",        crumbs: [], video: true },
  "neighborhoods.html":    { url: "/neighborhoods",     type: "CollectionPage", crumbs: [["Neighborhoods", "/neighborhoods"]], places: true, video: true },
  "buyers-guide.html":     { url: "/buyers-guide",      type: "WebPage",        crumbs: [["Buyer's Guide", "/buyers-guide"]] },
  "relocation-guide.html": { url: "/relocation-guide", type: "Article",       crumbs: [["Buyer's Guide", "/buyers-guide"], ["Relocation Guide", "/relocation-guide"]], published: "2026-11-07" },
  "sellers-guide.html":    { url: "/sellers-guide",     type: "WebPage",        crumbs: [["Seller's Guide", "/sellers-guide"]] },
  "home-value.html":       { url: "/home-value",        type: "WebPage",        crumbs: [["Home Value", "/home-value"]] },
  "life-in-eastlake.html": { url: "/life-in-eastlake",  type: "WebPage",        crumbs: [["Life in Eastlake", "/life-in-eastlake"]] },
  "eastlake-history.html": { url: "/eastlake-history",  type: "WebPage",        crumbs: [["Eastlake History", "/eastlake-history"]] },
  "mello-roos-eastlake.html": { url: "/mello-roos-eastlake", type: "Article",   crumbs: [["Buyer's Guide", "/buyers-guide"], ["Mello-Roos in Eastlake", "/mello-roos-eastlake"]], published: "2026-10-08" },
  "about.html":            { url: "/about",             type: "ProfilePage",    crumbs: [["About Betty", "/about"]] },
  "contact.html":          { url: "/contact",           type: "ContactPage",    crumbs: [["Contact Betty", "/contact"]] },
  "blog.html":             { url: "/blog",              type: "CollectionPage", crumbs: [["Blog", "/blog"]] },
  "photo-credits.html":    { url: "/photo-credits",     type: "WebPage",        crumbs: [["Photo Credits", "/photo-credits"]] },
  "blog/when-vons-opened-in-eastlake.html": { url: "/blog/when-vons-opened-in-eastlake", type: "Article", crumbs: [["Blog", "/blog"], ["Can you imagine Eastlake without a grocery store?", "/blog/when-vons-opened-in-eastlake"]], published: "2026-10-22" },
  "blog/eastlake-before-the-125-freeway.html": { url: "/blog/eastlake-before-the-125-freeway", type: "Article", crumbs: [["Blog", "/blog"], ["Eastlake existed for 20 years before the SR-125 opened", "/blog/eastlake-before-the-125-freeway"]], published: "2026-10-16" },
  "blog/top-chula-vista-neighborhoods-parks-schools.html": { url: "/blog/top-chula-vista-neighborhoods-parks-schools", type: "Article", crumbs: [["Blog", "/blog"], ["Top 5 Chula Vista neighborhoods for parks and schools", "/blog/top-chula-vista-neighborhoods-parks-schools"]], published: "2026-10-12" },
  "blog/living-in-eastlake-trails.html": { url: "/blog/living-in-eastlake-trails", type: "Article", crumbs: [["Blog", "/blog"], ["Living in Eastlake Trails and Trails North", "/blog/living-in-eastlake-trails"]], published: "2026-10-11" },
  "blog/living-in-the-woods-eastlake.html": { url: "/blog/living-in-the-woods-eastlake", type: "Article", crumbs: [["Blog", "/blog"], ["Living in The Woods at Eastlake: hillside views and clubhouse life", "/blog/living-in-the-woods-eastlake"]], published: "2026-10-11" },
  "blog/living-in-eastlake-vistas.html": { url: "/blog/living-in-eastlake-vistas", type: "Article", crumbs: [["Blog", "/blog"], ["Living in Eastlake Vistas: views, parks and the Otay Lakes", "/blog/living-in-eastlake-vistas"]], published: "2026-10-11" },
  "blog/living-in-eastlake-greens.html": { url: "/blog/living-in-eastlake-greens", type: "Article", crumbs: [["Blog", "/blog"], ["Living in Eastlake Greens: golf course views and club life", "/blog/living-in-eastlake-greens"]], published: "2026-10-11" },
  "blog/eastlake-schools-history.html": { url: "/blog/eastlake-schools-history", type: "Article", crumbs: [["Blog", "/blog"], ["The homes came first, then the schools", "/blog/eastlake-schools-history"]], published: "2026-09-26" },
  "blog/first-eastlake-home-132000.html": { url: "/blog/first-eastlake-home-132000", type: "Article", crumbs: [["Blog", "/blog"], ["Our first Eastlake home: $132,000 at a 10.25% interest rate", "/blog/first-eastlake-home-132000"]], published: "2026-09-19" },
  "blog/camping-out-for-eastlake-homes.html": { url: "/blog/camping-out-for-eastlake-homes", type: "Article", crumbs: [["Blog", "/blog"], ["Would you camp out overnight to buy a home? Eastlake buyers did", "/blog/camping-out-for-eastlake-homes"]], published: "2026-09-12" },
  "blog/eastlake-neighborhoods-no-mello-roos.html": { url: "/blog/eastlake-neighborhoods-no-mello-roos", type: "Article", crumbs: [["Blog", "/blog"], ["Which Eastlake neighborhoods have no Mello-Roos?", "/blog/eastlake-neighborhoods-no-mello-roos"]], published: "2026-08-24" },
  "blog/mistakes-selling-home-eastlake.html": { url: "/blog/mistakes-selling-home-eastlake", type: "Article", crumbs: [["Blog", "/blog"], ["The biggest mistakes homeowners make when selling in Eastlake", "/blog/mistakes-selling-home-eastlake"]], published: "2026-08-23" },
  "blog/hoa-fees-mello-roos-selling-eastlake.html": { url: "/blog/hoa-fees-mello-roos-selling-eastlake", type: "Article", crumbs: [["Blog", "/blog"], ["How HOA fees and Mello-Roos affect selling a home in Eastlake", "/blog/hoa-fees-mello-roos-selling-eastlake"]], published: "2026-08-21" },
  "blog/is-now-a-good-time-to-sell-chula-vista.html": { url: "/blog/is-now-a-good-time-to-sell-chula-vista", type: "Article", crumbs: [["Blog", "/blog"], ["Is now a good time to sell a home in Chula Vista?", "/blog/is-now-a-good-time-to-sell-chula-vista"]], published: "2026-08-18" },
  "blog/living-in-eastlake-shores.html": { url: "/blog/living-in-eastlake-shores", type: "Article", crumbs: [["Blog", "/blog"], ["Living in Eastlake Shores: lake living in an original Eastlake neighborhood", "/blog/living-in-eastlake-shores"]], published: "2026-03-27" },
  "blog/living-in-eastlake-hills.html": { url: "/blog/living-in-eastlake-hills", type: "Article", crumbs: [["Blog", "/blog"], ["Living in Eastlake Hills: where Eastlake's story began", "/blog/living-in-eastlake-hills"]], published: "2026-03-17" },
  "blog/eastlake-hoas-and-amenities.html": { url: "/blog/eastlake-hoas-and-amenities", type: "Article", crumbs: [["Blog", "/blog"], ["A complete guide to the Eastlake HOAs and amenities", "/blog/eastlake-hoas-and-amenities"]], published: "2025-12-10" },
  "blog/ultimate-guide-living-in-eastlake.html": { url: "/blog/ultimate-guide-living-in-eastlake", type: "Article", crumbs: [["Blog", "/blog"], ["The ultimate guide to living in Eastlake", "/blog/ultimate-guide-living-in-eastlake"]], published: "2025-12-09" },
  "blog/eastlake-little-league-history.html": { url: "/blog/eastlake-little-league-history", type: "Article", crumbs: [["Blog", "/blog"], ["The history of Eastlake Little League", "/blog/eastlake-little-league-history"]], published: "2025-12-08" },
  "blog/san-diego-country-club-chula-vista.html": { url: "/blog/san-diego-country-club-chula-vista", type: "Article", crumbs: [["Blog", "/blog"], ["A hidden gem in Chula Vista: the historic San Diego Country Club", "/blog/san-diego-country-club-chula-vista"]], published: "2025-11-17" },
  "privacy.html":          { url: "/privacy",           type: "WebPage",        crumbs: [["Privacy Policy", "/privacy"]] },
  "terms.html":            { url: "/terms",             type: "WebPage",        crumbs: [["Terms of Service", "/terms"]] }
};

const strip = s => s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const write = (f, s) => fs.writeFileSync(path.join(ROOT, f), s);

function replaceBlock(html, name, content) {
  const re = new RegExp(`<!-- ${name}:start -->[\\s\\S]*?<!-- ${name}:end -->`);
  const block = `<!-- ${name}:start -->\n${content}\n<!-- ${name}:end -->`;
  return re.test(html) ? html.replace(re, block) : null;
}

for (const [file, cfg] of Object.entries(PAGES)) {
  let html = read(file);
  const title = strip((html.match(/<title>([^<]*)<\/title>/) || [])[1] || "");
  const description = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "";
  const pageUrl = SITE + cfg.url;

  const page = {
    "@type": cfg.type,
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: title,
    description,
    isPartOf: { "@id": `${SITE}/#website` },
    about: { "@type": "Place", name: "Eastlake, Chula Vista, CA" },
    dateModified: REVIEWED,
    inLanguage: "en-US"
  };
  if (cfg.type === "Article") {
    Object.assign(page, {
      headline: strip((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || title),
      datePublished: cfg.published,
      author: { "@id": `${SITE}/#betty` },
      publisher: { "@id": `${SITE}/#agent` },
      mainEntityOfPage: pageUrl
    });
  }
  if (cfg.type === "ProfilePage") page.mainEntity = { "@id": `${SITE}/#betty` };
  if (cfg.crumbs.length) page.breadcrumb = { "@id": `${pageUrl}#breadcrumb` };

  const graph = [agent, person, website, page];
  if (cfg.crumbs.length) {
    graph.push({
      "@type": "BreadcrumbList",
      "@id": `${pageUrl}#breadcrumb`,
      itemListElement: [["Living in Eastlake", "/"], ...cfg.crumbs].map(([name, u], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + u }))
    });
  }
  if (cfg.places) {
    page.mainEntity = {
      "@type": "ItemList",
      itemListElement: NEIGHBORHOODS.map(([name, slug, hoa], i) => ({
        "@type": "ListItem", position: i + 1,
        item: { "@type": "Place", "@id": `${SITE}/neighborhoods#${slug}`, name: `${name}, Chula Vista, CA`, url: `${SITE}/neighborhoods#${slug}`, containedInPlace: { "@type": "Place", name: "Eastlake, Chula Vista, CA" }, description: `${name} is part of the ${hoa} homeowners association in Eastlake, Chula Vista.` }
      }))
    };
  }

  if (cfg.video) graph.push(TOUR_VIDEO);

  const faqs = FAQ[file];
  if (faqs) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${pageUrl}#faq`,
      mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: strip(a) } }))
    });
    const section = `<section class="section alt" id="faq">
  <div class="wrap faq">
    <span class="eyebrow">Questions, answered</span>
    <h2>Frequently Asked Questions</h2>
${faqs.map(([q, a]) => `    <details>\n      <summary>${q}</summary>\n      <p>${a}</p>\n    </details>`).join("\n")}
  </div>
</section>`;
    const next = replaceBlock(html, "faq", section);
    if (!next) throw new Error(`${file}: missing <!-- faq:start --> / <!-- faq:end --> markers`);
    html = next;
  }

  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 2).replace(/</g, "\\u003c");
  const schema = `  <script type="application/ld+json">\n${json}\n  </script>`;
  html = replaceBlock(html, "schema", schema) || html.replace("</head>", `  <!-- schema:start -->\n${schema}\n  <!-- schema:end -->\n</head>`);
  write(file, html);
  console.log("updated", file, faqs ? `(${faqs.length} FAQs)` : "");
}

// Sitemap
const urls = Object.values(PAGES).map(p => `  <url><loc>${SITE}${p.url}</loc><lastmod>${REVIEWED}</lastmod></url>`).join("\n");
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
console.log("updated sitemap.xml");

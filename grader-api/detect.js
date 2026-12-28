"use strict";

const NOT_DETECTED = "Not clearly detected on homepage";

const US_STATES = {
  AL: "Alabama",
  AK: "Alaska",
  AZ: "Arizona",
  AR: "Arkansas",
  CA: "California",
  CO: "Colorado",
  CT: "Connecticut",
  DE: "Delaware",
  DC: "District of Columbia",
  FL: "Florida",
  GA: "Georgia",
  HI: "Hawaii",
  ID: "Idaho",
  IL: "Illinois",
  IN: "Indiana",
  IA: "Iowa",
  KS: "Kansas",
  KY: "Kentucky",
  LA: "Louisiana",
  ME: "Maine",
  MD: "Maryland",
  MA: "Massachusetts",
  MI: "Michigan",
  MN: "Minnesota",
  MS: "Mississippi",
  MO: "Missouri",
  MT: "Montana",
  NE: "Nebraska",
  NV: "Nevada",
  NH: "New Hampshire",
  NJ: "New Jersey",
  NM: "New Mexico",
  NY: "New York",
  NC: "North Carolina",
  ND: "North Dakota",
  OH: "Ohio",
  OK: "Oklahoma",
  OR: "Oregon",
  PA: "Pennsylvania",
  RI: "Rhode Island",
  SC: "South Carolina",
  SD: "South Dakota",
  TN: "Tennessee",
  TX: "Texas",
  UT: "Utah",
  VT: "Vermont",
  VA: "Virginia",
  WA: "Washington",
  WV: "West Virginia",
  WI: "Wisconsin",
  WY: "Wyoming",
};

const STATE_NAME_TO_ABBR = Object.fromEntries(
  Object.entries(US_STATES).map(([abbr, name]) => [name.toLowerCase(), abbr]),
);

const US_CITIES = [
  "New York",
  "Los Angeles",
  "Chicago",
  "Houston",
  "Phoenix",
  "Philadelphia",
  "San Antonio",
  "San Diego",
  "Dallas",
  "San Jose",
  "Austin",
  "Jacksonville",
  "Fort Worth",
  "Columbus",
  "Charlotte",
  "San Francisco",
  "Indianapolis",
  "Seattle",
  "Denver",
  "Washington",
  "Boston",
  "El Paso",
  "Nashville",
  "Detroit",
  "Oklahoma City",
  "Portland",
  "Las Vegas",
  "Memphis",
  "Louisville",
  "Baltimore",
  "Milwaukee",
  "Albuquerque",
  "Tucson",
  "Fresno",
  "Sacramento",
  "Mesa",
  "Kansas City",
  "Atlanta",
  "Omaha",
  "Colorado Springs",
  "Raleigh",
  "Miami",
  "Long Beach",
  "Virginia Beach",
  "Oakland",
  "Minneapolis",
  "Tulsa",
  "Tampa",
  "Arlington",
  "New Orleans",
  "Wichita",
  "Cleveland",
  "Bakersfield",
  "Aurora",
  "Anaheim",
  "Honolulu",
  "Santa Ana",
  "Riverside",
  "Corpus Christi",
  "Lexington",
  "Henderson",
  "Stockton",
  "Saint Paul",
  "St. Paul",
  "Cincinnati",
  "St. Louis",
  "Saint Louis",
  "Pittsburgh",
  "Greensboro",
  "Lincoln",
  "Anchorage",
  "Plano",
  "Orlando",
  "Irvine",
  "Newark",
  "Durham",
  "Chula Vista",
  "Toledo",
  "Fort Wayne",
  "St. Petersburg",
  "Laredo",
  "Jersey City",
  "Chandler",
  "Madison",
  "Lubbock",
  "Scottsdale",
  "Reno",
  "Buffalo",
  "Gilbert",
  "Glendale",
  "North Las Vegas",
  "Winston-Salem",
  "Chesapeake",
  "Norfolk",
  "Fremont",
  "Garland",
  "Irving",
  "Hialeah",
  "Richmond",
  "Boise",
  "Spokane",
  "Baton Rouge",
  "Tacoma",
  "San Bernardino",
  "Modesto",
  "Fontana",
  "Des Moines",
  "Moreno Valley",
  "Santa Clarita",
  "Fayetteville",
  "Birmingham",
  "Oxnard",
  "Rochester",
  "Port St. Lucie",
  "Grand Rapids",
  "Huntsville",
  "Salt Lake City",
  "Frisco",
  "Yonkers",
  "Amarillo",
  "Glendale",
  "Huntington Beach",
  "McKinney",
  "Montgomery",
  "Augusta",
  "Aurora",
  "Akron",
  "Little Rock",
  "Tempe",
  "Overland Park",
  "Grand Prairie",
  "Tallahassee",
  "Cape Coral",
  "Mobile",
  "Knoxville",
  "Shreveport",
  "Worcester",
  "Ontario",
  "Vancouver",
  "Sioux Falls",
  "Chattanooga",
  "Brownsville",
  "Fort Lauderdale",
  "Providence",
  "Newport News",
  "Rancho Cucamonga",
  "Santa Rosa",
  "Peoria",
  "Oceanside",
  "Elk Grove",
  "Salem",
  "Pembroke Pines",
  "Eugene",
  "Garden Grove",
  "Cary",
  "Fort Collins",
  "Corona",
  "Springfield",
  "Jackson",
  "Alexandria",
  "Hayward",
  "Clarksville",
  "Lakewood",
  "Lancaster",
  "Salinas",
  "Palmdale",
  "Hollywood",
  "Sunnyvale",
  "Macon",
  "Kansas City",
  "Pomona",
  "Killeen",
  "Escondido",
  "Pasadena",
  "Naperville",
  "Bellevue",
  "Joliet",
  "Murfreesboro",
  "Midland",
  "Rockford",
  "Paterson",
  "Savannah",
  "Bridgeport",
  "Torrance",
  "McAllen",
  "Syracuse",
  "Surprise",
  "Denton",
  "Roseville",
  "Thornton",
  "Miramar",
  "Pasadena",
  "Mesquite",
  "Olathe",
  "Dayton",
  "Carrollton",
  "Waco",
  "Orange",
  "Fullerton",
  "Charleston",
  "West Valley City",
  "Visalia",
  "Hampton",
  "Gainesville",
  "Warren",
  "Coral Springs",
  "Cedar Rapids",
  "Round Rock",
  "Sterling Heights",
  "Kent",
  "Columbia",
  "Santa Clara",
  "New Haven",
  "Stamford",
  "Concord",
  "Elizabeth",
  "Athens",
  "Thousand Oaks",
  "Lafayette",
  "Simi Valley",
  "Topeka",
  "Norman",
  "Fargo",
  "Wilmington",
  "Abilene",
  "Odessa",
  "Columbia",
  "Pearland",
  "Victorville",
  "Hartford",
  "Vallejo",
  "Allentown",
  "Berkeley",
  "Richardson",
  "Arvada",
  "Ann Arbor",
  "Rochester",
  "Cambridge",
  "Sugar Land",
  "Lansing",
  "Evansville",
  "College Station",
  "Fairfield",
  "Clearwater",
  "Beaumont",
  "Independence",
  "Provo",
  "West Jordan",
  "Murrieta",
  "Palm Bay",
  "El Monte",
  "Carlsbad",
  "North Charleston",
  "Temecula",
  "Clovis",
  "Springfield",
  "Meridian",
  "Westminster",
  "Costa Mesa",
  "High Point",
  "Manchester",
  "Pueblo",
  "Lakeland",
  "Pompano Beach",
  "West Palm Beach",
  "Antioch",
  "Everett",
  "Downey",
  "Lowell",
  "Centennial",
  "Elgin",
  "Richmond",
  "Peoria",
  "Broken Arrow",
  "Miami Gardens",
  "Billings",
  "Jurupa Valley",
  "Sandy Springs",
  "Gresham",
  "Lewisville",
  "Hillsboro",
  "Ventura",
  "Greeley",
  "Inglewood",
  "Waterbury",
  "League City",
  "Santa Maria",
  "Tyler",
  "Davie",
  "Lakewood",
  "Daly City",
  "Boulder",
  "Allen",
  "West Covina",
  "Sparks",
  "Wichita Falls",
  "Green Bay",
  "San Mateo",
  "Norwalk",
  "Rialto",
  "Las Cruces",
  "Chico",
  "El Cajon",
  "Burbank",
  "South Bend",
  "Renton",
  "Vista",
  "Davenport",
  "Edinburg",
  "Tuscaloosa",
  "Carmel",
  "Spokane Valley",
  "San Angelo",
  "Vacaville",
  "Clinton",
  "Bend",
  "Woodbridge",
  "Summerlin",
  "Paradise",
  "Boulder City",
  "Pahrump",
  "Carson City",
  "Enterprise",
  "Spring Valley",
  "Sunrise Manor",
  "Whitney",
  "Winchester",
  "Laughlin",
  "Mesquite",
  "Incline Village",
];

const CITY_ALIASES = [
  { pattern: /\blas vegas\b/i, city: "Las Vegas", region: "NV" },
  { pattern: /\bnorth las vegas\b/i, city: "North Las Vegas", region: "NV" },
  { pattern: /\bvegas\b/i, city: "Las Vegas", region: "NV" },
  { pattern: /\bnyc\b/i, city: "New York", region: "NY" },
  { pattern: /\bnew york city\b/i, city: "New York", region: "NY" },
];

const AREA_CODE_HINTS = {
  702: { city: "Las Vegas", region: "NV" },
  725: { city: "Las Vegas", region: "NV" },
  212: { city: "New York", region: "NY" },
  646: { city: "New York", region: "NY" },
  718: { city: "New York", region: "NY" },
  917: { city: "New York", region: "NY" },
  310: { city: "Los Angeles", region: "CA" },
  323: { city: "Los Angeles", region: "CA" },
  213: { city: "Los Angeles", region: "CA" },
  424: { city: "Los Angeles", region: "CA" },
  415: { city: "San Francisco", region: "CA" },
  628: { city: "San Francisco", region: "CA" },
  312: { city: "Chicago", region: "IL" },
  773: { city: "Chicago", region: "IL" },
  872: { city: "Chicago", region: "IL" },
  305: { city: "Miami", region: "FL" },
  786: { city: "Miami", region: "FL" },
  713: { city: "Houston", region: "TX" },
  281: { city: "Houston", region: "TX" },
  832: { city: "Houston", region: "TX" },
  214: { city: "Dallas", region: "TX" },
  469: { city: "Dallas", region: "TX" },
  972: { city: "Dallas", region: "TX" },
  512: { city: "Austin", region: "TX" },
  737: { city: "Austin", region: "TX" },
  602: { city: "Phoenix", region: "AZ" },
  480: { city: "Phoenix", region: "AZ" },
  623: { city: "Phoenix", region: "AZ" },
  404: { city: "Atlanta", region: "GA" },
  470: { city: "Atlanta", region: "GA" },
  678: { city: "Atlanta", region: "GA" },
  617: { city: "Boston", region: "MA" },
  857: { city: "Boston", region: "MA" },
  206: { city: "Seattle", region: "WA" },
  425: { city: "Seattle", region: "WA" },
  303: { city: "Denver", region: "CO" },
  720: { city: "Denver", region: "CO" },
  215: { city: "Philadelphia", region: "PA" },
  267: { city: "Philadelphia", region: "PA" },
  202: { city: "Washington", region: "DC" },
  407: { city: "Orlando", region: "FL" },
  321: { city: "Orlando", region: "FL" },
  813: { city: "Tampa", region: "FL" },
  727: { city: "Tampa", region: "FL" },
  615: { city: "Nashville", region: "TN" },
  629: { city: "Nashville", region: "TN" },
  704: { city: "Charlotte", region: "NC" },
  980: { city: "Charlotte", region: "NC" },
  503: { city: "Portland", region: "OR" },
  971: { city: "Portland", region: "OR" },
  619: { city: "San Diego", region: "CA" },
  858: { city: "San Diego", region: "CA" },
  916: { city: "Sacramento", region: "CA" },
  775: { city: "Reno", region: "NV" },
};

const SCHEMA_SERVICE_TYPES = {
  dentist: "Dentist",
  physician: "Physician",
  attorney: "Attorney",
  restaurant: "Restaurant",
  bakery: "Bakery",
  cafeorcoffeeshop: "Cafe",
  barorpub: "Bar",
  nightclub: "Nightclub",
  hotel: "Hotel",
  motel: "Motel",
  lodgingbusiness: "Lodging",
  realestateagent: "Real estate",
  insuranceagency: "Insurance",
  accountingservice: "Accounting",
  electrician: "Electrician",
  plumber: "Plumber",
  hvacbusiness: "HVAC",
  roofingcontractor: "Roofing",
  generalcontractor: "Contractor",
  homeandconstructionbusiness: "Home services",
  automotivebusiness: "Auto services",
  autobodyshop: "Auto body shop",
  autorepair: "Auto repair",
  autodealer: "Auto dealer",
  "child care": "Childcare",
  childcare: "Childcare",
  drycleaningorlaundry: "Dry cleaning",
  healthandbeautybusiness: "Health and beauty",
  "beauty salon": "Salon",
  beautysalon: "Salon",
  hairsalon: "Hair salon",
  dayspa: "Day spa",
  exercisegym: "Gym",
  sportsactivitylocation: "Sports",
  travelagency: "Travel agency",
  touristattraction: "Tourist attraction",
  entertainmentbusiness: "Entertainment",
  store: "Retail store",
  clothingstore: "Clothing store",
  florist: "Florist",
  pharmacy: "Pharmacy",
  veterinarycare: "Veterinarian",
  animalshelter: "Animal shelter",
  emergencyservice: "Emergency service",
  locksmith: "Locksmith",
  movingcompany: "Moving company",
  selfstorage: "Self storage",
  employmentagency: "Employment agency",
  professionalservice: "Professional services",
};

const KNOWN_SERVICES = [
  "party bus rental",
  "party bus rentals",
  "party bus",
  "limo rental",
  "limousine service",
  "airport shuttle",
  "marketing agency",
  "ai marketing agency",
  "digital marketing",
  "web design",
  "seo services",
  "social media marketing",
  "personal injury lawyer",
  "criminal defense attorney",
  "family law attorney",
  "real estate agent",
  "real estate",
  "hvac repair",
  "air conditioning repair",
  "plumbing services",
  "emergency plumber",
  "roof repair",
  "roofing contractor",
  "pest control",
  "house cleaning",
  "carpet cleaning",
  "window cleaning",
  "landscaping",
  "lawn care",
  "tree service",
  "garage door repair",
  "locksmith",
  "towing service",
  "auto repair",
  "oil change",
  "car wash",
  "dentist",
  "dental implants",
  "orthodontist",
  "chiropractor",
  "physical therapy",
  "veterinarian",
  "hair salon",
  "nail salon",
  "day spa",
  "barber shop",
  "tattoo shop",
  "gym",
  "personal trainer",
  "yoga studio",
  "restaurant",
  "pizza",
  "mexican restaurant",
  "italian restaurant",
  "coffee shop",
  "bakery",
  "catering",
  "wedding photographer",
  "photographer",
  "event venue",
  "wedding venue",
  "hotel",
  "nightclub",
  "strip club",
  "dispensary",
  "cannabis dispensary",
  "insurance agency",
  "tax preparation",
  "accountant",
  "bookkeeping",
  "moving company",
  "storage units",
  "self storage",
  "plumber",
  "electrician",
  "hvac",
  "roofer",
  "roofing",
  "contractor",
  "painter",
  "flooring",
  "kitchen remodeling",
  "bathroom remodeling",
  "solar installation",
  "pool service",
  "pool cleaning",
  "appliance repair",
  "handyman",
  "junk removal",
  "pressure washing",
  "window replacement",
  "siding contractor",
  "foundation repair",
  "water heater",
  "drain cleaning",
  "septic service",
  "mold remediation",
  "water damage restoration",
  "fire damage restoration",
  "lawyer",
  "attorney",
  "law firm",
  "cpa",
  "notary",
  "daycare",
  "childcare",
  "tutoring",
  "driving school",
  "music lessons",
  "dance studio",
  "martial arts",
  "crossfit",
  "pilates",
  "massage",
  "med spa",
  "botox",
  "plastic surgery",
  "urgent care",
  "primary care",
  "optometrist",
  "pharmacy",
  "florist",
  "jewelry store",
  "furniture store",
  "mattress store",
  "pet grooming",
  "dog training",
  "dog daycare",
  "kennel",
  "limo",
  "limousine",
  "taxi",
  "rideshare",
  "tour company",
  "helicopter tours",
  "wedding chapel",
  "event planner",
  "dj",
  "photo booth",
  "bounce house rental",
  "equipment rental",
  "truck rental",
  "car rental",
].sort((a, b) => b.length - a.length);

const SERVICE_EXPANDERS = ["rental", "rentals", "repair", "repairs", "service", "services", "company", "contractor"];
const SERVICE_HINTS = [
  "rental",
  "rentals",
  "repair",
  "agency",
  "service",
  "services",
  "salon",
  "clinic",
  "restaurant",
  "hotel",
  "dentist",
  "lawyer",
  "attorney",
  "plumber",
  "plumbing",
  "contractor",
  "cleaning",
  "photography",
  "photographer",
  "marketing",
  "design",
];

const JUNK_PHRASES = new Set([
  "home",
  "homepage",
  "welcome",
  "index",
  "official site",
  "official website",
  "example domain",
  "under development",
  "this site is under development",
  "coming soon",
  "untitled",
  "website",
  "login",
  "sign in",
]);

const ADDRESS_STOPWORDS = new Set([
  "suite",
  "ste",
  "unit",
  "floor",
  "fl",
  "bldg",
  "building",
  "apt",
  "apartment",
  "po",
  "box",
  "street",
  "st",
  "ave",
  "avenue",
  "blvd",
  "rd",
  "road",
  "drive",
  "dr",
  "lane",
  "ln",
  "way",
  "court",
  "ct",
  "pkwy",
  "parkway",
  "hwy",
  "highway",
  "call",
  "text",
  "email",
  "phone",
  "copyright",
]);

const SORTED_CITIES = [...new Set(US_CITIES)].sort((a, b) => b.length - a.length);

function decodeEntities(value) {
  return String(value || "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/\s+/g, " ")
    .trim();
}

function stripTags(html) {
  return decodeEntities(
    String(html || "")
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  );
}

function firstMatch(html, regex) {
  const match = String(html || "").match(regex);
  return match ? match[1] : "";
}

function attr(tag, name) {
  const match = String(tag || "").match(new RegExp(`${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  if (!match) return "";
  return decodeEntities(match[2] || match[3] || match[4] || "");
}

const ACRONYMS = new Set(["AI", "HVAC", "SEO", "CPA", "DJ", "USA", "UK", "IT", "AC"]);

function titleCase(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/\b([a-z0-9]+)\b/g, (word) => {
      const upper = word.toUpperCase();
      if (ACRONYMS.has(upper)) return upper;
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .replace(/\b(And|Or|Of|The|A|An|For|In|To)\b/g, (word) => word.toLowerCase())
    .replace(/^[a-z]/, (char) => char.toUpperCase());
}

function normalizeSpace(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function unique(list) {
  return [...new Set(list.filter(Boolean))];
}

function collectJsonLd(html) {
  const blocks = [...String(html || "").matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter((match) => /application\/ld\+json/i.test(match[1] || ""))
    .map((match) => match[2]);
  const nodes = [];
  for (const block of blocks) {
    try {
      flattenJsonLd(JSON.parse(block), nodes);
    } catch {
      // Ignore invalid JSON-LD. Regex fallbacks still run on visible HTML.
    }
  }
  return nodes;
}

function flattenJsonLd(node, out) {
  if (!node) return;
  if (Array.isArray(node)) {
    for (const item of node) flattenJsonLd(item, out);
    return;
  }
  if (typeof node !== "object") return;
  out.push(node);
  if (node["@graph"]) flattenJsonLd(node["@graph"], out);
  if (node.address) flattenJsonLd(node.address, out);
  if (node.areaServed) flattenJsonLd(node.areaServed, out);
  if (node.location) flattenJsonLd(node.location, out);
  if (node.publisher) flattenJsonLd(node.publisher, out);
}

function schemaTypesOf(node) {
  if (!node || !node["@type"]) return [];
  return (Array.isArray(node["@type"]) ? node["@type"] : [node["@type"]]).map((type) => String(type));
}

function asText(value) {
  if (!value) return "";
  if (typeof value === "string") return normalizeSpace(value);
  if (typeof value === "number") return String(value);
  if (Array.isArray(value)) return asText(value[0]);
  if (typeof value === "object") {
    return asText(value.name || value.addressLocality || value["@value"] || "");
  }
  return "";
}

function flattenParsedJsonLd(nodes) {
  const out = [];
  flattenJsonLd(nodes || [], out);
  return out;
}

function parseHomepage(html) {
  const title = decodeEntities(firstMatch(html, /<title[^>]*>([\s\S]*?)<\/title>/i));
  const metaTags = String(html || "").match(/<meta\b[^>]*>/gi) || [];
  let description = "";
  for (const tag of metaTags) {
    const name = (attr(tag, "name") || attr(tag, "property")).toLowerCase();
    if (name === "description" || name === "og:description") {
      description = attr(tag, "content") || description;
      if (name === "description") break;
    }
  }
  const h1s = [...String(html || "").matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)]
    .map((match) => stripTags(match[1]))
    .filter(Boolean);
  const visibleText = stripTags(html).slice(0, 12000);
  return { title, description, h1s, visibleText, jsonLd: collectJsonLd(html) };
}

function regionAbbr(value) {
  const raw = normalizeSpace(value);
  if (!raw) return "";
  const upper = raw.toUpperCase();
  if (US_STATES[upper]) return upper;
  return STATE_NAME_TO_ABBR[raw.toLowerCase()] || "";
}

function formatCity(city, region) {
  const cleanCity = titleCase(city);
  const abbr = regionAbbr(region);
  return abbr ? `${cleanCity}, ${abbr}` : cleanCity;
}

function cityKey(value) {
  return normalizeSpace(value).toLowerCase().replace(/\./g, "");
}

function looksLikeCityName(value) {
  const city = normalizeSpace(value);
  if (!city || city.length < 3 || city.length > 40) return false;
  const words = city.split(" ");
  if (words.length > 4) return false;
  if (words.some((word) => ADDRESS_STOPWORDS.has(word.toLowerCase()))) return false;
  if (!/^[A-Za-z][A-Za-z .'-]+$/.test(city)) return false;
  return true;
}

function knownCityMatch(text) {
  const haystack = ` ${normalizeSpace(text).toLowerCase()} `;
  for (const city of SORTED_CITIES) {
    const needle = ` ${city.toLowerCase()} `;
    if (haystack.includes(needle)) return city;
  }
  for (const alias of CITY_ALIASES) {
    if (alias.pattern.test(text || "")) return alias.city;
  }
  return "";
}

function extractAddressCities(text) {
  const found = [];
  const zipPattern =
    /\b([A-Z][A-Za-z.'-]+(?:\s+[A-Z][A-Za-z.']+){0,3}),\s*([A-Z]{2})\s+(\d{5})(?:-\d{4})?\b/g;
  const cityStatePattern = /\b([A-Z][A-Za-z.'-]+(?:\s+[A-Z][A-Za-z.']+){0,3}),\s*([A-Z]{2})\b/g;
  for (const match of String(text || "").matchAll(zipPattern)) {
    const city = normalizeSpace(match[1]);
    const region = match[2];
    if (US_STATES[region] && looksLikeCityName(city)) {
      found.push({ city, region, source: "address-zip", confidence: "high", evidence: match[0] });
    }
  }
  for (const match of String(text || "").matchAll(cityStatePattern)) {
    const city = normalizeSpace(match[1]);
    const region = match[2];
    if (US_STATES[region] && looksLikeCityName(city) && (knownCityMatch(city) || city.split(" ").length >= 1)) {
      found.push({ city, region, source: "address-city-state", confidence: "medium", evidence: match[0] });
    }
  }
  return found;
}

function extractPhones(text, telLinks) {
  const phones = [];
  for (const href of telLinks || []) {
    phones.push(String(href).replace(/^tel:/i, ""));
  }
  const matches = String(text || "").match(/(?:\+?1[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}/g) || [];
  phones.push(...matches);
  return unique(phones);
}

function areaCodeHint(phones) {
  for (const phone of phones) {
    const digits = String(phone).replace(/\D/g, "");
    const national = digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits;
    if (national.length !== 10) continue;
    const hint = AREA_CODE_HINTS[national.slice(0, 3)];
    if (hint) {
      return { ...hint, areaCode: national.slice(0, 3), phone };
    }
  }
  return null;
}

function jsonLdSignals(nodes) {
  const cities = [];
  const regions = [];
  const names = [];
  const types = [];
  const keywords = [];
  const descriptions = [];
  const phones = [];
  const areaServed = [];

  for (const node of nodes) {
    const nodeTypes = schemaTypesOf(node);
    types.push(...nodeTypes);
    if (node.addressLocality) {
      cities.push({
        city: asText(node.addressLocality),
        region: asText(node.addressRegion),
        source: "jsonld-address",
        confidence: "high",
        evidence: [asText(node.addressLocality), asText(node.addressRegion)].filter(Boolean).join(", "),
      });
    }
    if (node.addressRegion) regions.push(asText(node.addressRegion));
    if (node.name && nodeTypes.some((type) => /business|organization|store|restaurant|dentist|attorney|service/i.test(type))) {
      names.push(asText(node.name));
    } else if (node.name && !node.addressLocality) {
      names.push(asText(node.name));
    }
    if (node.keywords) {
      const raw = Array.isArray(node.keywords) ? node.keywords.join(", ") : String(node.keywords);
      keywords.push(...raw.split(/[,|]/).map((item) => normalizeSpace(item)).filter(Boolean));
    }
    if (node.description) descriptions.push(asText(node.description));
    if (node.telephone) phones.push(asText(node.telephone));
    if (node.areaServed) {
      const served = asText(node.areaServed);
      if (served) areaServed.push(served);
    }
    if (node["@type"] === "City" && node.name) {
      cities.push({
        city: asText(node.name),
        region: "",
        source: "jsonld-city",
        confidence: "high",
        evidence: asText(node.name),
      });
    }
  }

  return {
    cities: cities.filter((item) => looksLikeCityName(item.city) || knownCityMatch(item.city)),
    regions: unique(regions),
    names: unique(names),
    types: unique(types),
    keywords: unique(keywords),
    descriptions: unique(descriptions),
    phones: unique(phones),
    areaServed: unique(areaServed),
  };
}

function pickCity(candidates) {
  const ranked = [...candidates].sort((a, b) => confidenceRank(b.confidence) - confidenceRank(a.confidence));
  return ranked[0] || null;
}

function confidenceRank(value) {
  if (value === "high") return 3;
  if (value === "medium") return 2;
  if (value === "low") return 1;
  return 0;
}

function stripCityAndNoise(text, city, region, businessName) {
  let value = ` ${normalizeSpace(text)} `;
  const removals = [
    city,
    region,
    region && US_STATES[regionAbbr(region)],
    businessName,
    "official site",
    "official website",
    "home",
    "homepage",
  ].filter(Boolean);
  for (const item of removals) {
    value = value.replace(new RegExp(`\\b${escapeRegExp(item)}\\b`, "ig"), " ");
  }
  value = value
    .replace(/\bfrom\s+\$?\d[\d,.]*(?:\s*\/\s*\w+)?/gi, " ")
    .replace(/\$\d[\d,.]*(?:\s*\/\s*\w+)?/g, " ")
    .replace(/\b\d+(?:\.\d+)?\s*(?:\/hr|per hour|hours?)\b/gi, " ")
    .replace(/[|•·]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  value = value.replace(/^(for|in|near|serving)\s+/i, "").replace(/\s+(for|in|near)$/i, "").trim();
  return value;
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function expandServiceMatch(haystack, phrase) {
  const lower = haystack.toLowerCase();
  const index = lower.indexOf(phrase.toLowerCase());
  if (index < 0) return phrase;
  const after = haystack.slice(index + phrase.length).match(/^\s+([A-Za-z]+)/);
  if (after && SERVICE_EXPANDERS.includes(after[1].toLowerCase()) && !phrase.toLowerCase().includes(after[1].toLowerCase())) {
    return `${phrase} ${after[1]}`;
  }
  return phrase;
}

function findKnownService(text) {
  const haystack = normalizeSpace(text);
  if (!haystack) return "";
  const lower = haystack.toLowerCase();
  for (const phrase of KNOWN_SERVICES) {
    const pattern = new RegExp(`\\b${escapeRegExp(phrase)}\\b`, "i");
    if (pattern.test(lower)) {
      return titleCase(expandServiceMatch(haystack, phrase));
    }
  }
  return "";
}

function schemaService(types) {
  for (const type of types) {
    const mapped = SCHEMA_SERVICE_TYPES[String(type).toLowerCase()];
    if (mapped && mapped !== "Professional services") return mapped;
  }
  return "";
}

function looksLikeServicePhrase(value) {
  const lower = String(value || "").toLowerCase();
  if (findKnownService(value)) return true;
  return SERVICE_HINTS.some((hint) => new RegExp(`\\b${escapeRegExp(hint)}\\b`, "i").test(lower));
}

function usableServicePhrase(value, city, businessName) {
  const cleaned = stripCityAndNoise(value, city, "", businessName);
  if (!cleaned) return "";
  const lower = cleaned.toLowerCase();
  if (JUNK_PHRASES.has(lower)) return "";
  if (knownCityMatch(cleaned) && cleaned.split(" ").length <= 3 && !findKnownService(cleaned)) return "";
  const words = cleaned.split(" ").filter(Boolean);
  if (words.length === 0 || words.length > 8) return "";
  if (cleaned.length < 4) return "";
  if (/^(the|a|an|and|or|of)$/i.test(cleaned)) return "";
  return titleCase(cleaned);
}

function detectService({ title, h1s, description, schema, city, businessName, visibleText }) {
  const sources = [];
  const titleService = findKnownService(title);
  if (titleService) sources.push({ service: titleService, source: "title", confidence: "high", evidence: title });
  const h1Service = findKnownService(h1s.join(" "));
  if (h1Service) sources.push({ service: h1Service, source: "h1", confidence: "high", evidence: h1s[0] || "" });
  const descService = findKnownService(description);
  if (descService) sources.push({ service: descService, source: "meta-description", confidence: "medium", evidence: description });
  for (const keyword of schema.keywords) {
    const known = findKnownService(keyword);
    if (known) {
      sources.push({ service: known, source: "jsonld-keywords", confidence: "medium", evidence: keyword });
      break;
    }
  }
  const typed = schemaService(schema.types);
  if (typed) sources.push({ service: typed, source: "jsonld-type", confidence: "medium", evidence: schema.types.join(", ") });

  if (!sources.length) {
    const titleParts = String(title || "")
      .split(/\s*[|–—-]\s*/)
      .map((part) => usableServicePhrase(part, city, businessName))
      .filter((part) => part && looksLikeServicePhrase(part));
    if (titleParts[0]) {
      sources.push({ service: titleParts[0], source: "title-phrase", confidence: "low", evidence: title });
    }
    const h1Phrase = usableServicePhrase(h1s[0] || "", city, businessName);
    if (h1Phrase && looksLikeServicePhrase(h1Phrase)) {
      sources.push({ service: h1Phrase, source: "h1-phrase", confidence: "low", evidence: h1s[0] });
    }
  }

  if (!sources.length) {
    const visibleKnown = findKnownService(visibleText.slice(0, 1800));
    if (visibleKnown) {
      sources.push({
        service: visibleKnown,
        source: "visible-copy",
        confidence: "low",
        evidence: visibleKnown,
      });
    }
  }

  const ranked = sources.sort((a, b) => confidenceRank(b.confidence) - confidenceRank(a.confidence));
  const best = ranked[0] || null;
  if (!best) return { pick: null, sources };
  if (best.confidence === "low" && !findKnownService(best.service) && best.service.split(" ").length < 2) {
    return { pick: null, sources };
  }
  return { pick: best, sources };
}

function includesTerm(haystack, term) {
  if (!haystack || !term) return false;
  const needle = String(term).split(",")[0].trim();
  if (!needle) return false;
  return new RegExp(`\\b${escapeRegExp(needle)}\\b`, "i").test(haystack);
}

function detectHomepage({ html, parsed, pageUrl } = {}) {
  const extracted = parsed && parsed.title != null ? parsed : parseHomepage(html || "");
  const title = extracted.title || "";
  const description = extracted.description || "";
  const h1s = extracted.h1s || [];
  const visibleText = extracted.visibleText || extracted.textSample || stripTags(html || "");
  const jsonLd = html ? collectJsonLd(html) : flattenParsedJsonLd(extracted.jsonLd);
  const telLinks = extracted.telLinks || [];
  const schema = jsonLdSignals(jsonLd);
  const businessName = schema.names[0] || "";

  const cityCandidates = [];
  for (const item of schema.cities) cityCandidates.push(item);
  for (const served of schema.areaServed) {
    const known = knownCityMatch(served);
    if (known) {
      cityCandidates.push({
        city: known,
        region: regionAbbr(served.split(",")[1] || "") || "",
        source: "jsonld-areaServed",
        confidence: "high",
        evidence: served,
      });
    }
  }
  cityCandidates.push(...extractAddressCities(visibleText));

  const headline = [title, h1s.join(" "), description].join(" ");
  const headlineCity = knownCityMatch(headline);
  if (headlineCity) {
    const alias = CITY_ALIASES.find((item) => item.city === headlineCity);
    cityCandidates.push({
      city: headlineCity,
      region: alias?.region || "",
      source: includesTerm(title, headlineCity) || includesTerm(title, "vegas") ? "title" : includesTerm(h1s.join(" "), headlineCity) ? "h1" : "meta-description",
      confidence: "medium",
      evidence: headlineCity,
    });
  }

  const phones = extractPhones(`${visibleText} ${schema.phones.join(" ")}`, telLinks);
  const areaHint = areaCodeHint(phones);
  const pickedCity = pickCity(cityCandidates);
  const cityDetected = Boolean(pickedCity);
  const cityLabel = cityDetected ? formatCity(pickedCity.city, pickedCity.region || schema.regions[0] || "") : NOT_DETECTED;

  const serviceResult = detectService({
    title,
    h1s,
    description,
    schema,
    city: pickedCity?.city || "",
    businessName,
    visibleText,
  });
  const serviceDetected = Boolean(serviceResult.pick);
  const serviceLabel = serviceDetected ? serviceResult.pick.service : NOT_DETECTED;

  let inferredKeyword = "";
  if (cityDetected && serviceDetected) {
    inferredKeyword = includesTerm(serviceLabel, pickedCity.city)
      ? serviceLabel
      : `${pickedCity.city} ${serviceLabel}`;
  } else if (serviceDetected) {
    inferredKeyword = serviceLabel;
  } else if (cityDetected) {
    inferredKeyword = pickedCity.city;
  }

  const titleH1 = `${title} ${h1s.join(" ")}`;
  const cityInTitleH1 = cityDetected && (includesTerm(titleH1, pickedCity.city) || (pickedCity.city === "Las Vegas" && /\bvegas\b/i.test(titleH1)));
  const notes = [];
  if (!cityDetected) {
    notes.push("City / location is not clearly stated on the homepage title, H1, schema, or address.");
  } else if (!cityInTitleH1) {
    notes.push(`${cityLabel} was found on the homepage, but it is missing from the title and H1.`);
  }
  if (!serviceDetected) {
    notes.push("Main service / keyword is not clearly stated on the homepage title, H1, or schema.");
  } else if (!includesTerm(titleH1, serviceResult.pick.service) && !findKnownService(titleH1)) {
    notes.push(`${serviceLabel} was inferred from the homepage, but it is missing from the title and H1.`);
  }

  return {
    city: cityLabel,
    service: serviceLabel,
    inferredKeyword,
    cityDetected,
    serviceDetected,
    cityInTitleH1: Boolean(cityInTitleH1),
    serviceInTitleH1: Boolean(serviceDetected && (includesTerm(titleH1, serviceLabel) || Boolean(findKnownService(titleH1)))),
    notes,
    signals: {
      title,
      h1: h1s[0] || "",
      description,
      schemaTypes: schema.types,
      schemaName: businessName,
      schemaCity: schema.cities[0]?.evidence || "",
      addressMatch: cityCandidates.find((item) => String(item.source).startsWith("address"))?.evidence || "",
      citySource: pickedCity?.source || "",
      serviceSource: serviceResult.pick?.source || "",
      areaCodeHint: areaHint
        ? `${areaHint.areaCode} → ${areaHint.city}, ${areaHint.region}`
        : "",
      pageUrl: pageUrl || "",
    },
  };
}

function emptyDetection() {
  return {
    city: NOT_DETECTED,
    service: NOT_DETECTED,
    inferredKeyword: "",
    cityDetected: false,
    serviceDetected: false,
    cityInTitleH1: false,
    serviceInTitleH1: false,
    notes: [
      "City / location is not clearly stated on the homepage title, H1, schema, or address.",
      "Main service / keyword is not clearly stated on the homepage title, H1, or schema.",
    ],
    signals: {},
  };
}

module.exports = {
  NOT_DETECTED,
  detectHomepage,
  emptyDetection,
  parseHomepage,
};

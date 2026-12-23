/**
 * The example first screen on each trade page (mail 048, number 23), rendered
 * by src/components/TradeExample.astro. Keyed by the trade's slug in trades.ts.
 *
 * Every business here is made up and the caption under each one says so. The
 * layout, the text and the drawings were approved in 048-ref/review.html, so
 * change them only with new approved text.
 */

export type Block =
  | { kind: "text"; text: string }
  | { kind: "button"; text: string; quiet?: boolean }
  | { kind: "fields"; fields: string[] }
  | { kind: "boxes"; boxes: Box[] }
  | { kind: "drawing"; svg: string }
  | { kind: "pair"; items: { svg: string; label: string }[] }
  | { kind: "three"; svgs: string[] }
  | { kind: "tabs"; tabs: string[] }
  | { kind: "facts"; facts: [string, string][] };

export interface Box {
  title: string;
  text?: string;
  fields?: string[];
  button?: string;
  /** The urgent job: a warm background and a red button. */
  hot?: boolean;
  /** An outlined button rather than a filled one. */
  quiet?: boolean;
}

export interface TradeExample {
  /** The H2 over the example. */
  heading: string;
  /** What the layout does, in the page's own text above the screen. */
  lead: string;
  business: string;
  headline: string;
  blocks: Block[];
  /** Added to "Made-up business, to show the layout." */
  note?: string;
  /** What a screen reader is told. The screen itself is a picture. */
  described: string;
}

export const tradeExamples: Record<string, TradeExample> = {
  plumbers: {
    heading: "Example First Screen For A Plumbing Website",
    lead: "Someone with a leak needs a phone number. Someone replacing a water heater wants to book a visit.",
    business: "Example Plumbing",
    headline: "Plumber in Marietta, Kennesaw and Smyrna",
    blocks: [
      {
        kind: "boxes",
        boxes: [
          { title: "Water leaking now?", text: "Shut off the main valve, then call.", button: "Call for emergency repair", hot: true },
          { title: "Planned work", text: "Water heaters, drains and repiping.", button: "Book a visit", quiet: true },
        ],
      },
    ],
    note: "The emergency button only goes on if the plumber takes after-hours jobs.",
    described:
      "An example homepage for a made-up plumbing company. The headline names three towns. One box tells people with a leak to shut off the main valve and call, and the other lets them book planned work.",
  },
  hvac: {
    heading: "Example First Screen For An HVAC Website",
    lead: "The homepage headline changes with the season. Repair and replacement get separate buttons.",
    business: "Example Heating and Air",
    headline: "AC Not Cooling? Book A Repair",
    blocks: [
      { kind: "text", text: "Air conditioning and heating repair in Kennesaw and Acworth." },
      { kind: "button", text: "Book a repair" },
      { kind: "button", text: "Get a price for a new system", quiet: true },
    ],
    note: "In winter the headline becomes “No Heat? Book A Furnace Repair”. The owner can switch it in the editor.",
    described:
      "An example homepage for a made-up heating and air company. The headline asks if the AC is not cooling, with one button to book a repair and another to get a price for a new system.",
  },
  roofers: {
    heading: "Example First Screen For A Roofing Website",
    lead: "Each finished job shows the town, the roof type and the warranty.",
    business: "Example Roofing",
    headline: "Roof Replacement In Woodstock",
    blocks: [
      { kind: "drawing", svg: `<svg viewBox="0 0 280 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="280" height="110" fill="#bcd3e6"/><rect y="86" width="280" height="24" fill="#7f9a6b"/><path d="M40 60L140 18L240 60Z" fill="#4a4f5c"/><path d="M58 53H222M80 44H200M102 35H178" stroke="#5f6675" stroke-width="2"/><rect x="60" y="60" width="160" height="34" fill="#efe9dd"/><rect x="128" y="68" width="24" height="26" fill="#8a4b32"/><rect x="78" y="68" width="26" height="15" fill="#6d8fae"/><rect x="176" y="68" width="26" height="15" fill="#6d8fae"/></svg>` },
      {
        kind: "facts",
        facts: [
          ["Roof type", "Asphalt shingle"],
          ["Town", "Woodstock, GA"],
          ["Warranty", "What it covers and for how long"],
        ],
      },
      { kind: "button", text: "Request a roof inspection" },
    ],
    note: "A real site uses the roofer’s own job photos.",
    described:
      "An example page for a made-up roofing company, showing one finished roof in Woodstock with the roof type, the town and the warranty, and a button to request a roof inspection.",
  },
  landscapers: {
    heading: "Example First Screen For A Landscaping Website",
    lead: "Weekly mowing and a new patio need different questions, so each has its own form.",
    business: "Example Landscaping",
    headline: "What Do You Need Done?",
    blocks: [
      {
        kind: "boxes",
        boxes: [
          { title: "Lawn care", fields: ["Lawn size", "How often"], button: "Get a mowing price" },
          { title: "Landscape project", fields: ["Type of project", "Budget"], button: "Request a visit" },
        ],
      },
    ],
    described:
      "An example homepage for a made-up landscaping company with two short forms. Lawn care asks for the lawn size and how often. A landscape project asks for the type of project and the budget.",
  },
  "pressure-washing": {
    heading: "Example First Screen For A Pressure Washing Website",
    lead: "One matched pair of photos with the details of the job, and a quote button right below.",
    business: "Example Pressure Washing",
    headline: "Concrete Driveway Cleaned In Acworth",
    blocks: [
      {
        kind: "pair",
        items: [
          { svg: `<svg viewBox="0 0 140 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="140" height="100" fill="#7f9a6b"/><path d="M48 0H92L124 100H16Z" fill="#77706a"/><g fill="#4e4a44" opacity=".6"><ellipse cx="62" cy="24" rx="12" ry="6"/><ellipse cx="82" cy="50" rx="17" ry="8"/><ellipse cx="46" cy="82" rx="18" ry="8"/><ellipse cx="94" cy="86" rx="13" ry="6"/></g><path d="M41 34H99M32 64H108" stroke="#00000033" stroke-width="2"/></svg>`, label: "Before" },
          { svg: `<svg viewBox="0 0 140 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="140" height="100" fill="#7f9a6b"/><path d="M48 0H92L124 100H16Z" fill="#d8d3c9"/><path d="M41 34H99M32 64H108" stroke="#00000033" stroke-width="2"/></svg>`, label: "After" },
        ],
      },
      { kind: "text", text: "Two car driveway, about 600 square feet." },
      { kind: "button", text: "Request a quote with photos" },
    ],
    note: "A real site uses photos taken from the same spot.",
    described:
      "An example page for a made-up pressure washing company, showing the same driveway before and after cleaning, its size, and a button to request a quote with photos.",
  },
  electricians: {
    heading: "Example First Screen For An Electrician Website",
    lead: "License and insurance show first. Urgent faults and planned jobs get separate buttons.",
    business: "Example Electric",
    headline: "Licensed Electrician In Cobb County",
    blocks: [
      {
        kind: "boxes",
        boxes: [
          {
            title: "License and insurance",
            text: "License number, with a link to look it up on the state website. Proof of insurance on request.",
          },
        ],
      },
      { kind: "button", text: "Lost power? Call now" },
      { kind: "button", text: "Price a panel upgrade or EV charger", quiet: true },
    ],
    described:
      "An example homepage for a made-up electrician. The license and insurance details come first, followed by one button for people who lost power and another to price a panel upgrade or EV charger.",
  },
  "cleaning-companies": {
    heading: "Example First Screen For A Cleaning Company Website",
    lead: "The quote form asks for what sets the price.",
    business: "Example Cleaning",
    headline: "Get A House Cleaning Price",
    blocks: [
      {
        kind: "fields",
        fields: ["Bedrooms and bathrooms", "Weekly, every two weeks or one time", "Move-out date, if you’re moving"],
      },
      { kind: "button", text: "Send my details" },
    ],
    described:
      "An example homepage for a made-up house cleaning company with a short quote form that asks for bedrooms and bathrooms, how often, and a move-out date.",
  },
  "tree-service": {
    heading: "Example First Screen For A Tree Service Website",
    lead: "A tree on the house and a planned trim need different next steps.",
    business: "Example Tree Service",
    headline: "Tree Removal And Trimming In Canton",
    blocks: [
      {
        kind: "boxes",
        boxes: [
          { title: "Tree down after a storm?", text: "Call and send a photo.", button: "Call for storm help", hot: true },
          { title: "Planned work", text: "Removal, trimming and stumps.", button: "Request an estimate", quiet: true },
        ],
      },
      { kind: "text", text: "Insurance certificate and arborist certification shown here." },
    ],
    note: "Credentials only go on if the company has them.",
    described:
      "An example homepage for a made-up tree service. One box is for a tree down after a storm, with a call button. The other is for planned work, with an estimate button. Insurance and certification sit below.",
  },
  painters: {
    heading: "Example First Screen For A Painting Website",
    lead: "Visitors choose the kind of job and see finished work like theirs.",
    business: "Example Painting",
    headline: "Interior, Exterior And Cabinet Painting",
    blocks: [
      { kind: "tabs", tabs: ["Interior", "Exterior", "Cabinets"] },
      { kind: "three", svgs: [`<svg viewBox="0 0 90 76" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="90" height="76" fill="#7e9a94"/><rect y="60" width="90" height="16" fill="#a47c55"/><rect x="18" y="40" width="54" height="22" rx="5" fill="#e9e2d5"/><rect x="34" y="10" width="22" height="18" fill="#f6f2ea"/></svg>`, `<svg viewBox="0 0 90 76" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="90" height="76" fill="#d9b48a"/><rect y="60" width="90" height="16" fill="#7a5a40"/><rect x="10" y="10" width="28" height="34" fill="#dbeaf5" stroke="#fff" stroke-width="3"/><rect x="54" y="34" width="24" height="28" fill="#5b4a3e"/></svg>`, `<svg viewBox="0 0 90 76" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="90" height="76" fill="#40597a"/><rect y="60" width="90" height="16" fill="#c9b18f"/><rect x="22" y="36" width="46" height="26" rx="3" fill="#f2efe8"/><circle cx="45" cy="18" r="8" fill="#f3d58b"/></svg>`] },
      { kind: "text", text: "Walls and trim. Two coats, eggshell finish." },
      { kind: "button", text: "Get an interior estimate" },
    ],
    note: "A real site uses the painter’s own photos.",
    described:
      "An example homepage for a made-up painting company. Visitors pick interior, exterior or cabinets and see three finished rooms, with a button to get an interior estimate.",
  },
};

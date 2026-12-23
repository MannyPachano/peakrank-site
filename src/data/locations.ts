/**
 * Metro Atlanta location pages.
 *
 * The site sells "location pages for every city you serve" on /local-seo and had
 * none of its own, which is the first thing a prospect who reads that sentence
 * checks. These target "web designer {city} ga" style queries, which are winnable,
 * rather than the national head terms the home page was chasing.
 *
 * Marietta is deliberately absent: the home page targets it directly, and a second
 * Marietta page would just split the signal between two URLs.
 *
 * Every page needs genuinely distinct copy. Near-duplicate city pages with the name
 * swapped are the classic doorway-page pattern and Google treats them accordingly.
 * The differentiation here comes from the local industry mix and how those customers
 * search, not from invented facts about the town.
 */
import type { FaqItem } from "../lib/faq";

export interface Location {
  /** URL slug, becomes /web-design-{slug}. */
  slug: string;
  city: string;
  /** Short label used in nav and breadcrumbs. */
  shortName: string;
  /** Meta description. Under 155 characters. */
  description: string;
  /** Opening paragraph, sets up why this city specifically. */
  intro: string;
  /** Two or three sections of genuinely city-specific argument. */
  sections: { heading: string; body: string[] }[];
  /** The trades and businesses this city actually has a lot of. */
  industries: string[];
  /**
   * Optional questions and answers. Rendered visibly and as FAQPage JSON-LD by
   * PageFaq.astro, so the two always match. Plain text answers only.
   */
  faq?: FaqItem[];
}

export const locations: Location[] = [
  {
    slug: "kennesaw-ga",
    city: "Kennesaw",
    shortName: "Kennesaw",
    description:
      "Web design and local SEO for Kennesaw, GA small businesses. Hand-coded sites at $80 per designed page from one developer you can call, text or email.",
    intro:
      "Small businesses in Kennesaw serve homeowners as well as the students and renters around Kennesaw State University. I build websites that show both what you do, where you work and how to reach you, all from a phone.",
    sections: [
      {
        heading: "Websites For Businesses Near Kennesaw State",
        body: [
          "Kennesaw State brings tens of thousands of students and staff to the area. If they’re your customers, I put your prices, hours and phone number at the top of the page, where they can see them on a phone.",
        ],
      },
      {
        heading: "Rental Turnover And Home Services",
        body: [
          "Property managers need cleaners, HVAC technicians, plumbers and handymen when a tenant moves out. A rental turnover page can list what you do between tenants and ask for the move-in date.",
          "As part of local SEO, I also keep your Google listing matched to your website, so both show the same services, hours and towns.",
        ],
      },
    ],
    industries: [
      "Home services and contractors",
      "Property management",
      "Restaurants and local retail",
      "Auto repair",
      "Professional services",
    ],
  },
  {
    slug: "smyrna-ga",
    city: "Smyrna",
    shortName: "Smyrna",
    description:
      "Web design and local SEO for Smyrna, GA small businesses. Fast hand-coded websites at $80 per designed page, no WordPress and no page builders.",
    intro:
      "Smyrna businesses share customers with the Battery, Cumberland and the rest of south Cobb County. I build websites that show what you do, what sets the price and how to book, so a visitor can decide from a phone.",
    sections: [
      {
        heading: "Compare Your Website With Other Smyrna Businesses",
        body: [
          "Open your website and a competitor’s on your phone. See which one shows the service, the town and the phone number first. I make the same comparison in the free SEO review and send you the first three things I’d fix.",
        ],
      },
      {
        heading: "A Custom Design For Your Smyrna Business",
        body: [
          "I draw every design from scratch around your own photos, services and reviews. You can ask for as many changes as you need before you approve it.",
        ],
      },
    ],
    industries: [
      "Restaurants and bars",
      "Fitness and wellness",
      "Home services and contractors",
      "Real estate",
      "Salons and personal care",
    ],
  },
  {
    slug: "roswell-ga",
    city: "Roswell",
    shortName: "Roswell",
    description:
      "Web design and local SEO for Roswell, GA small businesses. Custom hand-coded sites at $80 per designed page, built for professional service firms.",
    intro:
      "People often look at a website before they call a lawyer, book a dentist or choose a place for dinner. I build websites for Roswell businesses that answer those visitors’ questions and make it easy to get in touch.",
    sections: [
      {
        heading: "Websites For Roswell Law Firms, Advisors And Dental Practices",
        body: [
          "Visitors want to know who they’ll meet, what you help with and what happens at the first appointment. I give each of those a clear place on the site and one obvious way to contact you.",
        ],
      },
      {
        heading: "Websites For Shops And Restaurants In The Historic District",
        body: [
          "Someone already nearby wants your hours, your photos or menu, and directions. I put those at the top on a phone. As part of local SEO, I keep the same details correct on your Google listing.",
        ],
      },
    ],
    industries: [
      "Legal and financial services",
      "Medical and dental practices",
      "Restaurants and hospitality",
      "Retail and galleries",
      "Home services and contractors",
    ],
  },
  {
    slug: "woodstock-ga",
    city: "Woodstock",
    shortName: "Woodstock",
    description:
      "Web design and local SEO for Woodstock, GA small businesses. Hand-coded websites at $80 per designed page, built to rank in a fast-growing market.",
    intro:
      "Someone new to Woodstock may not know which local companies to call. I build websites that show them where you work, what you do and how to reach you.",
    sections: [
      {
        heading: "Help New Woodstock Residents Choose Your Business",
        body: [
          "A person who just moved here may need a dentist, a plumber or a gym. Your homepage can answer the basics on one screen: the areas you cover, your recent work or reviews, and when you’re available.",
        ],
      },
      {
        heading: "Websites For Downtown Woodstock Shops And Restaurants",
        body: [
          "People downtown can look you up on the map before they walk in, so your hours, photos and menu should be correct there and on your website. With local SEO, I check both every month and send you a one page report.",
        ],
      },
    ],
    industries: [
      "Restaurants and breweries",
      "Home services and contractors",
      "Medical and dental practices",
      "Retail and boutiques",
      "Fitness and wellness",
    ],
  },
  {
    slug: "acworth-ga",
    city: "Acworth",
    shortName: "Acworth",
    description:
      "Web design and local SEO for small businesses in Acworth, GA. Custom coded sites at $80 per designed page. Free SEO review within 3 business days.",
    intro:
      "Acworth sits at the north end of Cobb County, where I-75, US 41 and Highway 92 meet Lake Acworth and Lake Allatoona. It's known as the Lake City, and that shapes who searches for local businesses here: people who live in the neighborhoods off Highway 92 and US 41, and people who come up for the lakes in spring and summer.",
    sections: [
      {
        heading: "Acworth Businesses Compete With Kennesaw, Woodstock And Cartersville",
        body: [
          "Acworth borders Kennesaw to the southeast, Woodstock is about 12 miles east on Highway 92 and Cartersville is about 12 miles northwest on US 41. Google's map results don't stop at the city line, so an Acworth plumber or landscaper often shows up next to companies from all three.",
          "Plenty of homes with an Acworth address also sit outside the city limits, in parts of Bartow, Cherokee and Paulding counties. If you work there, a service area page that names those areas tells Google, and the homeowner, that you come to them.",
        ],
      },
      {
        heading: "Lake Season Work Around Lake Acworth And Lake Allatoona",
        body: [
          "The two lakes keep a lot of seasonal work moving: docks and decks, pressure washing, landscaping and other outdoor services. That work gets searched most in spring and summer and drops off in winter.",
          "For a seasonal business, the site needs to be ready before the season starts, with a page for each service people search for. A page that has been live since winter has a better chance of showing up in May than one put up in May.",
        ],
      },
      {
        heading: "New Acworth Homeowners Search For Home Services",
        body: [
          "Acworth grew from about 20,400 people in 2010 to about 22,400 in 2020, according to the US Census. People who just moved in don't have a plumber, a roofer or a lawn service yet, so they search for one and pick from the first few results.",
          "The businesses that show up with a fast site that clearly says what they do and where they work get the first chance at that work. That's the site I build.",
        ],
      },
    ],
    industries: [
      "Home services and contractors",
      "Landscaping and lawn care",
      "Pressure washing and exterior cleaning",
      "Docks, decks and outdoor services",
      "Restaurants and shops in downtown Acworth",
      "Auto repair",
    ],
    faq: [
      {
        q: "Do you work with businesses in Acworth?",
        a: "Yes, I'm from Marietta, a short drive down I-75, and I work with small businesses in Acworth by phone, text and email.",
      },
      {
        q: "Can my site cover customers outside the Acworth city limits?",
        a: "Yes. A service area page can list every town and county you serve, such as Kennesaw, Cartersville and the parts of Bartow, Cherokee and Paulding counties with Acworth addresses.",
      },
      {
        q: "How much does a website cost for an Acworth business?",
        a: "The same as everywhere else I work: $80 per designed page. A 5 page site is $400, paid half to start and half at launch.",
      },
      {
        q: "Can I see the design before I approve it?",
        a: "Yes. After your first payment, I'll email you a full draft of every page so you can see the design before you approve it. You can ask for as many changes as you need. If you're not happy with the design before you approve it, I'll refund everything you've paid.",
      },
    ],
  },
  {
    slug: "canton-ga",
    city: "Canton",
    shortName: "Canton",
    description:
      "Web design and local SEO for small businesses in Canton, GA and Cherokee County. Custom coded sites at $80 per designed page. Free SEO review.",
    intro:
      "Canton is the county seat of Cherokee County, about forty miles north of Atlanta on I-575, with the Etowah River running through the middle of town. It has grown fast: from about 7,700 people in 2000 to about 33,000 in 2020. If you work in home services, your website can introduce you to people who don’t know a local company yet.",
    sections: [
      {
        heading: "Canton Businesses Compete Along I-575",
        body: [
          "Canton sits between Holly Springs to the south and Ball Ground to the north, with Woodstock a little further down I-575. Google's map results don't stop at the city line, so a Canton contractor often shows up next to companies from all three.",
          "A service area page that names the towns you actually cover gives Google something to match, and it tells a homeowner in Holly Springs or Ball Ground right away that you come to them.",
        ],
      },
{
        heading: "New Canton Neighborhoods Mean New Customers For Home Services",
        body: [
          "New subdivisions bring steady demand for HVAC service, landscaping, cleaning and repairs. A homeowner who just moved in doesn't know any local names yet. They search for the service and the town, compare two or three sites and contact the one that answers their questions fastest.",
          "That is where a fast, clear website earns its cost. It should say what you do, which parts of Cherokee County you cover and how to reach you, on a phone, in a few seconds.",
        ],
      },
    ],
    industries: [
      "Home services and contractors",
      "Landscaping and lawn care",
      "Auto repair and tire shops",
      "Restaurants and shops in downtown Canton",
      "Retail along Riverstone Parkway",
      "Medical and professional offices",
    ],
    faq: [
      {
        q: "Do you work with businesses in Canton and the rest of Cherokee County?",
        a: "Yes, I work with small businesses in Canton, Holly Springs, Ball Ground, Woodstock and the rest of Cherokee County by phone, text and email.",
      },
      {
        q: "Should my site have a page for each town I serve?",
        a: "Start with one service area page that names each town. Separate town pages make sense once you have something different to say about each one, such as jobs you've done there.",
      },
      {
        q: "How much does a website cost for a Canton business?",
        a: "$80 per designed page, the same as everywhere I work. A 5 page site is $400, half up front and half at launch.",
      },
      {
        q: "What happens after you send the proposal?",
        a: "If you accept the proposal, I'll invoice you for half up front. Once that payment comes through, I'll design every page, and you can ask for as many design changes as you need. If you don't accept the proposal, you owe nothing.",
      },
    ],
  },
  {
    slug: "cartersville-ga",
    city: "Cartersville",
    shortName: "Cartersville",
    description:
      "Custom coded websites at $80 per designed page for businesses in Cartersville, GA and Bartow County. Local SEO services and a free SEO review.",
    intro:
      "Cartersville is the county seat of Bartow County, about 42 miles northwest of downtown Atlanta on I-75. US 41, US 411 and State Route 20 all run through town, the Etowah River passes nearby, and Lake Allatoona and Red Top Mountain State Park sit just outside the city limits. About 23,200 people lived in the city in 2020, and the businesses here serve customers from across the county.",
    sections: [
      {
        heading: "Show Which Parts Of Bartow County You Serve",
        body: [
          "If you take jobs in Adairsville, Emerson, Euharlee, Kingston or White, name those towns on your website. If you only work in Cartersville, say that too, so people know before they call.",
          "Google's map results favor businesses close to the person searching, so in a spread-out county the website has to make your coverage clear. A service area page that names each town tells Google where you work, and it tells a homeowner in Adairsville or Emerson right away that you come to them.",
        ],
      },
{
        heading: "Manufacturing Employers And The Service Work Around Them",
        body: [
          "Manufacturing is a big part of the Cartersville economy, with employers such as Shaw Industries, Anheuser-Busch and Komatsu, and Piedmont Cartersville Medical Center is in town too. Plants and offices need commercial cleaning, HVAC and electrical work, and the people who work there need the same services at home.",
          "If you take commercial jobs, a separate commercial page lets a facility manager see that right away without reading through your residential services.",
        ],
      },
    ],
    industries: [
      "Home services and contractors",
      "Commercial cleaning and facility services",
      "Tree service and landscaping",
      "Restaurants and shops in downtown Cartersville",
      "Outdoor and lake services near Lake Allatoona",
      "Medical and professional offices",
    ],
    faq: [
      {
        q: "Do you work with businesses in Cartersville and the rest of Bartow County?",
        a: "Yes, my business is based in Marietta, down I-75 in Cobb County, and I work with small businesses across Bartow County by phone, text and email.",
      },
      {
        q: "Should my site have separate pages for residential and commercial work?",
        a: "If you do both, yes. Homeowners and facility managers ask different questions and search with different words, so each needs its own page.",
      },
      {
        q: "How much does a website cost for a Cartersville business?",
        a: "$80 per designed page, the same as everywhere I work. A 5 page site is $400, paid half to start and half at launch.",
      },
      {
        q: "Can I update my hours and services myself?",
        a: "Yes. You get a simple editor for text, photos and prices, so changing your hours takes a minute.",
      },
    ],
  },
  {
    slug: "powder-springs-ga",
    city: "Powder Springs",
    shortName: "Powder Springs",
    description:
      "Web design and local SEO for businesses in Powder Springs, GA, in southwest Cobb County. Custom coded sites at $80 per page. Free SEO review.",
    intro:
      "Powder Springs is in southwest Cobb County, about 22 miles west of downtown Atlanta by US 278 and I-20. The city grew from about 13,900 people in 2010 to about 16,900 in 2020, and it takes its name from the seven springs inside the city limits. Most businesses here are small and local, and most of their customers find them on a phone.",
    sections: [
      {
        heading: "Show Every Town You Serve Around Powder Springs",
        body: [
          "If you’re based in Powder Springs and also take jobs in Austell, Hiram or Dallas, your website should name all four towns. They’re close together on US 278 but sit in two counties, so a customer in Paulding County may not know you go there.",
          "Google's map results don't stop at the county line, so a Powder Springs business shows up next to companies from Hiram and Austell. A service area page that names each town you cover gives Google something to match and tells the homeowner right away that you come to them.",
        ],
      },
{
        heading: "Small Local Companies Compete With Metro Atlanta Advertisers",
        body: [
          "A Powder Springs homeowner who searches for a plumber or a roofer sees results from across southwest Cobb and from large metro Atlanta companies with big ad budgets. A small local company can still hold its own with a site that loads fast, names the towns it covers and makes it easy to get in touch from a phone.",
          "That's the site I build, at $80 per designed page.",
        ],
      },
    ],
    industries: [
      "Home services and contractors",
      "Landscaping and lawn care",
      "Restaurants and shops in downtown Powder Springs",
      "Businesses near the Silver Comet Trail",
      "Auto repair",
      "Cleaning and handyman work",
    ],
    faq: [
      {
        q: "Do you work with businesses in Powder Springs?",
        a: "Yes, my business is based in Marietta, also in Cobb County, and I work with Powder Springs businesses by phone, text and email.",
      },
      {
        q: "Can my site cover Hiram, Austell and Dallas too?",
        a: "Yes. A service area page can name every town you cover, including the ones across the county line in Paulding County.",
      },
      {
        q: "How much does a website cost for a Powder Springs business?",
        a: "$80 per designed page. A 5 page site is $400, with half due to start and half at launch.",
      },
      {
        q: "What do I need to send to get started?",
        a: "Send me your current website address and a list of the pages you want. If you don't have a site yet, send a few lines about your business instead of a website address. I'll reply with a one-page proposal that lists every page, the total price and the timeline.",
      },
    ],
  },
  {
    slug: "dallas-ga",
    city: "Dallas",
    shortName: "Dallas",
    description:
      "Web design for businesses in Dallas, GA and Paulding County. Custom coded sites at $80 per designed page. Local SEO and a free SEO review.",
    intro:
      "Dallas is the county seat of Paulding County, about 30 miles from downtown Atlanta. US 278 runs through town, where it meets State Routes 61 and 120, and the Silver Comet Trail crosses the county. The city grew from about 11,500 people in 2010 to about 14,000 in 2020, and Paulding County grew from about 142,000 to about 169,000 over the same years.",
    sections: [
      {
        heading: "A Dallas, Georgia Website Has To Say Georgia",
        body: [
          "Dallas, Texas is a much bigger city with the same name, so a search for a plumber or a roofer in Dallas can pull up results from Texas. Your customers know where they live, but Google needs the help. Your page titles, your service area page and your Google Business Profile should all say Dallas, GA and Paulding County.",
          "Naming the places around you that only exist in Georgia, like Hiram and the other Paulding County towns you cover, makes the location clear to Google and to the person reading.",
        ],
      },
      {
        heading: "Paulding County Is One Of The Fastest Growing Counties In Georgia",
        body: [
          "The New Georgia Encyclopedia lists Paulding among the fastest-growing counties in the state, and parts of it have become bedroom communities for Cobb County and Atlanta. Every new household needs HVAC service, lawn care, cleaning and repairs, and most of them don't know any local names yet.",
          "People searching after a move compare two or three results on a phone and contact whichever one answers their questions fastest. A fast site that names the Paulding towns you serve gets that first chance.",
        ],
      },
],
    industries: [
      "Home services and contractors",
      "HVAC, lawn care and cleaning for new homeowners",
      "Cleaning services",
      "Restaurants and shops in downtown Dallas",
      "Auto repair",
      "Medical and professional offices",
    ],
    faq: [
      {
        q: "Do you work with businesses in Dallas and the rest of Paulding County?",
        a: "Yes, I work with small businesses in Dallas, Hiram and across Paulding County by phone, text and email.",
      },
      {
        q: "How do I keep my site from being confused with Dallas, Texas?",
        a: "Use Dallas, GA in your page titles, name Paulding County and the towns you serve on a service area page and keep the same address on your Google Business Profile. I set the titles and the service area page up as part of the build.",
      },
      {
        q: "How much does a website cost for a Dallas, GA business?",
        a: "$80 per designed page. A 5 page site is $400, paid half up front and half at launch.",
      },
      {
        q: "What if I don't like the design?",
        a: "Design changes are unlimited, and you can get a full refund any time before you approve the design.",
      },
    ],
  },
];

export type ProjectStatus = "for-sale" | "live" | "shipped";

/**
 * A case study in PM order: problem, who it's for, evidence, options considered,
 * decision (approach), what we built, team, timeline, results, how we'll measure it,
 * what went wrong, what's next. Every PM field is optional and only renders when
 * filled, so nothing is ever a placeholder. Only real, defensible facts go here.
 */
export type CaseStudy = {
  problem: string;
  /** Who the product is for, most important first. */
  users?: { who: string; detail: string }[];
  /** What we learned from real people or data, and how much weight it carries. */
  evidence?: { summary: string; findings: string[] };
  /** The options weighed. Exactly the chosen ones carry `chosen: true`. */
  options?: { option: string; verdict: string; chosen?: boolean }[];
  /** The decision: what we chose and why. */
  approach: string;
  whatIBuilt: string[];
  /** Who owned what. `me` marks my role. */
  team?: { role: string; owns: string; me?: boolean }[];
  timeline?: { when: string; what: string }[];
  /** Measured results, each with what it counts. */
  results?: { value: string; label: string }[];
  /** How success will be measured, for products still being validated. */
  measure?: {
    northStar: string;
    definition?: string;
    signals: { name: string; detail: string }[];
  };
  wentWrong?: string[];
  next?: string[];
  outcome: string;
  outcomeStat?: { value: string; label: string };
  screenshots?: { src: string; alt: string; caption?: string }[];
  subProjects?: {
    name: string;
    tagline: string;
    description: string;
    image?: string;
  }[];
  cta?: { label: string; href: string; note?: string };
  learnings?: string[];
};

/**
 * A project's chapter in the home page Work section, where each startup takes over the
 * screen in its own brand colours. Every value here is shown at poster size, so every
 * value must be true and match the case study below it.
 */
export type Showcase = {
  /** Which side the product images sit on at desktop widths. */
  media: "right" | "left";
  /** The wipe that brings the chapter in, built from what the company does. */
  wipe: "candles" | "lid" | "calendar";
  theme: {
    /** The flat brand field. */
    bg: string;
    /** Body text. */
    ink: string;
    /** The name and the big number, when they differ from `ink`. */
    display?: string;
    /** Small marks: the status dot and the focus ring. */
    accent: string;
  };
  /** The one-liner under the name. */
  line: string;
  status: string;
  /** The one number the chapter is built around. Its digits roll in. */
  big: { value: string; caption: string };
  /** Where `big` came from, drawn as a bar. Shares add up to 100. */
  split?: { label: string; value: string; share: number }[];
  facts: { value: string; label: string }[];
  role: string;
  site?: { label: string; href: string };
  /**
   * The first shot is the main one; a second `photo` sits on it as a print. A screen bleeds
   * off the stage edge unless `frame: "whole"`, for shots where every part is the evidence.
   */
  shots: { src: string; alt: string; width: number; height: number; kind: "screen" | "photo"; frame?: "bleed" | "whole" }[];
};

export type Project = {
  id: string;
  index: string;
  name: string;
  tagline: string;
  status: ProjectStatus;
  statusLabel: string;
  year: string;
  metrics: { value: string; label: string }[];
  description: string;
  bullets: string[];
  stack: string[];
  role: string;
  previewImage: string;
  hero: { src: string; alt: string; aspect: string };
  gallery: { src: string; alt: string }[];
  links?: { label: string; href: string }[];
  websiteUrl?: string;
  showcase: Showcase;
  caseStudy: CaseStudy;
};

export const projects: Project[] = [
  {
    id: "lazybull",
    index: "01",
    name: "LazyBull",
    tagline: "Quant trading, without the PhD. Still building.",
    status: "live",
    statusLabel: "live · building",
    year: "2026",
    metrics: [
      { value: "2", label: "days to v1" },
      { value: "9", label: "early testers" },
      { value: "3", label: "co-founders" },
    ],
    description:
      "One platform where traders, students and developers learn quant trading, practice it on real data and trade with evidence. On a three-person founding team, I own the product's UX flow, positioning and research.",
    bullets: [
      "Positioned it as quant trading without the PhD: learn, practice and trade in one loop.",
      "Designed the UX flow across learning, the quant workbench and the trading terminal.",
      "Synthesized feedback from 9 early testers into product priorities.",
      "Chose AI as a teacher, never an oracle: white-box models, paper trading first.",
    ],
    stack: ["Next.js", "AI agents", "Charts", "Paper trading"],
    role: "Co-founder · CMO/CFO · product UX, positioning, research",
    previewImage: "/assets/Lazybull1.png",
    hero: {
      src: "/assets/Lazybull1.png",
      alt: "LazyBull dashboard with AI overlay",
      aspect: "16 / 10",
    },
    websiteUrl: "https://lazybull.us",
    showcase: {
      media: "right",
      wipe: "candles",
      theme: { bg: "#00F884", ink: "#050505", accent: "#050505" },
      line: "Quant trading, without the PhD.",
      status: "Live, still building",
      big: { value: "2 days", caption: "From idea to a working v1 as a team of three, 3 to 5 May 2026." },
      facts: [
        { value: "141", label: "commits in three weeks of July" },
        { value: "9", label: "early testers whose feedback set our priorities" },
        { value: "3", label: "co-founders: a CTO, a CEO and me" },
      ],
      role: "My role: co-founder, CMO/CFO. Product UX, positioning, research.",
      site: { label: "lazybull.us", href: "https://lazybull.us" },
      shots: [
        {
          src: "/assets/work/lazybull-workbench.webp",
          alt: "LazyBull's options workbench (July 2026): drag across strikes to build a strategy, over a live options chain",
          width: 1380,
          height: 780,
          kind: "screen",
        },
      ],
    },
    gallery: [
      { src: "/assets/Lazybull2.png", alt: "LazyBull AI analysis panel" },
      { src: "/assets/LazyBull3.png", alt: "LazyBull learning module" },
      { src: "/assets/LazyBull4.png", alt: "LazyBull quant model view" },
    ],
    caseStudy: {
      problem:
        "Retail trading has boomed, but the profits have gone to firms that trade with algorithms: 87.7% of individual F&O traders in India lost money in FY26, per SEBI. Quant trading takes seven disciplines, from markets and statistics to programming and risk, and people learn them in fragments: forums, unverified \"academies\" and courses that cost lakhs. Nothing connects learning, practice and trading.",
      users: [
        { who: "Aspiring quants", detail: "Students and young engineers who want a quant career and proof of skill. Our beachhead: Indian engineering campuses, reached through contests." },
        { who: "Self-directed traders", detail: "F&O traders in India and options traders in the US who want a method, not tips." },
        { who: "Developers", detail: "Engineers who want to apply their code to markets." },
      ],
      evidence: {
        summary:
          "Nine early testers so far: five reached by direct outreach and four through our Discord. It's opinions, not behavior yet, so we treat it as direction, not proof.",
        findings: [
          "Newer traders liked having charts, AI, strategy tools and courses in one place, but most hadn't explored it all. Discovery is the problem.",
          "An experienced trader pushed back: looking like a pro terminal isn't the same as making traders profitable. Validate data, backtests and execution first.",
          "An active trader said missing broker integrations are what stop him using it day to day.",
          "An options trader wanted deeper volatility tools; the IV percentile and probability cone landed well.",
          "A non-technical supporter needed it simpler to understand.",
        ],
      },
      options: [
        { option: "AI as an oracle", verdict: "Buy and sell signals with confidence scores. In India, signals count as advice that needs SEBI registration, and a black-box call teaches nothing." },
        { option: "A no-code strategy builder", verdict: "It hides the logic, so users can't tell why a strategy works. Pro tools assume expertise and no-code tools hide the logic; we wanted the layer in between." },
        { option: "A $100k paper account", verdict: "Swapped for a $5k starter that refills every 3 days, so practice stays realistic instead of becoming a game." },
        { option: "AI as a teacher", verdict: "White-box models explained in plain English, risk shown before returns, paper trading first, and live trading only later, through regulated brokers.", chosen: true },
      ],
      approach:
        "Programming got easier in layers: C, then Java, then Python, then AI assistants. Quant trading never had its Python moment. Pro tools assume expertise and no-code tools hide the logic, so we're building the layer in between: learn, practice and trade in one loop, with evidence built in.",
      whatIBuilt: [
        "A trading view with an options chain, and a Greeks page showing all five Greeks.",
        "A quant workbench: several bots analyze the same stock, and you see where they agree and disagree, in plain English.",
        "Learn pages: a guided onboarding narrative and a page for each bot.",
        "Paper trading with a portfolio page and honest account-value accounting, starting at $5k and refilling every 3 days.",
        "A Pro mode with a rebuilt order ticket, and a neural network that runs in the user's own browser.",
      ],
      team: [
        { role: "CTO", owns: "Engineering: how the product works, end to end." },
        { role: "CMO/CFO (me)", owns: "The product's UX flow, positioning and research.", me: true },
        { role: "CEO", owns: "Growth, operations and networking." },
      ],
      timeline: [
        { when: "May 2026", what: "The idea, and a first version in 2 days (3 to 5 May). Live on 14 May." },
        { when: "June", what: "Ideation: positioning, strategy and the pitch deck." },
        { when: "July", what: "The rebuild: 141 commits in three weeks, adding pricing, Greeks, a portfolio, safety pages and the Pro ticket." },
        { when: "Now", what: "A working prototype, getting ready for a private beta." },
      ],
      results: [
        { value: "2 days", label: "to the first version" },
        { value: "141", label: "commits in the July rebuild" },
        { value: "9", label: "early testers' feedback, turned into priorities" },
      ],
      measure: {
        northStar: "Learners who ship a validated strategy",
        definition:
          "A strategy counts as validated when it passes look-ahead and cost checks and holds up on data it has never seen.",
        signals: [
          { name: "Activation", detail: "Share of sign-ups who finish a first lesson and solve a first problem in week one." },
          { name: "Retention", detail: "Learners still practicing every week, four weeks after joining." },
          { name: "Willingness to pay", detail: "Conversion from the free curriculum to Plus at ₹499 / $12 a month." },
          { name: "Evidence quality", detail: "Share of user strategies that pass out-of-sample and cost checks." },
        ],
      },
      wentWrong: [
        "We added too many concepts at once: an academy, a playground, two terminal modes, a community and a marketplace roadmap, with no users to tell us which mattered. Testers liked the breadth but hadn't explored most of it.",
        "About a quarter of the July commits went into the homepage, and we still have no product analytics to show what people actually do.",
        "Our feedback is opinions, not behavior. Compliments are easy to collect, so the beta has to measure what people do.",
      ],
      next: [
        "A private beta with campus quants first, reached through contests.",
        "Instrument the funnel before adding features: sign-up, first lesson, first problem solved, still practicing in week four.",
        "Fix discovery first with simpler onboarding, then broker integrations, the active trader's blocker.",
        "Test the price: free to Plus conversion at ₹499 / $12 a month.",
      ],
      outcome:
        "Not a result yet: a thesis with a working prototype. The beta has to prove four things: that learners activate, come back, pay, and ship strategies that hold up.",
      outcomeStat: { value: "9", label: "early testers so far" },
    },
  },
  {
    id: "frags-n-flavs",
    index: "02",
    name: "Frags n Flavs",
    tagline: "Premium instant gifting. ₹50k in sales.",
    status: "shipped",
    statusLabel: "sold IRL · wound down",
    year: "Feb–Apr 2026",
    metrics: [
      { value: "₹50K", label: "revenue" },
      { value: "2", label: "Gurgaon stalls" },
      { value: "6", label: "weeks to live" },
    ],
    description:
      "Premium gifting, instant. Customizable boxes for personal and corporate use. A team of three: I built the storefront, designed the product and ran social media, our CEO ran operations, and our sales lead sold at two stalls in Gurgaon.",
    bullets: [
      "From idea to a live storefront in about 6 weeks, inside a college startup accelerator.",
      "Website orders were few but big (₹25k); stall sales were frequent but small (₹17k).",
      "About 11 corporate inquiries from week 4; one became a 15-box order.",
      "Designed the box configurator and the checkout flow end to end.",
    ],
    stack: ["Custom storefront", "Box configurator", "IRL ops", "Corporate gifting"],
    role: "Co-founder · CTO/CMO · website, product design, social",
    previewImage: "/assets/fragsnflavswebsite.png",
    hero: {
      src: "/assets/fragsnflavswebsite.png",
      alt: "Frags n Flavs storefront",
      aspect: "16 / 10",
    },
    websiteUrl: "https://fragsnflavs.com",
    showcase: {
      media: "left",
      wipe: "lid",
      theme: { bg: "#18235C", ink: "#F3E8D2", display: "#EDC35C", accent: "#EDC35C" },
      line: "Premium instant gifting.",
      status: "Sold to real buyers from March to April 2026, then wound down.",
      big: { value: "₹50k", caption: "in sales: two stalls in Gurgaon, the website I built and one corporate order." },
      split: [
        { label: "Stalls", value: "₹17k", share: 34 },
        { label: "Website", value: "₹25k", share: 50 },
        { label: "Corporate", value: "₹8k", share: 16 },
      ],
      facts: [
        { value: "51", label: "boxes sold" },
        { value: "~6 weeks", label: "from idea to launch" },
        { value: "₹200–300", label: "margin per box" },
      ],
      role: "My role: co-founder, CTO/CMO. Brand, box design, storefront and socials.",
      site: { label: "fragsnflavs.com", href: "https://fragsnflavs.com" },
      shots: [
        {
          src: "/assets/work/fnf-storefront.webp",
          alt: "The Frags n Flavs storefront: “Luxury Wrapped Gifts as Emotion” over gold and blue satin",
          width: 2000,
          height: 1250,
          kind: "screen",
        },
        {
          src: "/assets/work/fnf-box.webp",
          alt: "A Frags n Flavs gift box in black and gold beside an open one holding a cookie jar and snack pouches",
          width: 722,
          height: 760,
          kind: "photo",
        },
      ],
    },
    gallery: [
      { src: "/assets/FRAGSNFLAVS.png", alt: "Frags n Flavs box" },
      { src: "/assets/fragsnflavs1.png", alt: "Frags n Flavs product" },
    ],
    caseStudy: {
      problem:
        "Gifting in India is bimodal: either generic (vouchers and branded baskets you've seen a hundred times) or slow (custom artisan work with 2 to 3 weeks of lead time). Premium, instant and customizable didn't exist together. Companies have the same problem at ten times the scale: they need branded gifts in days, not weeks.",
      users: [
        { who: "Last-minute personal gifters", detail: "People who want something premium today, not in two weeks." },
        { who: "People passing by", detail: "Residents and office workers at a Gurgaon residential block and the Cyberscape tower, where the stalls stood." },
        { who: "Companies", detail: "Teams that need branded gifts in bulk, fast. They got it immediately: they couldn't find good boxes in bulk anywhere." },
      ],
      evidence: {
        summary: "What the stalls, the site and the inquiries showed us:",
        findings: [
          "Personal buyers needed an occasion. With no festival or gifting season on, people at the stalls liked the boxes but had no reason to buy yet.",
          "Online orders were few but big: 3 orders, 25 boxes, ₹25k. Stall sales came more often but were small: 7 to 8 orders, 11 boxes, ₹17k.",
          "The smallest box sold best: coffee jars, cookies and coffee pouches.",
          "Companies understood it at once. About 11 corporate inquiries came in from week 4, all about bulk gifting.",
        ],
      },
      options: [
        { option: "Website first, then wait for search traffic", verdict: "Far too slow to reach first customers." },
        { option: "Fully custom gifts", verdict: "Custom work kills the \"instant\" part." },
        { option: "Curated boxes, sold at stalls first", verdict: "Pre-curated boxes with on-the-fly customization, sold in high-traffic spots for instant trust and cash, with the storefront alongside.", chosen: true },
      ],
      approach:
        "Pre-curated boxes with on-the-fly customization. Build the storefront for online demand, but don't wait for search traffic to compound: put physical stalls in high-traffic locations (a residential block and a tech park) for instant trust and cash. Split three ways: operations and growth with our CEO, selling with our sales lead, and the storefront, product design and social media with me.",
      whatIBuilt: [
        "A custom storefront with a box configurator: pick the box, pick the contents, see the price update live.",
        "A checkout flow built for impulse, because gifting is emotional, not analytical.",
        "Social media pages for the brand, alongside two stalls the team ran: one residential, one in a corporate tower (Cyberscape, Gurgaon).",
        "The brand from scratch: name, logo, box design and voice.",
      ],
      team: [
        { role: "CEO", owns: "Growth and operations." },
        { role: "CTO/CMO (me)", owns: "The website, product design and social media.", me: true },
        { role: "Sales lead", owns: "Selling." },
      ],
      timeline: [
        { when: "February 2026", what: "Joined a startup accelerator that came to our college, and built the storefront." },
        { when: "Mid-March", what: "Launched: two stalls in Gurgaon and the website." },
        { when: "Week 4", what: "Corporate inquiries started coming in." },
        { when: "April", what: "Last sale: a 15-box corporate order. The accelerator wrapped up after about three months." },
        { when: "After", what: "We kept going for a while, then wound down when I moved to LazyBull." },
      ],
      results: [
        { value: "₹50k", label: "in sales: ₹17k stalls, ₹25k website, ₹8k corporate" },
        { value: "51", label: "boxes sold: 11 at stalls, 25 online, 15 corporate" },
        { value: "₹200 to 300", label: "margin per box" },
        { value: "11 → 1", label: "corporate inquiries to orders" },
      ],
      wentWrong: [
        "We launched personal gift boxes outside any gifting season, so walk-up buyers had no reason to buy yet.",
        "Ten of about 11 corporate inquiries never got a follow-up, even though bulk gifting was the clearest demand we saw.",
        "It lived inside a three-month accelerator. When that ended and I moved to LazyBull, sales stopped.",
      ],
      learnings: [
        "Demand follows occasions: a personal gift box needs a festival or a season, so launch timing matters as much as the product.",
        "The real customer was corporate bulk gifting. Next time, lead with it and follow up every inquiry.",
        "What I'd redo first: the execution plan, the box designs and the website.",
      ],
      outcome:
        "₹50k in sales between mid-March and April: ₹17k at the stalls, ₹25k from three website orders and ₹8k from one corporate order. The clearest signal was corporate bulk gifting, and we under-served it.",
      outcomeStat: { value: "₹50k", label: "in sales, team of three" },
    },
  },
  {
    id: "starscale",
    index: "03",
    name: "StarScale",
    tagline: "My one-person web studio. The Hollywood's booking system in about 10 days.",
    status: "shipped",
    statusLabel: "shipped · one client",
    year: "2025",
    metrics: [
      { value: "~10", label: "days to ship" },
      { value: "1", label: "client, on budget" },
      { value: "300+", label: "visitors (client-reported)" },
    ],
    description:
      "Its client was The Hollywood, a rooftop restaurant with boutique rooms and an events space in Punjab. I designed and built the whole site, and the booking and database systems behind it, in about 10 days.",
    bullets: [
      "Designed and built The Hollywood's whole site: overview, accommodations, dining, experiences, offers, location and contacts.",
      "Built online booking for the restaurant, the rooftop bar and private events, behind a Google sign-in.",
      "Built the database that keeps every booking on track.",
      "Shipped in about 10 days, on budget. The client reports 300+ visitors.",
    ],
    stack: ["Web design", "Booking flow", "Database", "Google sign-in"],
    role: "Founder · solo · design, build, booking + database",
    previewImage: "/assets/work/hollywood-site.webp",
    hero: {
      src: "/assets/work/hollywood-site.webp",
      alt: "The Hollywood's website: the “Explore The Hollywood” hero with its booking bar. Guests in the background photo are blurred.",
      aspect: "16 / 10",
    },
    websiteUrl: "https://thehollywood.in",
    showcase: {
      media: "right",
      wipe: "calendar",
      theme: { bg: "#ECE0C8", ink: "#1E150E", accent: "#A0722A" },
      line: "My one-person web studio.",
      status: "Client: The Hollywood, a rooftop restaurant with boutique rooms in Punjab.",
      big: { value: "10 days", caption: "About how long it took to ship The Hollywood's booking and database system, solo." },
      facts: [
        { value: "1 client", label: "delivered on budget" },
        { value: "300+", label: "visitors, as reported by the client" },
        { value: "Still live", label: "at thehollywood.in" },
      ],
      role: "My role: founder. Design, build, booking and database.",
      site: { label: "thehollywood.in", href: "https://thehollywood.in" },
      shots: [
        {
          src: "/assets/work/hollywood-site.webp",
          alt: "The Hollywood's website: the “Explore The Hollywood” hero with its booking bar for date, type and guests. Guests in the background photo are blurred.",
          width: 2000,
          height: 1250,
          kind: "screen",
          frame: "whole",
        },
      ],
    },
    gallery: [],
    caseStudy: {
      problem:
        "The Hollywood, a rooftop restaurant with boutique rooms and an events space in Punjab, needed guests to book online and one system to keep every booking on track.",
      users: [
        { who: "The Hollywood's guests", detail: "People booking a table at the restaurant, a spot at the rooftop bar, or a private event." },
        { who: "The Hollywood's team", detail: "Who needed every booking in one place." },
      ],
      approach:
        "One studio, one client, done properly. Design and build the whole site, and put the booking flow and the database behind it at the centre, so every booking lands in one place.",
      whatIBuilt: [
        "The whole site: overview, accommodations, dining, experiences, offers, location and contacts.",
        "A booking flow: pick a date, what you're booking (the restaurant, the rooftop bar or a private event) and how many guests, after signing in with Google.",
        "The database that stores and tracks every booking.",
      ],
      results: [
        { value: "~10 days", label: "from start to launch, solo" },
        { value: "On budget", label: "everything delivered within the agreed budget" },
        { value: "300+", label: "visitors, as reported by the client" },
      ],
      wentWrong: [
        "Revisions took the longest. I kept refining it because I wanted it perfect.",
      ],
      learnings: [
        "Agree on the number of revision rounds before the build starts.",
      ],
      outcome:
        "The Hollywood's site is live at thehollywood.in, with online booking for the restaurant, the rooftop bar and private events. One client, delivered solo and on budget.",
      outcomeStat: { value: "~10 days", label: "to a live booking system" },
    },
  },
];

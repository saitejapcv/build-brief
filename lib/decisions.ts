const NUM =
  "(?:\\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)";
const PAGE = "(?:pages?|screens?|views?)";

export type DecisionSpec = {
  id: string;
  label: string;
  priority: number;
  patterns: RegExp[];
  concrete: RegExp[];
  /** True when a keyword hit alone is not enough to count as confirmed. */
  requireConcrete: boolean;
  missingQuestion: string;
  why: string;
};

/** The 13 fixed project decisions. Missing status comes from this list only. */
export const DECISIONS: DecisionSpec[] = [
  {
    id: "scope",
    label: "Scope: what is built",
    priority: 1,
    patterns: [
      new RegExp(`\\b${NUM}[\\s-]*${PAGE}\\b`, "i"),
      /\b(pages?|screens?|homepage|home page|landing page|web ?site|web ?app|webapp|mobile app|dashboard|portfolio|blog|online store|e-?commerce|shop|platform|site)\b/i,
    ],
    concrete: [
      new RegExp(`\\b${NUM}[\\s-]*${PAGE}\\b`, "i"),
      /\b(single|one)[\s-]page\b/i,
      /\b(following|these|listed)\s+(pages|screens|sections)\b/i,
      /\b(?!this\b|that\b|the\b|each\b|every\b|next\b|first\b|last\b|same\b|one\b)[a-z][a-z-]{2,}\s+page\b/i,
      /\bhomepage\b/i,
    ],
    requireConcrete: true,
    missingQuestion:
      "How many pages or screens does the project need, and which ones are they?",
    why: "The page list sets the size of the work and the price.",
  },
  {
    id: "deadline",
    label: "Deadline: when it is needed",
    priority: 2,
    patterns: [
      /\b(deadline|due|launch|deliver|go[- ]?live|timeline|date|by|before|later|weeks?|days?|months?|end of (this |the |next )?(week|month|quarter|year)|month[- ]end|next (week|month)|asap|as soon as possible|quickly|soon|urgent|rush)\b/i,
    ],
    concrete: [
      // Month names must be capitalised, so "we may want" is not read as May.
      /\b(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\b/,
      /\b(january|february|march|april|june|july|august|september|october|november|december)\b/i,
      /\b20\d{2}\b/,
      /\b(in|within|by|before|after)\s+(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s*(days?|weeks?|months?)\b/i,
      /\b\d{1,2}[/-]\d{1,2}([/-]\d{2,4})?\b/,
      /\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i,
      /\b(end of (this |the |next )?(week|month|quarter|year)|month[- ]end|next (week|month))\b/i,
    ],
    requireConcrete: true,
    missingQuestion:
      "What is the exact date the work must be live, and is that date fixed?",
    why: "A date decides the plan, the price and what can be built in time.",
  },
  {
    id: "done",
    label: "Definition of done",
    priority: 3,
    patterns: [
      /\b(definition of done|acceptance|accept(ed)?|approv(e|al)|sign[- ]?off|final review|go[- ]?live|tested|no bugs|works on)\b/i,
    ],
    concrete: [
      /\b(tested|works on (mobile|desktop|all)|no (bugs|errors)|sign[- ]?off|accepted by|approval from)\b/i,
    ],
    requireConcrete: true,
    missingQuestion:
      "What must be true for you to accept the work as finished?",
    why: "Without a test for 'finished', the client and the builder disagree at the end.",
  },
  {
    id: "content",
    label: "Content and assets",
    priority: 4,
    patterns: [
      /\b(content|copy|copywriting|text|images?|photos?|pictures?|logo|brand assets?|product data|catalogue?|menus?|brochure)\b/i,
    ],
    concrete: [
      /\b(we|i|client|they|our team)\b[^.]{0,60}\b(provide|send|share|supply|give|deliver)\b/i,
      /\b(content|copy|photos?|images?)\s+(is|are)\s+ready\b/i,
      /\b(use|reuse)\s+our\s+(existing|current)\b/i,
    ],
    requireConcrete: true,
    missingQuestion:
      "Who provides the text, images and logo, and when will they arrive?",
    why: "Content that arrives late delays the launch, and missing assets stop the build.",
  },
  {
    id: "budget",
    label: "Budget and payment",
    priority: 5,
    patterns: [
      /\b(budget|cost|price|pricing|payment|pay|paid|invoice|fee|quote|estimate)\b/i,
      /[$₹€£]/,
    ],
    concrete: [
      /[$₹€£]\s?\d/,
      /\b\d[\d,.]*\s*(dollars?|rupees?|usd|inr|eur|gbp|euros?)\b/i,
      /\b(budget|pay|paying|paid|cost|price|fee)\b[^.\n]{0,18}\d/i,
      /\b(total|sum)\s+of\s+[$₹€£]?\s?\d/i,
    ],
    requireConcrete: true,
    missingQuestion:
      "What budget range is approved for this work, and how is payment split?",
    why: "Without a number, the scope cannot be matched to what the client will pay.",
  },
  {
    id: "features",
    label: "Core features",
    priority: 6,
    patterns: [
      /\b(features?|functionality|forms?|login|sign ?up|sign ?in|accounts?|payments?|checkout|cart|search|filters?|booking|reservations?|registrations?|newsletter|upload|download|live chat|comments?|notifications?|admin( panel)?|integrations?|api|contact us|contact form|maps?|sliders?|carousels?)\b/i,
    ],
    concrete: [
      /\b(contact|registration|signup|sign-up|order|booking|application|feedback)\s+form\b/i,
      /\b(contact form|contact us form|login|log ?in|sign ?up|sign ?in|payment|checkout|cart|search bar|search box|booking|reservation|registration|newsletter|upload|download|live chat|comments?|notifications?|admin panel|api|integration|google maps?|slider|carousel)\b/i,
    ],
    requireConcrete: true,
    missingQuestion:
      "Which actions must a visitor be able to do on the site, and which are out of scope?",
    why: "Features are most of the work, so each one must be named.",
  },
  {
    id: "audience",
    label: "Audience",
    priority: 7,
    patterns: [
      /\b(audience|users?|visitors?|customers?|clients?|readers?|students?|members?|shoppers?|guests?|target)\b/i,
    ],
    concrete: [
      /\b(for|aimed at|targeting)\s+(our|my|the)?\s*(customers|users|students|members|visitors|clients|businesses|locals|residents|patients|guests)\b/i,
    ],
    requireConcrete: false,
    missingQuestion: "Who is the site for, and what should they do first?",
    why: "The audience decides the words, the layout and the priority of the pages.",
  },
  {
    id: "design",
    label: "Design direction",
    priority: 8,
    patterns: [
      /\b(design|look|looks|style|brand|branding|colou?rs?|palette|fonts?|typography|theme|layout|template|modern|clean|minimal|minimalist|professional|sleek|beautiful|attractive|elegant|creative)\b/i,
      /\b(like|similar to|inspired by|same as)\s+[A-Z][\w&.'-]*/,
    ],
    concrete: [
      /#[0-9a-f]{6}\b/i,
      /\b(colou?rs?|palette)\s*(are|is|should be|:)\b/i,
      /\b(brand|logo)\s*(guidelines?|colou?rs?|colors?|files?)\b/i,
      /\b(font|typeface)\s*(is|should be|:)/i,
      // A named reference is a real direction, even without a colour or font.
      /\b(like|similar to|inspired by|same as)\s+[A-Z][\w&.'-]*/,
      /\b(look|looks|feel|style|design)\b[^.\n]{0,24}\blike\b/i,
    ],
    requireConcrete: false,
    missingQuestion:
      "Please share two example sites you like, or the brand colours and fonts to use.",
    why: "A look that is only described in adjectives cannot be checked or accepted.",
  },
  {
    id: "platform",
    label: "Platform and technology",
    priority: 9,
    patterns: [
      /\b(wordpress|shopify|webflow|wix|squarespace|react|next\.?js|vue|angular|node|python|django|laravel|php|html|css|figma|flutter|ios|android|mobile|desktop|browser|responsive|platform|cms|framework|technology|tech stack|existing site)\b/i,
    ],
    concrete: [],
    requireConcrete: false,
    missingQuestion:
      "Must the work use an existing platform, CMS or tool, or is that your choice?",
    why: "The platform fixes the tools, the cost and the handover format.",
  },
  {
    id: "hosting",
    label: "Hosting and domain",
    priority: 10,
    patterns: [
      /\b(host(ing|ed|s)?|deploy(ment|ed)?|domain|server|vercel|netlify|aws|azure|gcp|google cloud|firebase|heroku|digitalocean|url|subdomain|dns|ssl)\b/i,
    ],
    concrete: [],
    requireConcrete: false,
    missingQuestion:
      "Where will the site be hosted, and which domain name should it use? Who pays for both?",
    why: "Someone must own the host and the domain, or the site cannot go live.",
  },
  {
    id: "revisions",
    label: "Feedback and revisions",
    priority: 11,
    patterns: [
      /\b(revisions?|rounds?|changes|edits?|rework|iterations?|feedback|review)\b/i,
    ],
    concrete: [/\b\d+\s*(rounds?|revisions?|iterations?)\b/i],
    requireConcrete: true,
    missingQuestion:
      "How many rounds of changes are included before the work is final?",
    why: "Unlimited changes make the price and the end date impossible to hold.",
  },
  {
    id: "deliverables",
    label: "Deliverables and handover",
    priority: 12,
    patterns: [
      /\b(deliverables?|source (code|files?)|files?|repository|repo|git(hub)?|figma|design files?|credentials|access|documentation|docs|handover|hand[- ]?off|export|assets)\b/i,
    ],
    concrete: [
      /\b(source (code|files?)|repo(sitory)?|figma files?|design files?|credentials|admin access|documentation|handed over|handover|final files?|export)\b/i,
    ],
    requireConcrete: true,
    missingQuestion:
      "What must you receive at the end: source code, design files, account access, or all three?",
    why: "If the handover is not agreed, the client can be locked out of their own project.",
  },
  {
    id: "support",
    label: "Support after launch",
    priority: 13,
    patterns: [
      /\b(support|maintain|maintenance|updates?|bug fixes|warranty|after launch|post[- ]?launch|ongoing|training)\b/i,
    ],
    concrete: [
      /\b\d+\s*(months?|years?)\s+of\s+(support|maintenance)\b/i,
      /\b(maintenance|support)\s+(plan|contract|period)\b/i,
      /\bbug fixes? for\b/i,
    ],
    requireConcrete: false,
    missingQuestion:
      "Do you need support or updates after launch? If yes, for how long and what is covered?",
    why: "Support is either in the price or it is a surprise cost later.",
  },
];

export const DECISION_BY_ID = new Map(DECISIONS.map((d) => [d.id, d]));

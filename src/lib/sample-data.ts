import type { Box2D } from "./analysis";

/** Sample screenshots are drawn on a 600 x 800 canvas; this converts pixels to box_2d. */
const px = (x: number, y: number, w: number, h: number): Box2D => [
  Math.round((y / 800) * 1000),
  Math.round((x / 600) * 1000),
  Math.round(((y + h) / 800) * 1000),
  Math.round(((x + w) / 600) * 1000),
];

export type Sample = {
  id: string;
  label: string;
  image: string;
  /** Raw analysis JSON; normalized by normalizeResult before display. */
  result: unknown;
};

/** Sample 1: the exact analysis JSON supplied for the bill summary screenshot. */
const sample1: unknown = {
  "risk_score": "High",
  "advertised_price": "₹80",
  "true_total_price": "₹177.09",
  "hidden_extra_cost": "₹97.09",
  "summary": "Multiple drip fees and a pre-selected ₹4 donation more than double your ₹80 item cost to a ₹177.09 checkout total.",
  "patterns_found": [
    {
      "type": "Drip Pricing",
      "box_2d": [
        342,
        58,
        395,
        942
      ],
      "element_text": "Restaurant packaging charges ₹8",
      "explanation": "An extra ₹8 packaging fee is revealed only in the final bill summary rather than in the menu price.",
      "how_to_avoid": "Check the final bill summary before paying or choose another restaurant without packaging fees."
    },
    {
      "type": "Drip Pricing",
      "box_2d": [
        415,
        58,
        468,
        942
      ],
      "element_text": "Delivery partner fee for 1 km ₹60",
      "explanation": "A steep ₹60 delivery charge for a 1 km distance is added late in the checkout breakdown.",
      "how_to_avoid": "Compare total delivery costs across apps or consider picking up the order directly if nearby."
    },
    {
      "type": "Drip Pricing",
      "box_2d": [
        491,
        58,
        516,
        942
      ],
      "element_text": "Platform fee ₹14.99",
      "explanation": "A mandatory ₹14.99 platform fee is tacked onto the bill at checkout on top of item and delivery prices.",
      "how_to_avoid": "Factor this unavoidable surcharge into the true cost before deciding to place the order."
    },
    {
      "type": "Pre-selected Add-on",
      "box_2d": [
        537,
        58,
        560,
        942
      ],
      "element_text": "Feeding India donation Edit ₹4",
      "explanation": "An optional ₹4 charity donation is automatically added to your total unless you notice and remove it.",
      "how_to_avoid": "Tap the red Edit button next to Feeding India donation and opt out or set the amount to zero."
    }
  ]
};

/** Sample 2: the exact analysis JSON supplied for the movie ticket screenshot. */
const sample2: unknown = {
  "risk_score": "Medium",
  "advertised_price": "₹180.00",
  "true_total_price": "₹201.24",
  "hidden_extra_cost": "₹21.24",
  "summary": "A ₹21.24 convenience fee (including GST) is added at checkout via drip pricing, raising your ₹180.00 ticket to ₹201.24.",
  "patterns_found": [
    {
      "type": "Drip Pricing",
      "box_2d": [
        457,
        79,
        474,
        919
      ],
      "element_text": "Convenience fees ₹21.24",
      "explanation": "An unavoidable ₹21.24 convenience fee (₹18.00 base fee plus GST) is revealed at checkout on top of the ₹180.00 ticket price.",
      "how_to_avoid": "Buy tickets directly at the cinema box office or check alternative booking platforms with lower convenience fees."
    }
  ]
};

const sample3: unknown = {
  risk_score: "Medium",
  advertised_price: null,
  true_total_price: null,
  hidden_extra_cost: null,
  summary: "A privacy consent banner pairs a prominent Continue button with no reject option, burying data-rights controls inside a small inline link.",
  patterns_found: [
    {
      type: "Obscured Opt-Out",
      box_2d: [550, 10, 867, 950],
      element_text: "This site is now part of Versant. By continuing to use this service, you agree to our Terms. You also acknowledge that our updated Privacy Policy applies, including to your existing data. For details on your data rights, click here. We and our partners also use tools on this site to provide the services, personalize your experience, and for analytics, marketing, and advertising. If you continue to use this site, you agree that your data may be collected, used, and shared for these purposes as set forth in our Privacy Policy and Cookie Notice. Continue",
      explanation: "The banner presents a dominant Continue button that consents to tracking and ad sharing while omitting any Reject button and hiding opt-out controls behind a tiny inline link.",
      how_to_avoid: "Tap the blue here link to review and exercise your data opt-out rights before continuing, or enable tracker blocking in your browser.",
    },
  ],
};

export const SAMPLES: Sample[] = [
  { id: "zomato", label: "Sample 1: Food Delivery", image: "/samples/sample1-zomato.jpeg", result: sample1 },
  { id: "movie", label: "Sample 2: Movie Ticket Booking", image: "/samples/sample2-bookmyshow.jpeg", result: sample2 },
  { id: "cnbc", label: "Sample 3: CNBC Privacy Banner", image: "/samples/sample3-cnbc.jpeg", result: sample3 },
];

/** Placeholder returned for uploads while no analysis backend is connected. */
export const DEMO_UPLOAD_RESULT: unknown = sample1;

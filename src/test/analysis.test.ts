import { describe, expect, it } from "vitest";
import { boxToStyle, formatMoney, normalizeResult } from "@/lib/analysis";
import { SAMPLES } from "@/lib/sample-data";

describe("boxToStyle", () => {
  it("maps [ymin, xmin, ymax, xmax] on a 0-1000 scale to percentages", () => {
    expect(boxToStyle([100, 250, 400, 750])).toEqual({
      top: "10%",
      left: "25%",
      width: "50%",
      height: "30%",
    });
  });
});

describe("normalizeResult", () => {
  it("works out the hidden extra cost when the backend leaves it out", () => {
    const result = normalizeResult({ advertised_price: 199, true_total_price: 309.49, patterns_found: [] });
    expect(result.hidden_extra_cost).toBe(110.49);
  });

  it("drops patterns without a usable box", () => {
    const result = normalizeResult({
      patterns_found: [
        { type: "Drip Pricing", box_2d: [10, 20, 30, 40] },
        { type: "Broken", box_2d: [1, 2] },
      ],
    });
    expect(result.patterns_found.map((p) => p.type)).toEqual(["Drip Pricing"]);
  });
});

describe("Sample 1 data", () => {
  it("reads rupee prices, risk and boxes from the supplied JSON", () => {
    const result = normalizeResult(SAMPLES[0]?.result);
    expect(result.currency).toBe("INR");
    expect(result.risk_score).toBe("High");
    expect(formatMoney(result.advertised_price, result.currency)).toBe("₹80");
    expect(formatMoney(result.true_total_price, result.currency)).toBe("₹177.09");
    expect(formatMoney(result.hidden_extra_cost, result.currency)).toBe("₹97.09");
    expect(result.patterns_found.map((p) => p.type)).toEqual([
      "Drip Pricing",
      "Drip Pricing",
      "Drip Pricing",
      "Pre-selected Add-on",
    ]);
    expect(result.patterns_found[3]?.box_2d).toEqual([537, 58, 560, 942]);
  });
});

describe("Sample 2 data", () => {
  it("reads the movie ticket prices, risk and box from the supplied JSON", () => {
    const sample = SAMPLES[1];
    expect(sample?.label).toBe("Sample 2: Movie Ticket Booking");
    const result = normalizeResult(sample?.result);
    expect(result.risk_score).toBe("Medium");
    expect(formatMoney(result.advertised_price, result.currency)).toBe("₹180");
    expect(formatMoney(result.true_total_price, result.currency)).toBe("₹201.24");
    expect(formatMoney(result.hidden_extra_cost, result.currency)).toBe("₹21.24");
    expect(result.patterns_found.map((p) => p.type)).toEqual(["Drip Pricing"]);
    expect(result.patterns_found[0]?.box_2d).toEqual([457, 79, 474, 919]);
  });
});

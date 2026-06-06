import chroma from "chroma-js";
import _ from "lodash";
import { getColorPreference } from "./utils";
import * as d3 from "d3";

// agfinance — Swiss chart palette. Signal red is the single accent (negatives,
// brand); positives are a muted green; categories are equal-chroma tones used as
// small markers, never as fills behind text. These hex values must read on both
// the light and dark paper, so they are tuned mid-tone rather than theme-split.
const COLORS = {
  gain: "#addac0", // positive area fill (muted light green)
  gainText: "#3d8e53", // positive figures
  loss: "#f1c7c2", // negative area fill (muted light red)
  lossText: "#e2231a", // negative figures — signal red
  danger: "#e2231a", // signal red
  success: "#3d8e53", // positive green
  warn: "#dcaf61", // muted amber
  warnText: "#815c0a",
  diff: "#837d71", // neutral ink-grey

  // accounts — equal-chroma Swiss markers
  primary: "#e2231a", // signal red (brand / primary account)
  secondary: "#2695ac", // muted teal-blue
  tertiary: "#ae8d44", // muted amber
  neutral: "hsl(0, 0%, 48%)",
  assets: "#4e8cbe", // muted blue
  expenses: "#bf6c58", // muted brick
  income: "#519160", // muted green
  liabilities: "#ae8d44", // muted amber
  equity: "#8a68ae" // muted purple
};
export default COLORS;

// Equal-chroma tamed ramp (oklch 0.63 / 0.10, evenly spaced hues) — replaces the
// old rainbow categorical scales for arbitrary domains.
const TAMED = [
  "#be6f76",
  "#bb7555",
  "#ac803e",
  "#928c3f",
  "#6e9758",
  "#459c7a",
  "#229c9c",
  "#3696b7",
  "#5f8bc5",
  "#8380c3",
  "#a076b3",
  "#b47097"
];

export function generateColorScheme(domain: string[]) {
  let colors: string[];
  const n = domain.length;

  if (_.every(domain, (d) => _.has(COLORS, d.toLowerCase()))) {
    colors = _.map(domain, (d) => (COLORS as Record<string, string>)[d.toLowerCase()]);
  } else if (n <= TAMED.length) {
    // Sample evenly across the equal-chroma ramp so small domains stay hue-distinct.
    colors = _.map(_.range(0, n), (i) => TAMED[Math.floor((i * TAMED.length) / Math.max(n, 1))]);
  } else {
    const z = d3
      .scaleSequential()
      .domain([0, n - 1])
      .interpolator(d3.interpolateSinebow);
    colors = _.map(_.range(0, n), (i) => chroma(z(i)).desaturate(2.5).hex());
  }

  return d3.scaleOrdinal<string>().domain(domain).range(colors);
}

export function genericBarColor() {
  return getColorPreference() == "dark" ? "#211f1a" : "#e9e6df";
}

const OPACITY: Record<string, Record<string, number>> = {
  dark: {
    assets: 0.6,
    expenses: 0.5,
    income: 0.6,
    liabilities: 0.6
  },
  light: {
    assets: 0.8,
    expenses: 0.7,
    income: 1,
    liabilities: 1
  }
};

export function accountColorStyle(account: string) {
  const normalized = account.toLowerCase();
  const opacity = OPACITY[getColorPreference()]?.[normalized] || 1.0;
  let color = "hsl(0, 0%, 48%)";

  if (_.includes(["assets", "expenses", "income", "liabilities", "equity"], normalized)) {
    color = (COLORS as Record<string, string>)[normalized];
  }

  return `color: ${color}; opacity: ${opacity};`;
}

export function white() {
  return getColorPreference() == "dark" ? "#100f0d" : "#f4f3f0";
}

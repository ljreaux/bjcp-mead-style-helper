import { styles, type Ingredient2026, type StyleCode } from "./styles";

export type Mead2026 = {
  ingredients: Ingredient2026[];
  sweetness: "Dry" | "Semi-Sweet" | "Sweet";
  carbonation: "Still" | "Pétillant" | "Sparkling";
  strength: "Hydromel" | "Standard" | "Sack";
  honey: string;
  character: "regular" | "bochet" | "polish";
  polishVariety: string;
  aging: "none" | "background" | "wood" | "barrel";
  wood: string;
  barrelContents: string;
  experimental: string;
  heat: string;
  allergens: string;
};

export const initialMead: Mead2026 = {
  ingredients: [],
  sweetness: "Dry",
  carbonation: "Still",
  strength: "Standard",
  honey: "",
  character: "regular",
  polishVariety: "",
  aging: "none",
  wood: "",
  barrelContents: "",
  experimental: "",
  heat: "",
  allergens: ""
};

export function classifyMead(mead: Mead2026) {
  const has = (group: Ingredient2026["group"]) =>
    mead.ingredients.some((i) => i.group === group);
  const fruitGroups = ["pome", "grape", "berry", "stone", "fruit"] as const;
  const fruit = fruitGroups.filter(has);
  const shv = has("spice") || has("vegetable");

  let base: StyleCode;
  let reason: string;

  const unusual =
    mead.experimental.trim() ||
    has("experimental") ||
    (has("hops") && !has("malt") && mead.character !== "polish") ||
    (has("malt") &&
      (fruit.length > 0 || shv || mead.character !== "regular")) ||
    (mead.character === "polish" && has("vegetable"));

  if (unusual) {
    base = "M4F";
    reason =
      "An additional ingredient, process, or style combination falls outside the established styles.";
  } else if (mead.character === "polish") {
    base = "M4C";
    reason =
      "You identified a traditional Polish mead. Confirm its variety, ratios, ingredients, age, and distinctive character against M4C.";
  } else if (has("malt")) {
    base = "M4A";
    reason =
      "Malt or beer is present, with no other specialty additions beyond optional hops.";
  } else if (mead.character === "bochet") {
    base = "M4B";
    reason =
      "Noticeable caramelized honey character defines a bochet; any fruit or spices should remain in the background.";
  } else if (fruit.length && shv) {
    base = "M3C";
    reason = "Fruit is combined with herbs, spices, or vegetables.";
  } else if (has("vegetable")) {
    base = "M3B";
    reason =
      "At least one vegetable is present, with or without herbs and spices.";
  } else if (has("spice")) {
    base = "M3A";
    reason = "Herbs or spices are present, without fruit or vegetables.";
  } else if (fruit.length) {
    base =
      fruit.length > 1
        ? "M2E"
        : (
            {
              pome: "M2A",
              grape: "M2B",
              berry: "M2C",
              stone: "M2D",
              fruit: "M2E"
            } as const
          )[fruit[0]];
    reason =
      fruit.length > 1
        ? "The fruit spans multiple fruit style groups."
        : "The fruit belongs to a single fruit style group.";
  } else {
    base = ({ Dry: "M1A", "Semi-Sweet": "M1B", Sweet: "M1C" } as const)[
      mead.sweetness
    ];
    reason =
      "Only honey, water, and neutral processing aids are indicated; perceived sweetness selects the traditional style.";
  }

  // M4D/E require an established base style; they do not absorb experimental additions.
  const code: StyleCode =
    base === "M4F"
      ? base
      : mead.aging === "barrel"
        ? "M4E"
        : mead.aging === "wood"
          ? "M4D"
          : base;

  if (code === "M4D")
    reason =
      "Wood character exceeds a background level. Declare the base style and wood type.";

  if (code === "M4E")
    reason =
      "Both wood and prior barrel contents contribute noticeable character. Declare the base style and barrel details.";

  const missing: string[] = [];
  if (base === "M4C" && !mead.polishVariety)
    missing.push("Select the Polish variety.");
  if (mead.aging !== "none" && !mead.wood.trim())
    missing.push("Describe the wood or barrel type.");
  if (mead.aging === "barrel" && !mead.barrelContents.trim())
    missing.push("Specify the prior barrel contents.");
  if (base === "M4F" && !mead.experimental.trim())
    missing.push(
      "Explain the experimental nature in enough detail to justify M4F."
    );

  // These strings go into the competition's text boxes. Style and sensory
  // attributes are selected separately; allergens have their own form field.
  const required: string[] = [];

  if (base === "M4C" && mead.polishVariety)
    required.push(`Polish variety: ${mead.polishVariety}.`);

  if (code === "M4D" || code === "M4E")
    required.push(`Base style: ${base} ${styles[base].name}.`);

  const declared = mead.ingredients.filter(
    (i) => base !== "M4A" || !["malt", "hops"].includes(i.group)
  );

  if (declared.length)
    required.push(`${declared.map((i) => i.name).join("; ")}.`);

  if (
    ["M4D", "M4E", "M4F"].includes(code) &&
    mead.aging !== "none" &&
    mead.wood.trim()
  )
    required.push(`Wood / barrel: ${mead.wood.trim()}.`);

  if (mead.aging === "barrel" && mead.barrelContents.trim())
    required.push(`Prior contents: ${mead.barrelContents.trim()}.`);

  if (mead.experimental.trim())
    required.push(`Experimental nature: ${mead.experimental.trim()}.`);

  if (mead.heat) required.push(`Heat: ${mead.heat}.`);

  const optional = [
    mead.honey.trim() ? `Honey: ${mead.honey.trim()}.` : "",
    mead.aging === "background" && mead.wood.trim() && code !== "M4F"
      ? `Background wood: ${mead.wood.trim()}.`
      : "",
    base === "M4A"
      ? `Malt / beer: ${mead.ingredients
          .filter((i) => i.group === "malt")
          .map((i) => i.name)
          .join(", ")}. Hops: ${has("hops") ? "yes" : "no"}.`
      : ""
  ]
    .filter(Boolean)
    .join(" ");

  return {
    code,
    base,
    reason,
    missing,
    required: required.join(" "),
    allergens: mead.allergens.trim(),
    optional
  };
}

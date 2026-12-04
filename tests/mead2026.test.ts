import { describe, expect, test } from "bun:test";
import {
  classifyMead,
  initialMead,
  type Mead2026
} from "../src/lib/mead2026/classify";
import {
  ingredients,
  styles,
  styleLink,
  type IngredientGroup
} from "../src/lib/mead2026/styles";

const classify = (
  groups: IngredientGroup[] = [],
  overrides: Partial<Mead2026> = {}
) =>
  classifyMead({
    ...initialMead,
    ingredients: groups.map((group, index) => ({
      name: `Ingredient ${index}`,
      group
    })),
    ...overrides
  });

describe("BJCP 2026 classification", () => {
  test.each([
    ["Dry", "M1A"],
    ["Semi-Sweet", "M1B"],
    ["Sweet", "M1C"]
  ] as const)("traditional %s", (sweetness, code) =>
    expect(classify([], { sweetness }).code).toBe(code)
  );

  test.each([
    ["pome", "M2A"],
    ["grape", "M2B"],
    ["berry", "M2C"],
    ["stone", "M2D"],
    ["fruit", "M2E"],
    ["spice", "M3A"],
    ["vegetable", "M3B"],
    ["malt", "M4A"],
    ["hops", "M4F"],
    ["experimental", "M4F"]
  ] as const)("%s → %s", (group, code) =>
    expect(classify([group]).code).toBe(code)
  );

  test("pears and quince belong to cyser", () => {
    for (const name of ["Pear", "Quince"])
      expect(
        classifyMead({
          ...initialMead,
          ingredients: [ingredients.find((i) => i.name === name)!]
        }).code
      ).toBe("M2A");
  });

  test("same fruit groups stay together; mixed groups go to Other Fruit", () => {
    expect(classify(["berry", "berry"]).code).toBe("M2C");
    expect(classify(["pome", "berry"]).code).toBe("M2E");
  });

  test("SHV combinations", () => {
    expect(classify(["spice", "vegetable"]).code).toBe("M3B");
    expect(classify(["pome", "spice"]).code).toBe("M3C");
    expect(classify(["berry", "vegetable"]).code).toBe("M3C");
  });

  test("braggot allows hops but extra specialty ingredients are experimental", () => {
    expect(classify(["malt", "hops"]).code).toBe("M4A");
    expect(classify(["malt", "fruit"]).code).toBe("M4F");
    expect(classify(["malt", "spice"]).code).toBe("M4F");
  });

  test("bochet permits supporting fruit and spices, not alternative sugars", () => {
    expect(classify(["pome", "spice"], { character: "bochet" }).code).toBe(
      "M4B"
    );
    expect(classify(["experimental"], { character: "bochet" }).code).toBe(
      "M4F"
    );
  });

  test("Polish text declares variety without repeating separately selected attributes", () => {
    const result = classify(["hops", "pome"], {
      character: "polish",
      polishVariety: "Trójniak"
    });

    expect(result.code).toBe("M4C");
    expect(result.required).toContain("Trójniak");
    expect(result.required).not.toContain("Sweetness:");
    expect(result.required).not.toContain("Strength: Standard");
    expect(classify([], { character: "polish" }).missing).toContain(
      "Select the Polish variety."
    );
    expect(
      classify([], {
        character: "polish",
        experimental: "Nontraditional honey ratio"
      }).code
    ).toBe("M4F");
  });

  test("wood and barrel character preserve base declarations", () => {
    expect(classify(["pome"], { aging: "background", wood: "Oak" }).code).toBe(
      "M2A"
    );

    const wood = classify(["pome"], { aging: "wood", wood: "Oak" });

    expect(wood.code).toBe("M4D");
    expect(wood.required).toContain("Base style: M2A");
    expect(wood.required).toContain("Ingredient 0");

    const barrel = classify([], {
      character: "bochet",
      aging: "barrel",
      wood: "Oak barrel",
      barrelContents: "Bourbon"
    });

    expect(barrel.code).toBe("M4E");
    expect(barrel.base).toBe("M4B");
    expect(barrel.required).toContain("Bourbon");
    expect(classify([], { aging: "barrel" }).missing).toHaveLength(2);
  });

  test("aging does not hide experimental ingredients", () =>
    expect(classify(["experimental"], { aging: "barrel" }).code).toBe("M4F"));

  test("entry declarations update without stale text", () => {
    const result = classify(["grape"], {
      honey: "Orange blossom",
      allergens: "Almond",
      heat: "Mild"
    });
    expect(result.required).toContain("Ingredient 0");
    expect(result.required).not.toContain("Almond");
    expect(result.allergens).toBe("Almond");
    expect(result.required).toContain("Heat: Mild");
    expect(result.optional).toContain("Orange blossom");
    expect(classify().required).not.toContain("Ingredient 0");
  });

  test("competition text fields exclude style and separately selected attributes", () => {
    const result = classifyMead({
      ...initialMead,
      ingredients: [
        { name: "Pear", group: "pome" },
        { name: "Vanilla", group: "spice" }
      ],
      sweetness: "Semi-Sweet",
      strength: "Sack",
      carbonation: "Sparkling",
      honey: "Orange blossom",
      allergens: "Tree nuts"
    });

    expect(result.code).toBe("M3C");
    expect(result.required).toBe("Pear; Vanilla.");
    expect(result.optional).toBe("Honey: Orange blossom.");
    expect(result.allergens).toBe("Tree nuts");
    expect(result.required).not.toContain("M3C");
    expect(result.required).not.toContain("Semi-Sweet");
    expect(result.required).not.toContain("Sack");
    expect(result.required).not.toContain("Sparkling");
  });

  test("traditional mead needs no extra required text; background wood goes into Optional Info", () => {
    expect(classify().required).toBe("");
    expect(classify().optional).toBe("");
    expect(classify().allergens).toBe("");

    const result = classify([], { aging: "background", wood: "Oak" });
    expect(result.required).toBe("");
    expect(result.optional).toBe("Background wood: Oak.");
  });

  test("braggot details go into Optional Info while allergens stay separate", () => {
    const result = classify(["malt", "hops"], { allergens: "Gluten" });

    expect(result.required).toBe("");
    expect(result.optional).toContain("Malt / beer:");
    expect(result.optional).toContain("Hops: yes");
    expect(result.allergens).toBe("Gluten");
  });

  test("long declarations retain every detail for manual shortening", () => {
    const experimental = "A detailed process description. ".repeat(12);
    const result = classify([], { experimental });

    expect(result.required.length).toBeGreaterThan(255);
    expect(result.required).toContain(experimental.trim());
  });

  test("all 17 styles have official links", () => {
    expect(Object.keys(styles)).toHaveLength(17);
    for (const code of Object.keys(styles) as (keyof typeof styles)[])
      expect(styleLink(code)).toContain(`/${code}/`);
  });
});

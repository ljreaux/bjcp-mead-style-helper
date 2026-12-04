import {
  cloneElement,
  useId,
  useState,
  type ReactElement,
  type ReactNode
} from "react";
import { ExternalLink, Plus, RefreshCw, RotateCcw, X } from "lucide-react";
import {
  classifyMead,
  initialMead,
  type Mead2026
} from "@/lib/mead2026/classify";
import {
  ingredientGroups,
  ingredients as bundledIngredients,
  styles,
  styleLink,
  type IngredientGroup
} from "@/lib/mead2026/styles";
import { useIngredients2026 } from "@/hooks/useIngredients2026";
import { ingredientNameKey } from "@/lib/mead2026/ingredients";
import { Skeleton } from "./ui/skeleton";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from "./ui/card";
import { Field as FormField, FieldLabel } from "./ui/field";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Checkbox } from "./ui/checkbox";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { CompetitionEntry } from "./CompetitionEntry";
import { HelpTooltip } from "./HelpTooltip";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent
} from "./ui/accordion";
import { ScrollArea } from "./ui/scroll-area";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from "./ui/select";

type ControlProps = { id?: string; "aria-describedby"?: string };

function Field({
  label,
  children,
  hint
}: {
  label: string;
  children: ReactElement<ControlProps>;
  hint?: string;
}) {
  const id = useId();

  return (
    <FormField>
      <div className="flex min-h-7 items-center gap-1">
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        {hint && (
          <HelpTooltip label={label} descriptionId={`${id}-hint`}>
            {hint}
          </HelpTooltip>
        )}
      </div>
      {cloneElement(children, {
        id,
        "aria-describedby": hint ? `${id}-hint` : undefined
      })}
    </FormField>
  );
}

function OptionSelect({
  id,
  children,
  value,
  onValueChange,
  ...props
}: ControlProps & {
  children: ReactNode;
  value: string;
  onValueChange: (value: string) => void;
}) {
  return (
    <Select
      value={value || "unspecified"}
      onValueChange={(value) =>
        onValueChange(value === "unspecified" ? "" : value)
      }
    >
      <SelectTrigger id={id} className="w-full min-w-0" {...props}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>{children}</SelectContent>
    </Select>
  );
}

function Choice({
  label,
  value,
  options,
  onChange,
  hint
}: {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  hint?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      <OptionSelect value={value} onValueChange={onChange}>
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {option}
          </SelectItem>
        ))}
      </OptionSelect>
    </Field>
  );
}

export function Helper2026() {
  const {
    data: sharedIngredients,
    isPending,
    isError,
    refetch
  } = useIngredients2026();
  const ingredients = sharedIngredients ?? bundledIngredients;

  const [mead, setMead] = useState<Mead2026>(initialMead);
  const [search, setSearch] = useState("");
  const [customName, setCustomName] = useState("");
  const [customGroup, setCustomGroup] = useState<IngredientGroup>("fruit");

  const update = <K extends keyof Mead2026>(key: K, value: Mead2026[K]) => {
    setMead((previous) => ({ ...previous, [key]: value }));
  };

  const result = classifyMead(mead);
  const title = `${result.code}. ${styles[result.code].name}`;
  const polish = result.base === "M4C";
  const filtered = ingredients.filter((i) =>
    `${i.name} ${ingredientGroups[i.group]}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const addIngredient = (name: string, group: IngredientGroup) => {
    if (
      !name.trim() ||
      mead.ingredients.some(
        (i) => ingredientNameKey(i.name) === ingredientNameKey(name)
      )
    )
      return;

    update("ingredients", [...mead.ingredients, { name: name.trim(), group }]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">What’s in your mead?</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Describe the ingredients and character of the finished mead. Your
            suggested style and entry information update as you go.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => {
            setMead(initialMead);
            setSearch("");
            setCustomName("");
            setCustomGroup("fruit");
          }}
        >
          <RotateCcw size={15} /> Start over
        </Button>
      </div>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Card aria-labelledby="ingredients-title">
            <CardHeader>
              <CardTitle id="ingredients-title">1. Ingredients</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isError && (
                <div className="flex items-center gap-1">
                  <Badge variant="outline">Built-in list</Badge>
                  <HelpTooltip label="Built-in ingredient list">
                    The shared ingredient list is temporarily unavailable. You
                    can use the built-in suggestions or add custom ingredients.
                  </HelpTooltip>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Retry loading shared ingredients"
                    onClick={() => void refetch()}
                  >
                    <RefreshCw className="size-4" />
                  </Button>
                </div>
              )}

              <Field
                label="Search ingredients"
                hint="Honey and water are assumed. Add flavor ingredients; omit neutral processing aids and tea used only for tannin. Use culinary groupings: mango is stone fruit; coconut and citrus zest are spices; rhubarb and chile peppers are vegetables. Select caramelized honey and spirit-soaked wood in Process & character."
              >
                <Input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Try pear, vanilla, or pumpkin…"
                />
              </Field>
              <ScrollArea className="my-4 h-56 rounded-lg border">
                <div className="grid grid-cols-2 gap-3 p-4">
                  {isPending ? (
                    <div
                      role="status"
                      aria-label="Loading shared ingredients"
                      className="col-span-2 grid grid-cols-2 gap-3"
                    >
                      {Array.from({ length: 12 }, (_, index) => (
                        <Skeleton key={index} className="h-5 w-full" />
                      ))}
                    </div>
                  ) : (
                    filtered.map((ingredient) => (
                      <Label
                        key={ingredient.name}
                        className="items-start leading-relaxed"
                      >
                        <Checkbox
                          checked={mead.ingredients.some(
                            (i) =>
                              ingredientNameKey(i.name) ===
                              ingredientNameKey(ingredient.name)
                          )}
                          onCheckedChange={(checked) =>
                            checked === true
                              ? addIngredient(ingredient.name, ingredient.group)
                              : update(
                                  "ingredients",
                                  mead.ingredients.filter(
                                    (i) =>
                                      ingredientNameKey(i.name) !==
                                      ingredientNameKey(ingredient.name)
                                  )
                                )
                          }
                        />
                        {ingredient.name}
                      </Label>
                    ))
                  )}
                  {!isPending && !filtered.length && (
                    <p className="col-span-2 text-sm text-muted-foreground">
                      No match. Add and categorize an ingredient below.
                    </p>
                  )}
                </div>
              </ScrollArea>
              <form
                className="grid gap-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  addIngredient(customName, customGroup);
                  setCustomName("");
                }}
              >
                <Field label="Custom ingredient">
                  <Input
                    value={customName}
                    onChange={(event) => setCustomName(event.target.value)}
                    placeholder="Ingredient or specific fruit variety"
                  />
                </Field>
                <div className="flex items-end gap-2">
                  <div className="min-w-0 flex-1">
                    <Field label="Ingredient group">
                      <OptionSelect
                        value={customGroup}
                        onValueChange={(value) =>
                          setCustomGroup(value as IngredientGroup)
                        }
                      >
                        {Object.entries(ingredientGroups).map(
                          ([value, label]) => (
                            <SelectItem key={value} value={value}>
                              {label}
                            </SelectItem>
                          )
                        )}
                      </OptionSelect>
                    </Field>
                  </div>
                  <Button type="submit" disabled={!customName.trim()}>
                    <Plus size={16} /> Add
                  </Button>
                </div>
              </form>
              {mead.ingredients.length > 0 && (
                <ul
                  className="mt-4 flex flex-wrap gap-2"
                  aria-label="Selected ingredients"
                >
                  {mead.ingredients.map((ingredient) => (
                    <li key={ingredient.name}>
                      <Badge
                        variant="outline"
                        className="max-w-full gap-2 whitespace-normal rounded-lg py-1 pl-3"
                      >
                        <span>
                          {ingredient.name}{" "}
                          <span className="text-muted-foreground">
                            · {ingredientGroups[ingredient.group]}
                          </span>
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Remove ${ingredient.name}`}
                          className="size-6"
                          onClick={() =>
                            update(
                              "ingredients",
                              mead.ingredients.filter(
                                (i) =>
                                  ingredientNameKey(i.name) !==
                                  ingredientNameKey(ingredient.name)
                              )
                            )
                          }
                        >
                          <X size={14} />
                        </Button>
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
          <Card aria-labelledby="character-title">
            <CardHeader>
              <CardTitle id="character-title">2. Process & character</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Field
                label="Honey / traditional character"
                hint={
                  mead.character === "bochet"
                    ? "M4B requires caramelization character. Fruit and spices must support it at a background level. Describe combinations outside that definition as experimental below."
                    : undefined
                }
              >
                <OptionSelect
                  value={mead.character}
                  onValueChange={(value) =>
                    update("character", value as Mead2026["character"])
                  }
                >
                  <SelectItem value="regular">
                    Regular honey character
                  </SelectItem>
                  <SelectItem value="bochet">
                    Bochet — noticeable caramelized honey
                  </SelectItem>
                  <SelectItem value="polish">
                    Polish — traditional variety and mature character
                  </SelectItem>
                </OptionSelect>
              </Field>
              {mead.character === "polish" && (
                <>
                  <Field
                    label="Polish variety"
                    hint="Confirm honey:water ratio and minimum maturation: Czwórniak 1:3 / 9 months; Trójniak 1:2 / 1 year; Dwójniak 1:1 / 2 years; Półtorak 1:0.5 / 3 years. M4C assumes still carbonation and the variety’s strength. Nontraditional ingredients or ratios belong in M4F."
                  >
                    <OptionSelect
                      value={mead.polishVariety}
                      onValueChange={(value) => update("polishVariety", value)}
                    >
                      <SelectItem value="unspecified">
                        Select a variety…
                      </SelectItem>
                      {["Czwórniak", "Trójniak", "Dwójniak", "Półtorak"].map(
                        (v) => (
                          <SelectItem key={v} value={v}>
                            {v}
                          </SelectItem>
                        )
                      )}
                    </OptionSelect>
                  </Field>
                </>
              )}
              <Field label="Wood & barrel character">
                <OptionSelect
                  value={mead.aging}
                  onValueChange={(value) =>
                    update("aging", value as Mead2026["aging"])
                  }
                >
                  <SelectItem value="none">
                    No noticeable wood character
                  </SelectItem>
                  <SelectItem value="background">
                    Background wood — keep the base style
                  </SelectItem>
                  <SelectItem value="wood">
                    Wood character above background
                  </SelectItem>
                  <SelectItem value="barrel">
                    Noticeable wood AND prior barrel contents
                  </SelectItem>
                </OptionSelect>
              </Field>
              {mead.aging !== "none" && (
                <Field label="Wood / barrel type">
                  <Input
                    value={mead.wood}
                    onChange={(event) => update("wood", event.target.value)}
                    placeholder="e.g., French oak, medium toast"
                  />
                </Field>
              )}
              {mead.aging === "barrel" && (
                <Field label="Prior barrel contents">
                  <Input
                    value={mead.barrelContents}
                    onChange={(event) =>
                      update("barrelContents", event.target.value)
                    }
                    placeholder="e.g., bourbon, red wine, maple syrup"
                  />
                </Field>
              )}
              <Field
                label="Experimental ingredients or process"
                hint="Leave blank if an established style fits. Describe alternative sugars, souring, icing, smoke, a historical style other than Polish, nontraditional Polish ingredients, or other unusual combinations. Hops alone are experimental; braggot and traditional Polish mead allow them."
              >
                <Textarea
                  rows={3}
                  value={mead.experimental}
                  onChange={(event) =>
                    update("experimental", event.target.value)
                  }
                  placeholder="What makes this mead experimental?"
                />
              </Field>
            </CardContent>
          </Card>
          <Card aria-labelledby="entry-title">
            <CardHeader>
              <CardTitle id="entry-title">3. Entry details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Choice
                label="Perceived sweetness"
                value={mead.sweetness}
                options={["Dry", "Semi-Sweet", "Sweet"]}
                onChange={(value) =>
                  update("sweetness", value as Mead2026["sweetness"])
                }
                hint="These are BJCP’s three guideline levels. Choose by taste, not final gravity alone. Competition forms may use more sweetness choices; use their definitions."
              />
              <div className="grid gap-4 sm:grid-cols-2">
                {!polish && (
                  <Choice
                    label="Carbonation"
                    value={mead.carbonation}
                    options={["Still", "Pétillant", "Sparkling"]}
                    onChange={(value) =>
                      update("carbonation", value as Mead2026["carbonation"])
                    }
                  />
                )}

                <Choice
                  label="Strength"
                  value={mead.strength}
                  options={["Hydromel", "Standard", "Sack"]}
                  onChange={(value) =>
                    update("strength", value as Mead2026["strength"])
                  }
                  hint="Hydromel 3.5–7.5%; Standard 7.5–14%; Sack 14–18% ABV. Use the finished mead’s ABV when a competition form requires a selection."
                />
              </div>

              <Field label="Honey varieties (optional)">
                <Input
                  value={mead.honey}
                  onChange={(event) => update("honey", event.target.value)}
                  placeholder="e.g., orange blossom, wildflower"
                />
              </Field>
              <Field label="Spicy heat, if present">
                <OptionSelect
                  value={mead.heat}
                  onValueChange={(value) => update("heat", value)}
                >
                  <SelectItem value="unspecified">No spicy heat</SelectItem>
                  {["Mild", "Medium", "Hot"].map((v) => (
                    <SelectItem key={v} value={v}>
                      {v}
                    </SelectItem>
                  ))}
                </OptionSelect>
              </Field>
              <Field
                label="Potential allergens"
                hint="For the competition’s separate allergen field, list all potential allergens, even if already declared as ingredients or imperceptible. For mead, review malt and other gluten sources too."
              >
                <Input
                  value={mead.allergens}
                  onChange={(event) => update("allergens", event.target.value)}
                  placeholder="e.g., tree nuts, milk / lactose, gluten"
                />
              </Field>
            </CardContent>
          </Card>
        </div>
        <aside
          className="space-y-5 lg:sticky lg:top-6"
          aria-label="Style recommendation"
        >
          <Card className="gap-0 overflow-hidden pt-0">
            <CardHeader className="border-b bg-primary/10 p-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Suggested style · BJCP 2026
              </p>
              <CardTitle className="my-3 text-2xl">{title}</CardTitle>
              <CardDescription className="leading-relaxed">
                {styles[result.code].description}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div>
                <h4 className="font-semibold">Why this fits</h4>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {result.reason}
                </p>
              </div>
              {result.code !== result.base && (
                <p className="text-sm">
                  Base: {result.base}. {styles[result.base].name}
                </p>
              )}
              <a
                href={styleLink(result.code)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold underline"
              >
                Read the official style <ExternalLink size={14} />
              </a>
            </CardContent>
          </Card>
          <CompetitionEntry
            key={JSON.stringify(mead)}
            mead={mead}
            result={result}
          />

          <Accordion
            type="single"
            collapsible
            className="rounded-xl border px-5"
          >
            <AccordionItem value="changes" className="border-0">
              <AccordionTrigger>What changed from 2015?</AccordionTrigger>
              <AccordionContent>
                <ul className="mt-4 list-disc space-y-2 pl-4 text-muted-foreground">
                  <li>Cyser includes pears and quince.</li>
                  <li>M2E is now Other Fruit Mead.</li>
                  <li>
                    M3A is Metheglin; M3B is Vegetable Mead; Fruit and Spice
                    Mead moves to M3C.
                  </li>
                  <li>
                    Bochet, Polish Mead, Wood-Aged Mead, and Barrel-Aged Mead
                    have dedicated styles.
                  </li>
                  <li>
                    Experimental Mead moves to M4F; other historical styles go
                    here.
                  </li>
                </ul>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </aside>
      </div>
    </div>
  );
}

import { useId, useState } from "react";
import { Check, Copy } from "lucide-react";
import type { classifyMead, Mead2026 } from "@/lib/mead2026/classify";
import { styles } from "@/lib/mead2026/styles";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "./ui/card";
import { Field, FieldLabel } from "./ui/field";
import { Textarea } from "./ui/textarea";
import { Separator } from "./ui/separator";
import { HelpTooltip } from "./HelpTooltip";

function CopyField({
  label,
  initialValue,
  hint,
  limit,
  blocked = false,
  placeholder
}: {
  label: string;
  initialValue: string;
  hint: string;
  limit?: number;
  blocked?: boolean;
  placeholder: string;
}) {
  const id = useId();
  const [value, setValue] = useState(initialValue);
  const [status, setStatus] = useState("");
  const copied = status === `${label} copied.`;
  const copyFailed = status.startsWith("Clipboard unavailable");
  const overLimit = limit !== undefined && value.length > limit;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setStatus(`${label} copied.`);
    } catch {
      setStatus("Clipboard unavailable. Select and copy the text above.");
    }
  };

  return (
    <Field data-invalid={overLimit || undefined}>
      <div className="flex min-h-7 items-center gap-1">
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        <HelpTooltip label={label} descriptionId={`${id}-hint`}>
          {hint}
        </HelpTooltip>
      </div>

      <Textarea
        id={id}
        value={value}
        rows={3}
        placeholder={placeholder}
        aria-invalid={overLimit || undefined}
        aria-describedby={`${id}-hint ${id}-count`}
        onChange={(event) => {
          setValue(event.target.value);
          setStatus("");
        }}
      />

      <div
        id={`${id}-count`}
        className={
          overLimit
            ? "text-sm text-destructive"
            : "text-xs text-muted-foreground"
        }
      >
        {limit !== undefined && `${value.length} / ${limit} characters`}
        {overLimit &&
          ` — shorten by ${value.length - limit}; keep every required declaration.`}
      </div>

      <Button
        type="button"
        variant="outline"
        className="w-full"
        disabled={blocked || overLimit || !value.trim()}
        onClick={copy}
        aria-label={`Copy ${label}`}
      >
        {copied ? <Check size={15} /> : <Copy size={15} />}
        {copied
          ? "Copied"
          : copyFailed
            ? "Select text to copy"
            : `Copy ${label}`}
      </Button>

      <p role="status" className="sr-only">
        {status}
      </p>
    </Field>
  );
}

export function CompetitionEntry({
  mead,
  result
}: {
  mead: Mead2026;
  result: ReturnType<typeof classifyMead>;
}) {
  const polish = result.base === "M4C";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Enter on a competition website</CardTitle>
        <CardDescription>
          Select the style and attributes in the form, then copy each text field
          separately.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 text-sm">
          <dt className="font-semibold">Style</dt>
          <dd>
            {result.code}. {styles[result.code].name}
          </dd>
          <dt className="flex items-center gap-1 font-semibold">
            Strength
            {polish && (
              <HelpTooltip label="Polish mead strength">
                M4C assumes the declared Polish variety’s strength. If the form
                requires a strength selection, use the finished mead’s ABV.
              </HelpTooltip>
            )}
          </dt>
          <dd>{mead.strength}</dd>
          <dt className="flex items-center gap-1 font-semibold">
            Carbonation
            {polish && (
              <HelpTooltip label="Polish mead carbonation">
                M4C assumes still carbonation.
              </HelpTooltip>
            )}
          </dt>
          <dd>{polish ? "Still" : mead.carbonation}</dd>
          <dt className="flex items-center gap-1 font-semibold">
            Sweetness
            <HelpTooltip label="Competition sweetness choices">
              Some forms offer Dry, Medium Dry, Medium, Medium Sweet, and Sweet.
              Use the competition’s definitions and your mead’s perceived
              sweetness; Semi-Sweet does not automatically map to one of those
              choices.
            </HelpTooltip>
          </dt>
          <dd>{mead.sweetness}</dd>
        </dl>

        <Separator />

        {result.missing.length > 0 && (
          <Alert>
            <AlertTitle className="whitespace-normal line-clamp-none">
              Complete Required Info
            </AlertTitle>
            <AlertDescription>
              <ul className="list-disc space-y-1 pl-4">
                {result.missing.map((message) => (
                  <li key={message}>{message}</li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        )}

        <CopyField
          label="Required Info"
          initialValue={result.required}
          hint="Paste into Required Info: added ingredients, base style, or specialty process details. Style, strength, carbonation, and sweetness are selected elsewhere."
          placeholder="No additional Required Info for these selections."
          limit={255}
          blocked={result.missing.length > 0}
        />

        <Separator />

        <CopyField
          label="Optional Info"
          initialValue={result.optional}
          hint="Paste into Optional Info: honey varieties and other optional details."
          placeholder="No Optional Info supplied."
          limit={255}
        />

        <Separator />

        <CopyField
          label="Possible Allergens"
          initialValue={result.allergens}
          hint="Review all ingredients and processing aids. If allergens are present, select Yes and use the separate allergen field, including allergens already listed in Required Info. Blank text here does not mean allergen-free."
          placeholder="Add potential allergens in Entry details."
        />
      </CardContent>
    </Card>
  );
}

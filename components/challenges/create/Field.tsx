import { Label } from "@/components/ui/label";

/** A labelled form field with an optional hint and an error message underneath. */
export function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-caption font-semibold text-danger">
          {error}
        </p>
      ) : hint ? (
        <p className="text-caption text-fg-3">{hint}</p>
      ) : null}
    </div>
  );
}

export const invalidClass = "border-danger border-b-danger focus:border-b-danger";

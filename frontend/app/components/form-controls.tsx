import { Loader2 } from "lucide-react";
import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";

/** Form fields shared by the public site (Help form) and the admin area. */

export type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  label: string;
  error?: string;
  hint?: string;
};

export const inputClass =
  "min-h-11 w-full rounded-input border bg-surface px-3 text-body text-fg transition-colors duration-150 " +
  "placeholder:text-fg-muted hover:border-fg-muted aria-[invalid=true]:border-danger";

/** The ids that tie a field to its hint and error, for aria-describedby. */
export function describedBy(id: string, hint?: string, error?: string): string | undefined {
  return [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
}

/** Label above the input, hint and error below it (MASTER.md: never placeholder-only labels). */
export const TextField = forwardRef<HTMLInputElement, FieldProps>(function TextField(
  { label, error, hint, className = "", ...input },
  ref,
) {
  const id = useId();

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-small font-medium text-fg">
        {label}
      </label>
      <input
        ref={ref}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={`${inputClass} border-border`}
        {...input}
      />
      <FieldMessages id={id} hint={hint} error={error} />
    </div>
  );
});

type AreaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id"> & {
  label: string;
  error?: string;
  hint?: string;
};

/** Multi-line version of TextField, same label/hint/error layout. */
export function TextAreaField({ label, error, hint, className = "", ...area }: AreaProps) {
  const id = useId();

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-small font-medium text-fg">
        {label}
      </label>
      <textarea
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={`${inputClass} border-border py-2 leading-relaxed`}
        {...area}
      />
      <FieldMessages id={id} hint={hint} error={error} />
    </div>
  );
}

export function FieldMessages({ id, hint, error }: { id: string; hint?: string; error?: string }) {
  return (
    <>
      {hint && (
        <p id={`${id}-hint`} className="mt-2 text-small text-fg-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-small text-danger">
          {error}
        </p>
      )}
    </>
  );
}

type SubmitProps = {
  busy: boolean;
  label: string;
  busyLabel: string;
  className?: string;
};

/** Primary button that shows a spinner and is disabled while the request runs. */
export function SubmitButton({ busy, label, busyLabel, className = "" }: SubmitProps) {
  return (
    <button
      type="submit"
      disabled={busy}
      aria-busy={busy}
      className={`type-label inline-flex min-h-12 items-center justify-center gap-2 rounded-input border border-cta bg-cta px-6 text-on-cta transition-colors duration-200 hover:bg-transparent hover:text-cta disabled:cursor-wait disabled:opacity-70 disabled:hover:bg-cta disabled:hover:text-on-cta ${className}`}
    >
      {busy && <Loader2 aria-hidden="true" size={16} strokeWidth={1.5} className="animate-spin" />}
      {busy ? busyLabel : label}
    </button>
  );
}

/** Form-level message: errors are announced right away, successes politely. */
export function FormMessage({ tone, children }: { tone: "error" | "success"; children: ReactNode }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-input border px-4 py-3 text-small ${
        tone === "error" ? "border-danger text-danger" : "border-success text-success"
      }`}
    >
      {children}
    </p>
  );
}

import { Eye, EyeOff } from "lucide-react";
import { forwardRef, useId, useState } from "react";

import { describedBy, FieldMessages, inputClass, type FieldProps } from "~/components/form-controls";

import { ADMIN } from "./messages";

// The shared fields live in components/ (the Help form uses them too).
export { FormMessage, SubmitButton, TextAreaField, TextField } from "~/components/form-controls";

/** Password input with a show/hide toggle. Admin only. */
export const PasswordField = forwardRef<HTMLInputElement, FieldProps>(function PasswordField(
  { label, error, hint, className = "", ...input },
  ref,
) {
  const id = useId();
  const [visible, setVisible] = useState(false);

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-small font-medium text-fg">
        {label}
      </label>
      <div className="relative">
        <input
          ref={ref}
          id={id}
          type={visible ? "text" : "password"}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          className={`${inputClass} border-border pr-12`}
          {...input}
        />
        <button
          type="button"
          onClick={() => setVisible((shown) => !shown)}
          aria-label={visible ? ADMIN.login.hidePassword : ADMIN.login.showPassword}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center rounded-r-input text-fg-muted transition-colors duration-150 hover:text-fg"
        >
          {visible ? (
            <EyeOff aria-hidden="true" size={20} strokeWidth={1.5} />
          ) : (
            <Eye aria-hidden="true" size={20} strokeWidth={1.5} />
          )}
        </button>
      </div>
      <FieldMessages id={id} hint={hint} error={error} />
    </div>
  );
});

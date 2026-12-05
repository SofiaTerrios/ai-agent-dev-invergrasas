import type { InputHTMLAttributes } from "react";
import FormError from "./FormError";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  error?: string;
};

export default function Input({ id, label, error, className, ...props }: InputProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        {...props}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`w-full rounded-lg border border-line bg-surf px-3 py-2.5 text-ink shadow-sm transition placeholder:text-mute focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-goldf ${error ? "border-danger" : ""} ${className ?? ""}`}
      />
      <FormError id={`${id}-error`} message={error} />
    </div>
  );
}

// SHARED-UI
import { ComponentProps, FC, ReactNode } from "react";
import { cn } from "@/shared/lib";
import { SegmentedControl } from "../SegmentedControl/segmented-control";

// One look for every text field, select and textarea in dialogs and forms
export const fieldControl =
  "w-full min-w-0 rounded-xl border border-neutral-200 bg-white px-3.5 text-base text-neutral-900 sm:text-[15px] outline-none transition " +
  "placeholder:text-neutral-400 hover:border-neutral-300 focus-visible:border-neutral-400 focus-visible:ring-4 focus-visible:ring-neutral-900/5 " +
  "disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-red-400 aria-invalid:focus-visible:ring-red-500/10 " +
  "dark:border-neutral-700 dark:bg-neutral-800/60 dark:text-neutral-100 dark:placeholder:text-neutral-500 " +
  "dark:hover:border-neutral-600 dark:focus-visible:border-neutral-500 dark:focus-visible:ring-white/5";

const labelText = "text-sm font-medium text-neutral-700 dark:text-neutral-300";

interface FieldProps {
  label: ReactNode;
  required?: boolean;
  hint?: ReactNode;
  error?: string;
  // Right of the label, e.g. a character count
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}

// The label wraps the control: it is tied to it without ids, and a tap on the text focuses it
export const Field: FC<FieldProps> = ({ label, required, hint, error, aside, className, children }) => (
  <label className={cn("flex min-w-0 flex-col gap-1.5", className)}>
    <span className="flex items-baseline justify-between gap-2">
      <span className={labelText}>
        {label}
        {required && (
          <span aria-hidden className="ml-0.5 text-red-500">
            *
          </span>
        )}
      </span>
      {aside && <span className="text-xs text-neutral-400">{aside}</span>}
    </span>
    {children}
    {error ? (
      <span role="alert" className="text-xs text-red-500">
        {error}
      </span>
    ) : (
      hint && <span className="text-xs text-neutral-500 dark:text-neutral-400">{hint}</span>
    )}
  </label>
);

export const FieldInput = ({ className, ...props }: ComponentProps<"input">) => (
  <input className={cn(fieldControl, "h-11 sm:h-10", className)} {...props} />
);

export const FieldTextArea = ({ className, ...props }: ComponentProps<"textarea">) => (
  <textarea className={cn(fieldControl, "min-h-24 resize-none py-2.5 leading-relaxed", className)} {...props} />
);

interface ChoiceOption<T> {
  value: T;
  label: ReactNode;
  disabled?: boolean;
}

interface ChoiceGroupProps<T> {
  label: string;
  options: ChoiceOption<T>[];
  value: T;
  onChange: (value: T) => void;
  hint?: ReactNode;
  phoneColumns?: 2 | 3;
  className?: string;
}

// A row of equal buttons for a short list of choices (a count, a type, true or false)
export const ChoiceGroup = <T extends string | number | boolean | null>({
  label,
  options,
  value,
  onChange,
  hint,
  phoneColumns,
  className,
}: ChoiceGroupProps<T>) => (
  <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
    <SegmentedControl
      label={label}
      options={options}
      value={value}
      onChange={onChange}
      size="sm"
      phoneColumns={phoneColumns}
    />
    {hint && <span className="text-xs text-neutral-500 dark:text-neutral-400">{hint}</span>}
  </div>
);

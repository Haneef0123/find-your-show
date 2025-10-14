import React from "react";
import { cn } from "@/lib/utils";
import type { SelectOption } from "@/types";

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  error?: string;
}

export const Select = React.memo(
  React.forwardRef<HTMLSelectElement, SelectProps>(
    ({ label, options, error, className, id, ...props }, ref) => {
      const selectId = id || label?.toLowerCase().replace(/\s+/g, "-");

      return (
        <div className="w-full">
          {label && (
            <label
              htmlFor={selectId}
              className="block text-sm font-semibold text-dark mb-2"
            >
              {label}
            </label>
          )}
          <select
            ref={ref}
            id={selectId}
            className={cn(
              "w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-dark focus:ring-1 focus:ring-dark focus:outline-none transition-all bg-white",
              error && "border-red-500 focus:border-red-500 focus:ring-red-500",
              className
            )}
            {...props}
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
        </div>
      );
    }
  )
);

Select.displayName = "Select";

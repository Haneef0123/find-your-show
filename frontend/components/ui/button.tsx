import React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}

export const Button = React.memo<ButtonProps>(
  ({
    children,
    variant = "primary",
    size = "md",
    isLoading = false,
    disabled,
    className,
    ...props
  }) => {
    const baseStyles =
      "font-medium rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center";

    const variants = {
      primary: "bg-dark hover:bg-dark-light text-white",
      secondary: "bg-white hover:bg-gray-50 text-dark border border-gray-200",
      ghost: "bg-transparent hover:bg-gray-50 text-dark",
    };

    const sizes = {
      sm: "px-4 py-2 text-sm",
      md: "px-5 py-2.5 text-sm",
      lg: "px-6 py-3.5 text-base",
    };

    return (
      <button
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? "Loading..." : children}
      </button>
    );
  }
);

Button.displayName = "Button";

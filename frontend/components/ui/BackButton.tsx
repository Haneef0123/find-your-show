import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface BackButtonProps {
  href?: string;
  onClick?: () => void;
  className?: string;
  variant?: "fixed" | "inline";
}

export const BackButton = React.memo<BackButtonProps>(
  ({ href, onClick, className, variant = "inline" }) => {
    const baseStyles =
      "flex items-center gap-2 px-5 py-2 bg-white rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition-all text-dark font-medium";

    const variantStyles = {
      fixed: "fixed top-4 left-4 z-50",
      inline: "",
    };

    const Icon = () => (
      <svg
        className="w-5 h-5 group-hover:-translate-x-1 transition-transform"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M10 19l-7-7m0 0l7-7m-7 7h18"
        />
      </svg>
    );

    if (href) {
      return (
        <Link
          href={href}
          className={cn(baseStyles, variantStyles[variant], className, "group")}
        >
          <Icon />
          Back
        </Link>
      );
    }

    return (
      <button
        onClick={onClick}
        className={cn(baseStyles, variantStyles[variant], className, "group")}
      >
        <Icon />
        Back
      </button>
    );
  }
);

BackButton.displayName = "BackButton";

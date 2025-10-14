import React from "react";
import { cn } from "@/lib/utils";

interface ErrorAlertProps {
  message: string;
  className?: string;
}

export const ErrorAlert = React.memo<ErrorAlertProps>(
  ({ message, className }) => {
    if (!message) return null;

    return (
      <div
        className={cn(
          "mb-6 p-4 bg-red-50 border-2 border-red-200 text-red-700 rounded-2xl text-sm font-medium relative z-10",
          className
        )}
        role="alert"
      >
        {message}
      </div>
    );
  }
);

ErrorAlert.displayName = "ErrorAlert";

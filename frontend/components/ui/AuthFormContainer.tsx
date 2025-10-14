import React from "react";
import { cn } from "@/lib/utils";

interface AuthFormContainerProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  className?: string;
}

export const AuthFormContainer = React.memo<AuthFormContainerProps>(
  ({ title, subtitle, children, className }) => {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 relative">
        <div className={cn("w-full max-w-md", className)}>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-10">
            <div className="text-center mb-8">
              <h1 className="text-3xl md:text-4xl font-bold text-dark mb-2 tracking-tight">
                {title}
              </h1>
              <p className="text-slate-600">{subtitle}</p>
            </div>
            {children}
          </div>
        </div>
      </div>
    );
  }
);

AuthFormContainer.displayName = "AuthFormContainer";

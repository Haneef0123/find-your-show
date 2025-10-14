import React from "react";
import Link from "next/link";
import { Button } from "./index";

interface NavbarProps {
  isAuthenticated: boolean;
  username?: string;
  onLogout?: () => void;
  onLogin?: () => void;
  onSignUp?: () => void;
}

export const Navbar = React.memo<NavbarProps>(
  ({ isAuthenticated, username, onLogout, onLogin, onSignUp }) => {
    return (
      <nav
        className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-sm"
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex justify-between items-center">
            <Link
              href="/"
              className="text-2xl md:text-3xl font-bold text-dark tracking-tight hover:opacity-80 transition-opacity"
            >
              Find your show
            </Link>
            <div className="flex items-center gap-3">
              {isAuthenticated && username ? (
                <>
                  <span className="text-sm text-slate hidden sm:inline">
                    Welcome, {username}
                  </span>
                  <Button
                    onClick={onLogout}
                    variant="secondary"
                    size="sm"
                    aria-label="Logout from your account"
                  >
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    onClick={onLogin}
                    variant="secondary"
                    size="sm"
                    aria-label="Log in to your account"
                  >
                    Log In
                  </Button>
                  <Button
                    onClick={onSignUp}
                    variant="primary"
                    size="sm"
                    aria-label="Create a new account"
                  >
                    Sign Up
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
    );
  }
);

Navbar.displayName = "Navbar";

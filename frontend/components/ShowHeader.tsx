import React from "react";

interface ShowHeaderProps {
  title: string;
  year: number | null;
  posterPath: string | null;
  rating: number;
  runtime: number;
  status: string | null;
  network: string | null;
}

export const ShowHeader = React.memo<ShowHeaderProps>(
  ({ title, year, posterPath, rating, runtime, status, network }) => {
    return (
      <div className="relative h-96 bg-gradient-to-br from-slate-100 to-slate-200">
        {posterPath && (
          <img
            src={posterPath}
            alt={title}
            className="absolute inset-0 w-full h-full object-cover opacity-20"
          />
        )}
        {!posterPath && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-slate-300 text-8xl opacity-50">📺</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-dark/90 to-transparent" />

        <div className="absolute bottom-0 left-0 right-0 p-8">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-3 tracking-tight">
              {title} {year && <span className="text-rose">({year})</span>}
            </h1>
            <div className="flex flex-wrap gap-3 items-center">
              {rating > 0 && (
                <span className="bg-rose px-3 py-1.5 rounded-full text-sm font-medium">
                  ⭐ {rating.toFixed(1)}
                </span>
              )}
              <span className="bg-white/20 px-3 py-1.5 rounded-full text-sm font-medium">
                {runtime} min
              </span>
              {status && (
                <span className="bg-white/20 px-3 py-1.5 rounded-full text-sm font-medium capitalize">
                  {status}
                </span>
              )}
              {network && (
                <span className="bg-white/20 px-3 py-1.5 rounded-full text-sm font-medium">
                  {network}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }
);

ShowHeader.displayName = "ShowHeader";

import React from "react";
import { Loader2 } from "lucide-react";

export default function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="relative">
        <div className="absolute inset-0 bg-emerald-500/20 blur-xl rounded-full"></div>
        <Loader2 className="w-12 h-12 text-emerald-500 animate-spin relative z-10" />
      </div>
      <p className="text-neutral-400 text-sm font-medium animate-pulse tracking-widest uppercase">
        Loading data...
      </p>
    </div>
  );
}

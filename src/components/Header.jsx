import React from "react";
import { IMG } from "../game/assets";

export const Header = ({ className = "", tagline = "Collect 10 Wegovy\u00AE Pens" }) => {
  return (
    <header
      className={`absolute top-8 left-0 right-0 flex flex-col items-center z-30 ${className}`}
    >
      <img
        src={IMG.Logo}
        alt="hers"
        draggable={false}
        className="h-10 w-auto select-none"
      />
      <div className="mt-5 rounded-full bg-white px-5 py-2 shadow-md">
        <span className="text-sm font-medium text-neutral-800">{tagline}</span>
      </div>
    </header>
  );
};

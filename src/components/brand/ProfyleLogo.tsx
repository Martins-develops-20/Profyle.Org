import React from "react";

interface ProfyleLogoProps {
  variant?: "horizontal" | "icon";
  theme?: "light" | "dark";
  className?: string;
}

export function ProfyleLogo({
  variant = "horizontal",
  theme = "light",
  className = "",
}: ProfyleLogoProps) {
  const markColor = theme === "dark" ? "#FFFFFF" : "#7655F6";
  const textColor = theme === "dark" ? "text-white" : "text-[#18181B]";

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Geometric P + structurally integrated 4-point spark */}
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M7 27V7.5C7 6.11929 8.11929 5 9.5 5H17.2C21.5 5 24.5 7.7 24.5 11.7C24.5 15.7 21.5 18.4 17.2 18.4H12.2V27H7Z"
          fill={markColor}
        />
        <circle cx="16.4" cy="11.7" r="3.1" fill={theme === "dark" ? "#18181B" : "#FFFFFF"} />
        {/* Four-point spark integrated at upper-right shoulder */}
        <path
          d="M25.5 2L26.55 5.45L30 6.5L26.55 7.55L25.5 11L24.45 7.55L21 6.5L24.45 5.45L25.5 2Z"
          fill={theme === "dark" ? "#A594FF" : "#5935D5"}
        />
      </svg>
      {variant === "horizontal" && (
        <span className={`text-xl font-semibold tracking-tight lowercase ${textColor}`}>
          profyle
        </span>
      )}
    </span>
  );
}

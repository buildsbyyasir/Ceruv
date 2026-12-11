/**
 * One DISTINCT real SVG line icon per directory calculator (45 total),
 * keyed by the exact entry name in src/lib/directory-data.ts.
 *
 * Previously every "See More" entry fell back to the same generic
 * calculator icon (the suite ICONS map is keyed by title-case suite names,
 * which never matched the directory names). Each icon here is a thin
 * gradient-stroke line drawing that fits its calculator — no letters,
 * no emoji, no repeats.
 */
import React, { type ReactNode } from "react";

/** Icon keys — one per directory entry, all unique. */
export const DIRECTORY_ICON_KEYS: Record<string, string> = {
  // US tools (10)
  "Paycheck calculator": "paycheck",
  "Hourly pay calculator": "hourly",
  "Overtime calculator": "overtime",
  "Salary to hourly calculator": "salary-hourly",
  "Pay raise calculator": "pay-raise",
  "Bonus calculator": "bonus",
  "Biweekly paycheck calculator": "biweekly",
  "Paycheck tax calculator": "paycheck-tax",
  "Weighted average overtime calculator": "weighted-overtime",
  "California overtime calculator": "california-overtime",
  "Compare job offers calculator": "swap",
  // US state paycheck calculators (20)
  "California paycheck calculator": "california-paycheck",
  "North Carolina paycheck calculator": "north-carolina",
  "Tennessee paycheck calculator": "tennessee",
  "South Carolina paycheck calculator": "south-carolina",
  "Indiana paycheck calculator": "indiana",
  "Ohio paycheck calculator": "ohio",
  "Virginia paycheck calculator": "virginia",
  "Michigan paycheck calculator": "michigan",
  "Maryland paycheck calculator": "maryland",
  "Missouri paycheck calculator": "missouri",
  "Oklahoma paycheck calculator": "oklahoma",
  "Texas paycheck calculator": "texas",
  "Florida paycheck calculator": "florida",
  "Illinois paycheck calculator": "illinois",
  "Georgia paycheck calculator": "georgia",
  "Colorado paycheck calculator": "colorado",
  "Oregon paycheck calculator": "oregon",
  "Minnesota paycheck calculator": "minnesota",
  "Pennsylvania paycheck calculator": "pennsylvania",
  "New Jersey paycheck calculator": "new-jersey",
  // Americas (3)
  "Canada paycheck calculator": "canada",
  "Brazil take-home pay calculator": "brazil",
  "Mexico take-home pay calculator": "mexico",
  // Europe (7)
  "UK take-home pay calculator": "uk",
  "Ireland take-home pay calculator": "ireland",
  "Germany take-home pay calculator": "germany",
  "France take-home pay calculator": "france",
  "Netherlands take-home pay calculator": "netherlands",
  "Italy take-home pay calculator": "italy",
  "Spain take-home pay calculator": "spain",
  // Asia-Pacific (4)
  "Australia take-home pay calculator": "australia",
  "Singapore take-home pay calculator": "singapore",
  "India take-home pay calculator": "india",
  "Japan take-home pay calculator": "japan",
};

/** Generic fallback — only used when a name has no key (never for the 45). */
export const FALLBACK_DIRECTORY_ICON_KEY = "calculator";

export function directoryIconKey(name: string): string {
  return DIRECTORY_ICON_KEYS[name] ?? FALLBACK_DIRECTORY_ICON_KEY;
}

function Icon({ children, className = "h-7 w-7" }: { children: ReactNode; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="url(#ceruvIconGrad)"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {children}
    </svg>
  );
}

const PATHS: Record<string, ReactNode> = {
  paycheck: (
    <>
      <path d="M6 2.5h12V21l-2-1.4-2 1.4-2-1.4L10 21l-2-1.4L6 21z" />
      <path d="M12 6.5v6M14.2 8.2c-.5-.9-1.3-1.4-2.2-1.4-1.2 0-2.1.8-2.1 1.9 0 2.6 4.3 1.3 4.3 3.7 0 1.1-.9 1.9-2.2 1.9-.9 0-1.7-.5-2.2-1.4" />
    </>
  ),
  hourly: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 6.5V12l3.5 2" />
      <path d="M12 3.5v1.5M12 19v1.5M3.5 12H5M19 12h1.5" strokeWidth="1.4" />
    </>
  ),
  overtime: (
    <>
      <circle cx="12" cy="13.5" r="7.5" />
      <path d="M12 9.5v4l2.8 1.6M9.5 2.5h5M12 2.5V6" />
      <path d="M18.5 3.5l1.8 1-1.8 1z" fill="#8b5cf6" stroke="none" />
    </>
  ),
  "salary-hourly": (
    <>
      <path d="M4 7.5h11M11.5 4 15 7.5 11.5 11M20 16.5H9M12.5 13l-3.5 3.5 3.5 3.5" />
      <circle cx="18.5" cy="5" r="2.6" />
      <path d="M18.5 3.6v1.4l1 .6" strokeWidth="1.4" />
    </>
  ),
  "pay-raise": (
    <>
      <path d="M3 16.5 8.5 11l3.5 3.5L21 5.5" />
      <path d="M15 5.5h6v6" />
    </>
  ),
  bonus: (
    <>
      <path d="M4 10h16v10.5H4z" />
      <path d="M12 10v10.5" />
      <path d="M12 10c-4.5 0-5.5-2.5-4-4.5C9.5 3.5 12 5.5 12 10zm0 0c4.5 0 5.5-2.5 4-4.5C14.5 3.5 12 5.5 12 10z" />
    </>
  ),
  biweekly: (
    <>
      <path d="M4 6h16v14.5H4z" />
      <path d="M4 10.5h16M8.5 3v4M15.5 3v4" />
      <path d="M8 15.5l2.5 2.5L16 12.5" />
    </>
  ),
  "paycheck-tax": (
    <>
      <path d="M6 2.5h8.5L19 7v14.5H6z" />
      <path d="M14 2.5V7.5H19" />
      <circle cx="10" cy="13" r="1.2" />
      <circle cx="14.5" cy="16.5" r="1.2" />
      <path d="M15.5 11.5 8.5 18" strokeWidth="1.4" />
    </>
  ),
  "weighted-overtime": (
    <>
      <path d="M12 4.5V20M8 20h8M12 6.5 5 8.5M12 6.5l7 2" />
      <path d="M5 8.5 2.8 13.5a2.4 2.4 0 0 0 4.4 0zM19 8.5l-2.2 5a2.4 2.4 0 0 0 4.4 0z" />
    </>
  ),
  "california-overtime": (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5 5l1.8 1.8M17.2 17.2 19 19M19 5l-1.8 1.8M6.8 17.2 5 19" />
    </>
  ),
  "california-paycheck": (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M3.5 16c2-1.4 4-1.4 6 0s4 1.4 6 0 3.5-1.2 5 0M3.5 20c2-1.4 4-1.4 6 0s4 1.4 6 0 3.5-1.2 5 0" />
    </>
  ),
  "north-carolina": (
    <>
      <path d="M2.5 19.5 8.5 7l4 7.5L15 11l6.5 8.5z" />
      <path d="M8.5 7l1.6 2.6" strokeWidth="1.4" />
    </>
  ),
  tennessee: (
    <>
      <path d="M9.5 18.5V6l9-2v12.5" />
      <circle cx="7" cy="18.5" r="2.5" />
      <circle cx="16" cy="14.5" r="2.5" />
    </>
  ),
  "south-carolina": (
    <>
      <path d="M12 21V10" />
      <path d="M12 10C10 6.5 7 5.5 4.5 7c2.5.3 4.3 1.8 5.5 4M12 10c2-3.5 5-4.5 7.5-3-2.5.3-4.3 1.8-5.5 4M12 10c-.5-3.5.5-6 3-7" />
    </>
  ),
  indiana: (
    <>
      <path d="M12 21.5V9" />
      <path d="M12 9C10 7 9.5 5 10 3.5 11.5 4.5 12 6.5 12 9zm0 0c2-2 2.5-4 2-5.5C12.5 4.5 12 6.5 12 9z" />
      <path d="M12 13.5c-2-1.5-3-3-2.5-4.5C11 10 12 11.5 12 13.5zm0 0c2-1.5 3-3 2.5-4.5C13 10 12 11.5 12 13.5z" />
    </>
  ),
  ohio: (
    <>
      <path d="M4 21h16M6 21v-7.5h12V21" />
      <path d="M12 6.5c-3.2 0-4.5 2-4.5 4h9c0-2-1.3-4-4.5-4zM12 6.5v-3" />
      <path d="M8.5 13.5V21M12 13.5V21M15.5 13.5V21" strokeWidth="1.4" />
    </>
  ),
  virginia: (
    <>
      <path d="M7 21h10M8.5 18.5h7M9.5 18.5V8h5v10.5M7 8h10M10 5.5h4M12 5.5V3" />
    </>
  ),
  michigan: (
    <>
      <path d="M3 9c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M3 14.5c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M3 20c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0" />
    </>
  ),
  maryland: (
    <>
      <circle cx="12" cy="5" r="2" />
      <path d="M12 7.5V21M7.5 11h9M4.5 13.5c0 3.5 3 6.5 7.5 6.5s7.5-3 7.5-6.5" />
    </>
  ),
  missouri: (
    <>
      <path d="M3.5 21c0-10 3.8-17.5 8.5-17.5S20.5 11 20.5 21" />
      <path d="M2 21h20" />
    </>
  ),
  oklahoma: (
    <>
      <path d="M4 5h16M6.5 9.5h11M9 14h6M11 18.5h2" />
      <path d="M12 18.5V21" />
    </>
  ),
  texas: (
    <>
      <path d="M12 3.5 14.6 9l6 .7-4.5 4.1 1.2 5.9L12 16.7l-5.3 3 1.2-5.9L3.4 9.7l6-.7z" />
    </>
  ),
  florida: (
    <>
      <path d="M12 3.5V20M12 3.5C10 7 8 11 7 15.5M12 3.5c2 3.5 4 7.5 5 12" />
      <path d="M12 3.5C9.5 2 6.5 2 4.5 3.5c2.5.8 5 1 7.5 0zm0 0c2.5-1.5 5.5-1.5 7.5 0-2.5.8-5 1-7.5 0z" />
    </>
  ),
  illinois: (
    <>
      <path d="M9 21V4h6v17M9 21h6" />
      <path d="M10.5 7.5h3M10.5 11h3M10.5 14.5h3M10.5 18h3" strokeWidth="1.3" />
    </>
  ),
  georgia: (
    <>
      <circle cx="12" cy="13.5" r="7" />
      <path d="M12 6.5c0-2 1-3.5 3-4.5M12 6.5C10.5 4.5 9 3.5 7 3.5" />
    </>
  ),
  colorado: (
    <>
      <circle cx="17.5" cy="5.5" r="2.3" />
      <path d="M2.5 20 8 10l3.5 5 2.5-3.5L21 20z" />
    </>
  ),
  oregon: (
    <>
      <path d="M12 3.5 17 10h-3l4 6H6l4-6H7z" />
      <path d="M12 16v5M9.5 21h5" />
    </>
  ),
  minnesota: (
    <>
      <circle cx="12" cy="6.5" r="2.5" />
      <path d="M3 14c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M3 19c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0" />
    </>
  ),
  pennsylvania: (
    <>
      <path d="M12 3.5c-4 0-6 2.5-6 6v3.5H4.5V16h15v-3H18V9.5c0-3.5-2-6-6-6z" />
      <path d="M10 16h4M12 16v2.5M12 18.5c-1.5 0-2.5 1-2.5 2.5h5c0-1.5-1-2.5-2.5-2.5z" />
      <path d="M13.5 7.5 12 10l1 2.5" strokeWidth="1.3" />
    </>
  ),
  "new-jersey": (
    <>
      <path d="M3 21V9M21 21V9M3 9h18" />
      <path d="M3 9c3 4 6 6 9 6s6-2 9-6M6.5 9v4M12 15v6M17.5 9v4" strokeWidth="1.3" />
    </>
  ),
  canada: (
    <>
      <path d="M12 2.5 13.8 7l4.7-1.2-1.6 4.4 4.1 1.3-3.8 2 1.6 4.3-4.6-1.4L12 21l-2.2-4.6-4.6 1.4 1.6-4.3-3.8-2 4.1-1.3-1.6-4.4L10.2 7z" />
    </>
  ),
  brazil: (
    <>
      <path d="M6 21.5v-19" />
      <path d="M6 3.5h12l-2.5 3.5L18 10.5H6" />
      <circle cx="12" cy="7" r="1.6" />
    </>
  ),
  mexico: (
    <>
      <path d="M12 4.5 3.5 20h17z" />
      <path d="M12 10l-3 5.5M12 10l3 5.5M8 15.5h8" />
    </>
  ),
  uk: (
    <>
      <path d="M9.5 21V10L12 3.5 14.5 10v11M9.5 21h5" />
      <circle cx="12" cy="9" r="2" />
      <path d="M12 9V7.6M12 9h1.2" strokeWidth="1.3" />
    </>
  ),
  ireland: (
    <>
      <circle cx="9" cy="9.5" r="2.6" />
      <circle cx="15" cy="9.5" r="2.6" />
      <circle cx="12" cy="14" r="2.6" />
      <path d="M12 16.5c0 2.5-.8 4-2.5 5" />
    </>
  ),
  germany: (
    <>
      <path d="M5 21V10l2-2V4.5h2.5V8h2V4.5h2.5V8h2V4.5H18.5V8l2 2v11" />
      <path d="M9.5 21v-5h5v5" />
    </>
  ),
  france: (
    <>
      <path d="M12 3.5V21M12 3.5C10 8.5 7.5 14 5.5 21M12 3.5c2 5 4.5 10.5 6.5 17.5M8.5 14.5h7M6.8 18h10.4" />
    </>
  ),
  netherlands: (
    <>
      <path d="M9.5 21V11L12 5.5 14.5 11v10M9.5 21h5" />
      <path d="M12 9.5 7 5M12 9.5l5-4.5M12 9.5V4M12 9.5 8 13.5M12 9.5l4 4" />
    </>
  ),
  italy: (
    <>
      <path d="M10 3.5 12.5 21M14.5 3.5 17 21" />
      <path d="M10.6 8l5.3.9M11.4 13l5 .8M12 17.5l4.6.7" />
    </>
  ),
  spain: (
    <>
      <path d="M12 20.5a8.5 8.5 0 0 1-8.5-8.5h17A8.5 8.5 0 0 1 12 20.5z" />
      <path d="M12 12v8.5M12 12 5.5 8M12 12l6.5-4M12 12V6" />
    </>
  ),
  australia: (
    <>
      <path d="M3.5 20.5c0-6.5 3-11 8.5-11-2.2 3.2-2.2 7 0 11M12 20.5c0-7.5 3-12.5 8.5-12.5-2.2 4-2.2 8.5 0 12.5" />
      <path d="M3 20.5h18" />
    </>
  ),
  singapore: (
    <>
      <path d="M8.5 21V9L12 4.5 15.5 9v12M8.5 21h7M12 9v12" />
      <path d="M10.2 12.5h.01M13.8 12.5h.01M10.2 16h.01M13.8 16h.01" strokeWidth="2.2" />
    </>
  ),
  india: (
    <>
      <path d="M12 4.5c-3 0-4.5 2-4.5 4.5v1.5h9V9c0-2.5-1.5-4.5-4.5-4.5zM12 4.5V2.5M5.5 21v-8h13v8M5.5 13H4v8M18.5 13H20v8M9 21v-4.5h6V21" />
    </>
  ),
  japan: (
    <>
      <path d="M3.5 6.5c5.5 1.8 10.5 1.8 17 0M6 11.5c4 1.2 8 1.2 12 0M8 7v13.5M16 7v13.5M6.5 20.5h11" />
    </>
  ),
  swap: (
    <>
      <path d="M4 7.5h13M14.5 4 18 7.5 14.5 11" />
      <path d="M20 16.5H7M9.5 13 6 16.5 9.5 20" />
    </>
  ),
  calculator: (
    <>
      <rect x="5" y="2.5" width="14" height="19" rx="2.5" />
      <path d="M8.5 6.5h7M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5h.01M8.5 18h.01M12 18h.01M15.5 18h.01" />
    </>
  ),
};

/** Render the icon for a directory entry name (falls back to the calculator). */
export function DirectoryIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const key = directoryIconKey(name);
  return <Icon className={className}>{PATHS[key] ?? PATHS.calculator}</Icon>;
}

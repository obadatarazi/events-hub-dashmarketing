import { Fragment } from "react";

export function Logo() {
  return (
    <svg className="logo-svg" viewBox="0 0 560 168" role="img" aria-hidden="true">
      <defs>
        <linearGradient id="hubLime" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7ED957" />
          <stop offset="0.55" stopColor="#BEFA02" />
          <stop offset="1" stopColor="#E4FF3A" />
        </linearGradient>
      </defs>
      <rect x="10" y="10" width="540" height="132" rx="22" fill="none" stroke="url(#hubLime)" strokeWidth="8" />
      <rect x="268" y="128" width="236" height="26" fill="#000" />
      <text x="280" y="106" textAnchor="middle" fontFamily="Poppins, sans-serif" fontWeight="800" fontSize="72" letterSpacing="1">
        <tspan fill="#fff">EVENTS</tspan>
        <tspan dx="26" fill="url(#hubLime)">HUB</tspan>
      </text>
      <text x="276" y="150" fontFamily="Poppins, sans-serif" fontSize="18" fontWeight="600">
        <tspan fill="#fff">by </tspan>
        <tspan fill="#BEFA02">Dash-</tspan>
        <tspan fill="#fff"> Marketing.US</tspan>
      </text>
    </svg>
  );
}

export function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 3a13 13 0 00-11.2 19.6L3 29l6.6-1.7A13 13 0 1016 3zm0 23.6a10.6 10.6 0 01-5.4-1.5l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1116 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.7 8.7 0 01-4.3-3.8c-.3-.6.3-.5 1-1.7.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 00-.9.4 3.6 3.6 0 00-1.1 2.7 6.3 6.3 0 001.3 3.3 14.3 14.3 0 005.5 4.9c1.4.6 2.9 1 3.9.8a3.3 3.3 0 002.1-1.5 2.7 2.7 0 00.2-1.5c-.1-.2-.3-.3-.6-.4z" />
    </svg>
  );
}

/** Stroke icons for the ten service cards, in dict.services.items order. */
export const SERVICE_ICONS = [
  <path key="0" d="M6 40h36M10 40V18l14-8 14 8v22M18 40V26h12v14" />,
  <path key="1" d="M24 6l16 9v18l-16 9-16-9V15z M24 6v18m0 0l16-9M24 24L8 15m16 9v18" />,
  <path key="2" d="M8 38l14-14m4-4l4-4 6 6-4 4m-6-6l6 6M28 10l10 10M6 42l6-2-4-4z" />,
  <path key="3" d="M6 10h36v22H6z M18 40h12 M24 32v8 M14 18l6 5-6 5 M24 28h10" />,
  <path key="4" d="M10 38L30 8l8 6-20 30H10z M26 14l8 6 M10 44h28" />,
  <path key="5" d="M8 20v8l22 10V10L8 20z M30 16h4a6 6 0 010 16h-4 M12 28l3 12h6l-3-10" />,
  <Fragment key="6"><circle cx="24" cy="24" r="17" /><path d="M7 24h34 M24 7c6 6 6 28 0 34 M24 7c-6 6-6 28 0 34" /></Fragment>,
  <path key="7" d="M24 6l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" />,
  <Fragment key="8"><circle cx="17" cy="14" r="6" /><path d="M6 40v-5a11 11 0 0122 0v5 M32 12a5.5 5.5 0 010 11 M36 40v-4a9 9 0 00-5-8" /></Fragment>,
  <Fragment key="9"><rect x="14" y="5" width="20" height="38" rx="4" /><path d="M21 21l8 5-8 5z M20 9h8" /></Fragment>,
];

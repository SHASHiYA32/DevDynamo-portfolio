type Name = "mail" | "phone" | "whatsapp" | "facebook" | "instagram" | "linkedin";

const common = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
};

export default function Icon({ name, className }: { name: Name; className?: string }) {
  switch (name) {
    case "mail":
      return (
        <svg {...common} className={className}>
          <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
          <path d="m4.5 8.5 7.5 5.5 7.5-5.5" />
        </svg>
      );
    case "phone":
      return (
        <svg {...common} className={className}>
          <path d="M6.6 4h2.6l1.2 3.3-1.6 1.2a10 10 0 0 0 4.7 4.7l1.2-1.6 3.3 1.2v2.6a2 2 0 0 1-2.1 2A13 13 0 0 1 4.6 6.1 2 2 0 0 1 6.6 4z" />
        </svg>
      );
    case "whatsapp":
      return (
        <svg {...common} className={className}>
          <path d="M12 4a8 8 0 0 0-6.9 12L4 20l4.1-1.1A8 8 0 1 0 12 4z" />
          <path d="M9.2 8.8c.3 2 2.1 3.9 4.1 4.5l1.1-1.1-1.4-.9-.7.6c-.8-.4-1.5-1.1-1.9-1.9l.6-.7-.9-1.4z" fill="currentColor" stroke="none" />
        </svg>
      );
    case "facebook":
      return (
        <svg {...common} className={className}>
          <path d="M14.5 20v-7h2.3l.4-2.8h-2.7V8.5c0-.8.3-1.3 1.4-1.3h1.4V4.7c-.3 0-1.1-.1-2.1-.1-2.1 0-3.4 1.2-3.4 3.5v2.1H9.5V13h2.3v7z" />
        </svg>
      );
    case "instagram":
      return (
        <svg {...common} className={className}>
          <rect x="4" y="4" width="16" height="16" rx="4.5" />
          <circle cx="12" cy="12" r="3.6" />
          <circle cx="16.9" cy="7.1" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      );
    case "linkedin":
      return (
        <svg {...common} className={className}>
          <rect x="5" y="9.5" width="3" height="9" />
          <circle cx="6.5" cy="6" r="1.6" />
          <path d="M11 9.5h2.8v1.3c.5-.9 1.5-1.5 2.9-1.5 2.4 0 3.3 1.5 3.3 3.8v5.4h-3v-4.8c0-1.1-.4-1.8-1.4-1.8s-1.6.7-1.6 1.8v4.8h-3z" />
        </svg>
      );
  }
}

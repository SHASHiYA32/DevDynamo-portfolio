import { contact } from "@/src/lib/content";

// WhatsApp needs the number in international format: Sri Lanka's 0 becomes 94.
const digits = contact.phone.replace(/\D/g, "");
const international = digits.startsWith("0") ? `94${digits.slice(1)}` : digits;

export const whatsapp = `https://wa.me/${international}?text=${encodeURIComponent(
  "Hi DevDynamo, I'd like to talk about a project."
)}`;

export type Social = { label: string; url: string; icon: "facebook" | "instagram" | "linkedin" };

// Paste your profile links here. Any entry left empty is simply not shown.
export const socials: Social[] = [
  { label: "Facebook", url: "", icon: "facebook" },
  { label: "Instagram", url: "", icon: "instagram" },
  { label: "LinkedIn", url: "", icon: "linkedin" },
];

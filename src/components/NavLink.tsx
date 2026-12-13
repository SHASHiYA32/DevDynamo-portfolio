"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { scrollToId } from "@/src/lib/scroll";

type Props = {
  /** "#section" jumps to a section (from any page), "/path" goes to a page. */
  href: string;
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
};

/**
 * Smart link used by the header and footer.
 *  - "/work"      -> normal page navigation
 *  - "#contact"   -> smooth-scrolls if that section is on this page, otherwise goes to "/#contact"
 */
export default function NavLink({ href, className, children, ...rest }: Props) {
  const pathname = usePathname();
  const isHash = href.startsWith("#");

  return (
    <Link
      href={isHash ? `/${href}` : href}
      className={className}
      aria-current={!isHash && href === pathname ? "page" : undefined}
      aria-label={rest["aria-label"]}
      onClick={(e) => {
        if (!isHash) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        if (document.querySelector(href)) {
          e.preventDefault();
          scrollToId(href);
        }
      }}
    >
      {children}
    </Link>
  );
}

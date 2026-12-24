"use client";

import { buttonVariants } from "@/components/ui";
import { LanguageSwitcher } from "@/lib/i18n/LanguageSwitcher";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils/cn";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";

type NavItem = { href: string; label: string };

/**
 * Mobile-only (md:hidden) disclosure nav: a hamburger that toggles a full-width
 * panel dropping from the header. Header must be position:relative for the panel.
 */
export function MobileMenu({
  items,
  cta,
  currentLocale,
  languageLabel,
}: {
  items: NavItem[];
  cta: NavItem;
  currentLocale: Locale;
  languageLabel: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label="Menu"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-11 w-11 items-center justify-center text-navy-900 hover:bg-steel-100"
      >
        <span className="relative block h-4 w-5" aria-hidden>
          <span
            className={cn(
              "absolute left-0 top-0 h-0.5 w-5 bg-current transition-transform",
              open && "translate-y-[7px] rotate-45",
            )}
          />
          <span
            className={cn(
              "absolute left-0 top-[7px] h-0.5 w-5 bg-current transition-opacity",
              open && "opacity-0",
            )}
          />
          <span
            className={cn(
              "absolute left-0 top-[14px] h-0.5 w-5 bg-current transition-transform",
              open && "-translate-y-[7px] -rotate-45",
            )}
          />
        </span>
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-nav"
            className="absolute overflow-hidden inset-x-0 top-full border-b border-border bg-surface shadow-md"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            <motion.nav
              className="flex flex-col divide-y divide-border"
              aria-label="Mobile"
              variants={{
                open: {
                  transition: { staggerChildren: 0.07, delayChildren: 0.08 },
                },
              }}
              initial="closed"
              animate="open"
            >
              {items.map((item) => (
                <motion.div
                  key={item.href}
                  variants={{
                    closed: { opacity: 0, x: -12 },
                    open: { opacity: 1, x: 0 },
                  }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                >
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="block px-4 py-3.5 text-sm font-medium uppercase tracking-wide text-navy-900 hover:bg-steel-50"
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}
            </motion.nav>
            <motion.div
              className="flex items-center justify-between gap-4 border-t border-border p-4"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: 0.08 + items.length * 0.07 }}
            >
              <div className="flex flex-col gap-1.5">
                <span className="text-xs uppercase tracking-wide text-muted-foreground">
                  {languageLabel}
                </span>
                <LanguageSwitcher currentLocale={currentLocale} align="start" />
              </div>
              <Link
                href={cta.href}
                onClick={() => setOpen(false)}
                className={buttonVariants({ variant: "accent", size: "sm" })}
              >
                {cta.label}
              </Link>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { announcement } from "@/content/site";

/** Yellow→red strip above the navbar (Figma 3257:1025). Dismiss hides it for this visit. */
/** `festive` is passed in by SiteHeader (a server component), so it follows the build date, not the visitor's clock. */
export function AnnouncementBar({ festive = false }: { festive?: boolean }) {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <div className={`relative flex items-center justify-center px-10 py-1.5 text-body text-on-brand ${festive ? "festive-bar" : "min-h-[30px]"}`} style={{ backgroundImage: "var(--gradient-announcement)" }}>
      {festive && (
        <div className="festive-bar-lights" aria-hidden="true">
          <span className="festive-string festive-string-left" />
          <span className="festive-string festive-string-right" />
        </div>
      )}
      {announcement.link ? (
        <p className="text-center">
          <a
            href={announcement.link.href}
            {...(announcement.link.external && { target: "_blank", rel: "noopener noreferrer" })}
            className="font-semibold underline underline-offset-4 transition-opacity duration-[250ms] hover:opacity-80"
          >
            {announcement.link.label}
          </a>{" "}
          {announcement.text}
        </p>
      ) : announcement.href ? (
        <Link href={announcement.href} className="text-center underline-offset-4 hover:underline">
          {announcement.text}
        </Link>
      ) : (
        <p className="text-center">{announcement.text}</p>
      )}
      <button
        type="button"
        onClick={() => setOpen(false)}
        aria-label={announcement.dismissLabel}
        className="absolute right-3 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-xs transition-opacity duration-[250ms] hover:opacity-70"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}

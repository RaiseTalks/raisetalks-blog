"use client";

import { Badge } from "@/components/ui/Badge";
import { contest, contestPhase, mascotContest } from "@/content/marketing/mascotContest";
import { useNow } from "@/lib/clock";

const DAY = 24 * 60 * 60 * 1000;

/**
 * Mascot Contest status under the hero numbers: which part of the contest is running and the days left
 * (entries open, then voting only, then closed). Worked out in the browser from the contest dates, because the
 * static build is a day old at worst; the server HTML carries the closing date instead.
 */
export function MascotPhase() {
  const now = useNow();
  const c = mascotContest.phase;
  if (now === null) return <p className="text-body text-copy">{c.fallback}</p>;

  const phase = contestPhase(now);
  if (phase === "closed") {
    return (
      <p className="flex flex-col items-center gap-2 text-body text-copy tablet:flex-row tablet:gap-3" aria-live="polite">
        <Badge variant="neutral">{c.closed.label}</Badge>
        {c.closed.text}
      </p>
    );
  }
  const close = Date.parse(phase === "entries" ? contest.dates.entriesClose : contest.dates.votingClose);
  const days = Math.floor((close - now) / DAY);
  const left = days > 1 ? c[phase].days.replace("{n}", String(days)) : days === 1 ? c[phase].day : c[phase].lastDay;
  return (
    <p className="flex flex-col items-center gap-2 text-body text-copy tablet:flex-row tablet:gap-3" aria-live="polite">
      <Badge variant="neutral" dot>{c[phase].label}</Badge>
      {left}
    </p>
  );
}

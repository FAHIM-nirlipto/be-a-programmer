import { useEffect } from "react";
import { tr } from "@/lib/i18n";
import { useMe } from "@/lib/queries";
import { isoDay } from "./items";

const LAST_KEY = "bap.reminder.lastDay";

export function notificationsSupported() {
  return typeof window !== "undefined" && "Notification" in window;
}

/**
 * Shows a browser notification at the learner's reminder time. Browsers only allow this while a tab of the app is
 * open (there is no push server - the academy is offline-first), so it is a gentle nudge, not a guarantee.
 */
export function useStudyReminder() {
  const me = useMe();
  const time = me.data?.profile.reminderTime;
  useEffect(() => {
    if (!time || !notificationsSupported()) return;
    const check = () => {
      if (Notification.permission !== "granted") return;
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      if (hhmm < time) return;
      const today = isoDay(now);
      let last: string | null = null;
      try {
        last = localStorage.getItem(LAST_KEY);
      } catch {
        /* ignore */
      }
      if (last === today) return;
      // Only fire within 30 minutes after the chosen time, so opening the app late at night does not nag.
      const [h, m] = time.split(":").map(Number);
      const minutesLate = now.getHours() * 60 + now.getMinutes() - ((h ?? 0) * 60 + (m ?? 0));
      if (minutesLate > 30) return;
      try {
        localStorage.setItem(LAST_KEY, today);
      } catch {
        /* ignore */
      }
      new Notification(tr("grow.planner.notifTitle"), { body: tr("grow.planner.notifBody"), tag: "bap-reminder" });
    };
    check();
    const id = setInterval(check, 30_000);
    return () => clearInterval(id);
  }, [time]);
}

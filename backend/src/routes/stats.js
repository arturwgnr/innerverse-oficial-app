import { Router } from "express";
import { pool } from "../db/pool.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

// Streak rule (EDITS.md batch 2): +1 for every distinct day with at least
// one entry. Gaps are forgiven, skipping a day or a few inside a 7-day
// window keeps the streak intact, it only resets once the user goes more
// than 7 full days without writing. "Full days without an entry" between
// two entry days d1 > d2 is (d1 - d2 - 1), today itself never counts as a
// missed day since it isn't over yet.
const STREAK_GRACE_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

function dayNumber(isoDate) {
  return Math.round(Date.parse(`${isoDate}T00:00:00Z`) / DAY_MS);
}

export function computeStreak(entryDaysDesc, todayIso) {
  if (!entryDaysDesc.length) return 0;
  let previous = dayNumber(todayIso);
  if (previous - dayNumber(entryDaysDesc[0]) - 1 > STREAK_GRACE_DAYS) return 0;
  let streak = 0;
  for (const day of entryDaysDesc) {
    const current = dayNumber(day);
    if (streak > 0 && previous - current - 1 > STREAK_GRACE_DAYS) break;
    streak++;
    previous = current;
  }
  return streak;
}

// The user's own calendar day, not the server's (Render runs in UTC, so a
// Brazilian entry at 22:00 used to land on "tomorrow"). The browser sends
// its IANA zone in x-timezone, validated here before it reaches SQL.
function resolveTimeZone(raw) {
  if (typeof raw !== "string" || !raw || raw.length > 64) return "UTC";
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: raw });
    return raw;
  } catch {
    return "UTC";
  }
}

// Aggregate metrics for the Stats page (EDITS.md round 2 #1's navigation
// overhaul: "entry counts, frequency of each mood, and other relevant
// metrics, shown as charts"). Everything here is plain SQL aggregation, no
// AI call, cheap enough to recompute on every visit rather than caching.
router.get("/", requireAuth, async (req, res) => {
  const userId = req.user.id;
  const timeZone = resolveTimeZone(req.get("x-timezone"));

  const [totalRows, moodRows, momentRows, weeklyRows, streakRows] = await Promise.all([
    pool.query("select count(*)::int as count from entries where user_id = $1", [userId]),
    pool.query(
      `select mood, count(*)::int as count from entries
       where user_id = $1 and mood is not null
       group by mood order by mood`,
      [userId]
    ),
    pool.query(
      `select moment, count(*)::int as count from entries
       where user_id = $1 group by moment`,
      [userId]
    ),
    // Last 8 calendar weeks (Monday-start), including weeks with zero entries
    // so the chart doesn't silently skip a quiet week.
    pool.query(
      `select date_trunc('week', occurred_at)::date as week_start, count(*)::int as count
       from entries
       where user_id = $1 and occurred_at >= now() - interval '8 weeks'
       group by week_start
       order by week_start`,
      [userId]
    ),
    // Distinct calendar days (in the user's own time zone) with at least
    // one entry, most recent first, used below for the streak.
    pool.query(
      `select distinct to_char(occurred_at at time zone $2, 'YYYY-MM-DD') as day from entries
       where user_id = $1
       order by day desc
       limit 1000`,
      [userId, timeZone]
    ),
  ]);

  const todayIso = new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date());
  const streak = computeStreak(
    streakRows.rows.map((r) => r.day),
    todayIso
  );

  res.json({
    totalEntries: totalRows.rows[0].count,
    byMood: moodRows.rows.map((r) => ({ mood: r.mood, count: r.count })),
    byMoment: momentRows.rows.map((r) => ({ moment: r.moment, count: r.count })),
    weekly: weeklyRows.rows.map((r) => ({ weekStart: r.week_start.toISOString().slice(0, 10), count: r.count })),
    currentStreak: streak,
  });
});

export default router;

import { Router } from "express";
import { pool } from "../db/pool.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

// Self-healing schema (What's New was stuck on "Loading" in production):
// batch 2 added title_pt/body_pt/slug and the streaks announcement in
// schema.sql, but production only gets those when db:migrate is run by
// hand, so the select below failed with "column does not exist" until
// then. This applies the same idempotent statements once per process, on
// first use, so the feature never depends on a manual migration step.
// Keep in sync with the matching block at the end of db/schema.sql.
let schemaReady = null;
function ensureNotificationsSchema() {
  if (!schemaReady) {
    schemaReady = pool
      .query(
        `alter table notifications add column if not exists title_pt text;
         alter table notifications add column if not exists body_pt text;
         alter table notifications add column if not exists slug text;
         create unique index if not exists notifications_slug_idx on notifications (slug) where slug is not null;
         insert into notifications (slug, title, body, title_pt, body_pt)
         values (
           'streaks-are-back',
           'Streaks are back (and they forgive you)',
           'Hi {name}, streaks are back. Every day you write adds one. Skipped a day? Two? We don''t panic and neither should you: your streak only resets after more than 7 full days of silence. Basically a streak with a very relaxed personality.',
           'Os streaks voltaram (e te perdoam)',
           'Oi {name}, os streaks voltaram. Cada dia que você escreve soma um. Pulou um dia? Dois? A gente não entra em pânico e você também não precisa: seu streak só zera depois de mais de 7 dias inteiros sem nenhuma entrada. Basicamente um streak com uma personalidade bem tranquila.'
         )
         on conflict (slug) where slug is not null do nothing;`
      )
      .catch((err) => {
        // Let the next request try again instead of caching the failure.
        schemaReady = null;
        throw err;
      });
  }
  return schemaReady;
}

// Broadcast "what's new" notifications (topbar bell icon), same rows for
// every user, `read` computed per the requesting user via the left join
// against notification_reads.
//
// EDITS.md batch 2: copy is picked per the reader's UI language (?lang=pt,
// falls back to English when a row has no Portuguese version) and any
// {name} placeholder is swapped for their preferred name from onboarding.
router.get("/", requireAuth, async (req, res) => {
  const lang = req.query.lang === "pt" ? "pt" : "en";
  await ensureNotificationsSchema();
  const [{ rows }, nameRows] = await Promise.all([
    pool.query(
      `select n.id, n.title, n.body, n.title_pt, n.body_pt, n.created_at,
              (nr.user_id is not null) as read
       from notifications n
       left join notification_reads nr on nr.notification_id = n.id and nr.user_id = $1
       order by n.created_at desc`,
      [req.user.id]
    ),
    pool.query("select preferred_name from onboarding_responses where user_id = $1", [req.user.id]),
  ]);
  const fallbackName = lang === "pt" ? "você" : "there";
  const name = nameRows.rows[0]?.preferred_name?.trim() || req.user.name?.split(" ")[0] || fallbackName;
  const fill = (text) => (text || "").replaceAll("{name}", name);
  res.json(
    rows.map((r) => ({
      id: r.id,
      title: fill(lang === "pt" && r.title_pt ? r.title_pt : r.title),
      body: fill(lang === "pt" && r.body_pt ? r.body_pt : r.body),
      created_at: r.created_at,
      read: r.read,
    }))
  );
});

// Marks every current notification read for this user in one go, called
// when the bell panel opens rather than requiring a request per item.
router.post("/read-all", requireAuth, async (req, res) => {
  await ensureNotificationsSchema();
  await pool.query(
    `insert into notification_reads (user_id, notification_id)
     select $1, id from notifications
     on conflict (user_id, notification_id) do nothing`,
    [req.user.id]
  );
  res.status(204).end();
});

export default router;

import { Router } from "express";
import { pool } from "../db/pool.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

// Broadcast "what's new" notifications (topbar bell icon), same rows for
// every user, `read` computed per the requesting user via the left join
// against notification_reads.
//
// EDITS.md batch 2: copy is picked per the reader's UI language (?lang=pt,
// falls back to English when a row has no Portuguese version) and any
// {name} placeholder is swapped for their preferred name from onboarding.
router.get("/", requireAuth, async (req, res) => {
  const lang = req.query.lang === "pt" ? "pt" : "en";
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
  await pool.query(
    `insert into notification_reads (user_id, notification_id)
     select $1, id from notifications
     on conflict (user_id, notification_id) do nothing`,
    [req.user.id]
  );
  res.status(204).end();
});

export default router;

import { Router } from "express";
import { db } from "@workspace/db";
import { menuStateTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { logger } from "../lib/logger";

const router = Router();

// Password: falls back to 'chef2026' if env var not set so existing setups keep working
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "chef2026";

// ── POST /api/menu/verify ─────────────────────────────────────────────────────
// Lightweight endpoint the client calls to validate the admin password server-side
// before granting UI access. Returns 200 on success, 401 on wrong password.
router.post("/menu/verify", (req, res) => {
  const password = req.headers["x-admin-password"];
  if (!password || password !== ADMIN_PASSWORD) {
    res.status(401).json({ error: "Password errata" });
    return;
  }
  res.json({ ok: true });
});

// ── GET /api/menu ─────────────────────────────────────────────────────────────
// Public — returns the stored menu state, or null if nothing saved yet.
router.get("/menu", async (_req, res) => {
  try {
    const rows = await db.select().from(menuStateTable).limit(1);
    if (rows.length === 0) {
      res.json(null);
      return;
    }
    res.json(rows[0].data);
  } catch (err) {
    logger.error({ err }, "Failed to load menu state");
    res.status(500).json({ error: "Failed to load menu" });
  }
});

// ── POST /api/menu ────────────────────────────────────────────────────────────
// Protected — requires X-Admin-Password header matching ADMIN_PASSWORD.
router.post("/menu", async (req, res) => {
  const password = req.headers["x-admin-password"];
  if (!password || password !== ADMIN_PASSWORD) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  try {
    const existing = await db.select({ id: menuStateTable.id }).from(menuStateTable).limit(1);
    if (existing.length === 0) {
      await db.insert(menuStateTable).values({ data: req.body });
    } else {
      await db
        .update(menuStateTable)
        .set({ data: req.body, updatedAt: new Date() })
        .where(eq(menuStateTable.id, existing[0].id));
    }
    res.json({ ok: true });
  } catch (err) {
    logger.error({ err }, "Failed to save menu state");
    res.status(500).json({ error: "Failed to save menu" });
  }
});

export default router;

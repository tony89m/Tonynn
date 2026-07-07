import fs from "fs";
import path from "path";
import app from "./app";
import { logger } from "./lib/logger";
import { db } from "@workspace/db";
import { menuStateTable } from "@workspace/db/schema";

const SNAPSHOT_PATH = path.join(process.cwd(), "menu-snapshot.json");

/**
 * On every startup, if a menu-snapshot.json exists, apply it to the database
 * (upsert). This is the source-of-truth at deploy time:
 *   Save → Publish → production starts → snapshot applied → customers see update.
 *
 * Running this unconditionally (not just when empty) means repeat publishes
 * always propagate the latest chef-saved data, even if the production DB already
 * has rows from a previous deployment.
 */
async function applySnapshotIfPresent(): Promise<void> {
  try {
    if (!fs.existsSync(SNAPSHOT_PATH)) {
      logger.info("No menu-snapshot.json found; skipping startup sync");
      return;
    }

    const snapshot = JSON.parse(fs.readFileSync(SNAPSHOT_PATH, "utf-8"));

    const existing = await db
      .select({ id: menuStateTable.id })
      .from(menuStateTable)
      .limit(1);

    if (existing.length === 0) {
      await db.insert(menuStateTable).values({ data: snapshot });
      logger.info("menu_state seeded from menu-snapshot.json");
    } else {
      const { eq } = await import("drizzle-orm");
      await db
        .update(menuStateTable)
        .set({ data: snapshot, updatedAt: new Date() })
        .where(eq(menuStateTable.id, existing[0].id));
      logger.info("menu_state updated from menu-snapshot.json");
    }
  } catch (err) {
    // Non-fatal — the app still starts; the menu will serve whatever is in the DB
    logger.warn({ err }, "Could not apply menu-snapshot.json (non-fatal)");
  }
}

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

applySnapshotIfPresent().then(() => {
  app.listen(port, (err) => {
    if (err) {
      logger.error({ err }, "Error listening on port");
      process.exit(1);
    }

    logger.info({ port }, "Server listening");
  });
});

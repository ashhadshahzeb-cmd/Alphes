/**
 * Removes the last build before a new one. Inside OneDrive, synced folders turn
 * into read-only reparse points that Next.js cannot delete. The Windows shell can.
 */
import { execFileSync } from "node:child_process";
import { existsSync, rmSync } from "node:fs";

const dir = ".next";
if (existsSync(dir)) {
  if (process.platform === "win32") execFileSync("cmd", ["/c", "rd", "/s", "/q", dir], { stdio: "inherit" });
  else rmSync(dir, { recursive: true, force: true });
}
if (existsSync(dir)) {
  console.error("Could not remove .next. Stop any running dev or start process, then try again.");
  process.exit(1);
}

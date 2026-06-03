import { execFile } from "node:child_process";
import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";

export const diagnosticRouter = Router();

const hostPattern = /^[\w.-]+$/;

function isValidHost(host: string) {
  if (!host || host.length > 253) return false;
  if (/[;&|$()`\\<>]/.test(host)) return false;
  return hostPattern.test(host);
}

diagnosticRouter.post("/ping", requireAuth, async (req, res) => {
  const host = String(req.body.host || "127.0.0.1");
  if (!isValidHost(host)) {
    res.status(400).json({ message: "Invalid host" });
    return;
  }

  const args = process.platform === "win32" ? ["-n", "1", host] : ["-c", "1", host];
  execFile("ping", args, { timeout: 5000 }, (error, stdout, stderr) => {
    res.json({
      host,
      output: stdout,
      error: error ? "Ping failed" : "",
      stderr: stderr ? "Ping stderr output" : ""
    });
  });
});

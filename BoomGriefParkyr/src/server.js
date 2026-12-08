import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import session from "express-session";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 3000);
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const SESSION_SECRET = process.env.SESSION_SECRET;

if (!ADMIN_PASSWORD || !SESSION_SECRET) {
  console.error("Missing ADMIN_PASSWORD or SESSION_SECRET environment variable.");
  process.exit(1);
}

app.set("trust proxy", 1);
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:"]
    }
  }
}));
app.use(express.json({ limit: "100kb" }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));
app.use(session({
  name: "bgp.sid",
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 8 * 60 * 60 * 1000
  }
}));

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, message: { error: "Too many login attempts" } });

function requireAuth(req, res, next) {
  if (req.session?.authenticated) return next();
  return res.status(401).json({ error: "Authentication required" });
}

app.post("/api/login", loginLimiter, (req, res) => {
  const password = String(req.body?.password || "");
  if (password !== ADMIN_PASSWORD) return res.status(401).json({ error: "Неверный пароль" });
  req.session.authenticated = true;
  res.json({ ok: true });
});

app.post("/api/logout", (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

app.get("/api/me", (req, res) => {
  res.json({ authenticated: Boolean(req.session?.authenticated) });
});

app.get("/api/status", requireAuth, (_req, res) => {
  // Provider connection is intentionally not guessed. Add the documented provider API here.
  res.json({
    connected: false,
    provider: "Hosting-Minecraft.pro",
    message: "API connection is not configured yet."
  });
});

app.get("/api/hosting/:section", requireAuth, (req, res) => {
  const allowed = new Set(["console", "plugins", "ports", "files", "backups", "settings"]);
  if (!allowed.has(req.params.section)) return res.status(404).json({ error: "Unknown section" });
  res.status(501).json({
    error: "Provider API integration is not configured",
    section: req.params.section,
    message: "Connect using the hosting provider's official API documentation."
  });
});

app.use(express.static(path.join(__dirname, "../public")));
app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "../public/index.html")));

app.listen(PORT, () => console.log(`BoomGriefParkyr listening on ${PORT}`));

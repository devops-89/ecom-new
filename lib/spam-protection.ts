import type { FormData } from "@/types/contact.types";

const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const BURST_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_IP = 5;
const MAX_BURST_PER_IP = 2;
const MAX_REQUESTS_PER_EMAIL = 2;
const MIN_FORM_FILL_MS = 2500; // Humans take >2.5s to fill 5+ fields
const MAX_FORM_AGE_MS = 24 * 60 * 60 * 1000; // 24 hours
const MAX_TRACKED_KEYS = 5000;

const DISPOSABLE_EMAIL_DOMAINS = new Set([
  "10minutemail.com",
  "10minutemail.net",
  "discard.email",
  "dispostable.com",
  "fakeinbox.com",
  "getnada.com",
  "guerrillamail.com",
  "guerrillamail.net",
  "guerrillamail.org",
  "maildrop.cc",
  "mailinator.com",
  "mailnesia.com",
  "mintemail.com",
  "mohmal.com",
  "sharklasers.com",
  "temp-mail.org",
  "tempmail.com",
  "tempmail.net",
  "throwawaymail.com",
  "trashmail.com",
  "yopmail.com",
]);

const AUTOMATED_USER_AGENTS = [
  "curl/",
  "wget/",
  "python-requests",
  "python-urllib",
  "scrapy",
  "httpclient",
  "java/",
  "go-http-client",
  "postmanruntime",
  "insomnia/",
  "node-fetch",
  "undici",
];

const SPAM_PATTERNS: RegExp[] = [
  /https?:\/\//i,
  /\bwww\.[a-z0-9-]+\.[a-z]{2,}/i,
  /\b(seo\s*service|backlinks?|guest\s*post|link\s*building|casino|gambling|betting|crypto\s*recovery|forex\s*signal|porn|viagra|cialis|escort)\b/i,
  /(.)\1{7,}/i, // 8+ identical repeated characters
  /[\r\n]/, // Header injection control chars
];

const ipHits = new Map<string, number[]>();
const emailHits = new Map<string, number[]>();

function pruneHits(
  store: Map<string, number[]>,
  key: string,
  now: number,
  windowMs: number
): number[] {
  const recent = (store.get(key) ?? []).filter((ts) => now - ts < windowMs);
  if (recent.length > 0) {
    store.set(key, recent);
  } else {
    store.delete(key);
  }

  // Keep memory bounded under sustained bot traffic
  if (store.size > MAX_TRACKED_KEYS) {
    for (const [k, timestamps] of store) {
      const valid = timestamps.filter((ts) => now - ts < windowMs);
      if (valid.length === 0) {
        store.delete(k);
      }
      if (store.size <= MAX_TRACKED_KEYS) break;
    }
  }

  return recent;
}

/**
 * Extracts client IP from standard proxy headers.
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return (
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("cf-connecting-ip")?.trim() ||
    "unknown"
  );
}

/**
 * Rejects obvious non-browser scripts and cross-origin automated posts.
 */
export function checkRequestOriginAndAgent(request: Request): {
  ok: boolean;
  reason?: string;
} {
  const userAgent = request.headers.get("user-agent")?.trim().toLowerCase() ?? "";
  if (!userAgent || AUTOMATED_USER_AGENTS.some((ua) => userAgent.includes(ua))) {
    return { ok: false, reason: "automated_user_agent" };
  }

  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) {
        return { ok: false, reason: "cross_origin_request" };
      }
    } catch {
      return { ok: false, reason: "invalid_origin" };
    }
  }

  return { ok: true };
}

/**
 * Checks honeypot field and human minimum submission timing.
 */
export function checkBotSignals(
  honeypot: unknown,
  formStartedAt: unknown
): { ok: boolean; reason?: string } {
  if (typeof honeypot === "string" && honeypot.trim().length > 0) {
    return { ok: false, reason: "honeypot_filled" };
  }

  if (typeof formStartedAt !== "number" || !Number.isFinite(formStartedAt)) {
    return { ok: false, reason: "missing_form_timestamp" };
  }

  const elapsed = Date.now() - formStartedAt;
  if (elapsed < MIN_FORM_FILL_MS || elapsed > MAX_FORM_AGE_MS) {
    return { ok: false, reason: "invalid_fill_duration" };
  }

  return { ok: true };
}

/**
 * Enforces sliding-window rate limits per IP and per email address.
 */
export function checkRateLimit(
  ip: string,
  email: string
): { allowed: boolean; retryAfterSeconds?: number } {
  const now = Date.now();
  const normalizedIp = ip || "unknown";
  const normalizedEmail = email.trim().toLowerCase();

  const recentIp = pruneHits(ipHits, normalizedIp, now, RATE_WINDOW_MS);
  const burstIp = recentIp.filter((ts) => now - ts < BURST_WINDOW_MS);

  if (burstIp.length >= MAX_BURST_PER_IP) {
    const oldestBurst = burstIp[0];
    return {
      allowed: false,
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((BURST_WINDOW_MS - (now - oldestBurst)) / 1000)
      ),
    };
  }

  if (recentIp.length >= MAX_REQUESTS_PER_IP) {
    const oldestIp = recentIp[0];
    return {
      allowed: false,
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((RATE_WINDOW_MS - (now - oldestIp)) / 1000)
      ),
    };
  }

  const recentEmail = pruneHits(
    emailHits,
    normalizedEmail,
    now,
    RATE_WINDOW_MS
  );
  if (recentEmail.length >= MAX_REQUESTS_PER_EMAIL) {
    const oldestEmail = recentEmail[0];
    return {
      allowed: false,
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((RATE_WINDOW_MS - (now - oldestEmail)) / 1000)
      ),
    };
  }

  return { allowed: true };
}

/**
 * Records a validated submission for future rate-limit checks.
 */
export function recordSubmission(ip: string, email: string): void {
  const now = Date.now();
  const normalizedIp = ip || "unknown";
  const normalizedEmail = email.trim().toLowerCase();

  const recentIp = pruneHits(ipHits, normalizedIp, now, RATE_WINDOW_MS);
  recentIp.push(now);
  ipHits.set(normalizedIp, recentIp);

  const recentEmail = pruneHits(
    emailHits,
    normalizedEmail,
    now,
    RATE_WINDOW_MS
  );
  recentEmail.push(now);
  emailHits.set(normalizedEmail, recentEmail);
}

/**
 * Inspects email domain and text fields for disposable emails or spam content.
 */
export function checkSpamContent(data: FormData): {
  ok: boolean;
  error?: string;
} {
  const emailDomain = data.email.split("@")[1]?.toLowerCase().trim() ?? "";
  if (DISPOSABLE_EMAIL_DOMAINS.has(emailDomain)) {
    return {
      ok: false,
      error: "Please use a valid business or personal email address.",
    };
  }

  const textFields = [
    data.name,
    data.brandName,
    data.businessNature,
    data.category,
    data.currentSales,
    data.averageSalesPrice,
    data.targetSales,
  ];

  for (const field of textFields) {
    if (!field) continue;
    if (SPAM_PATTERNS.some((pattern) => pattern.test(field))) {
      return {
        ok: false,
        error: "Submission contains disallowed links or invalid content.",
      };
    }
  }

  return { ok: true };
}

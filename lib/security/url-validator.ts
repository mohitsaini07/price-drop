const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "localhost.localdomain",
  "ip6-localhost",
  "ip6-loopback",
  "metadata.google.internal",
  "metadata",
]);

const TRACKING_PARAMS = new Set([
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "fbclid",
  "gclid",
  "dclid",
  "msclkid",
  "mc_cid",
  "mc_eid",
  "igshid",
  "ref",
  "ref_",
  "tag",
  "linkcode",
  "camp",
  "creative",
  "creativeasin",
  "psc",
  "th",
  "srsltid",
]);

export interface UrlValidationResult {
  valid: boolean;
  url?: string;
  normalizedUrl?: string;
  domain?: string;
  error?: string;
}

function isPrivateOrReservedIpv4(ip: string): boolean {
  const parts = ip.split(".").map((p) => Number(p));
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return false;
  }
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a >= 224) return true;
  return false;
}

function isBlockedHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (!host || BLOCKED_HOSTNAMES.has(host)) return true;
  if (
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".localhost") ||
    host.endsWith(".arpa")
  ) {
    return true;
  }

  // Block IPv4 private/reserved ranges and integer-encoded IPs
  if (/^\d+$/.test(host)) return true;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) && isPrivateOrReservedIpv4(host)) {
    return true;
  }

  // Block IPv6 loopback, link-local, unique-local
  if (
    host === "::1" ||
    host === "::" ||
    host.startsWith("fe80:") ||
    host.startsWith("fc") ||
    host.startsWith("fd") ||
    host.includes("::ffff:127.") ||
    host.includes("::ffff:10.") ||
    host.includes("::ffff:169.254.") ||
    host.includes("::ffff:192.168.")
  ) {
    return true;
  }

  // Require at least one dot for public domain names
  if (!host.includes(".")) return true;

  return false;
}

export function normalizeProductUrl(parsed: URL): string {
  const clean = new URL(parsed.toString());
  clean.hash = "";
  clean.hostname = clean.hostname.toLowerCase();

  // Strip tracking query parameters
  for (const key of Array.from(clean.searchParams.keys())) {
    if (TRACKING_PARAMS.has(key.toLowerCase()) || key.toLowerCase().startsWith("utm_")) {
      clean.searchParams.delete(key);
    }
  }

  // Amazon canonical DP normalization: /dp/ASIN
  if (clean.hostname.includes("amazon.")) {
    const dpMatch = clean.pathname.match(/\/dp\/([A-Z0-9]{10})/i);
    if (dpMatch) {
      clean.pathname = `/dp/${dpMatch[1].toUpperCase()}`;
      clean.search = "";
    }
  }

  clean.searchParams.sort();
  if (clean.pathname.length > 1 && clean.pathname.endsWith("/")) {
    clean.pathname = clean.pathname.slice(0, -1);
  }

  return clean.toString();
}

export function validateProductUrl(rawInput: string): UrlValidationResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { valid: false, error: "Please enter a product URL." };
  }
  if (trimmed.length > 2048) {
    return { valid: false, error: "URL is too long (max 2048 characters)." };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, error: "Please enter a valid URL starting with https:// or http://." };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return { valid: false, error: "Only HTTP and HTTPS product URLs are supported." };
  }

  if (parsed.username || parsed.password) {
    return { valid: false, error: "URLs with embedded credentials are not allowed." };
  }

  if (isBlockedHost(parsed.hostname)) {
    return { valid: false, error: "Private, local, or internal network URLs are not allowed." };
  }

  const domain = parsed.hostname.toLowerCase().replace(/^www\./, "");
  const normalizedUrl = normalizeProductUrl(parsed);

  return {
    valid: true,
    url: parsed.toString(),
    normalizedUrl,
    domain,
  };
}

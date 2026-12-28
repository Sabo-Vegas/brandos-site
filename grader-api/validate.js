"use strict";

const dns = require("node:dns").promises;

const EMAIL_ERROR = "Please enter a real email address so we can send your report.";
const PHONE_ERROR = "Please enter a valid phone number.";
const MX_TIMEOUT_MS = 2500;

const EMAIL_PATTERN = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

const BLOCKED_EMAIL_DOMAINS = new Set([
  "example.com",
  "example.org",
  "example.net",
  "test.com",
  "test.org",
  "asdf.com",
  "fake.com",
  "mailinator.com",
  "guerrillamail.com",
  "guerrillamail.net",
  "guerrillamail.org",
  "sharklasers.com",
  "grr.la",
  "tempmail.com",
  "temp-mail.org",
  "temp-mail.io",
  "10minutemail.com",
  "10minutemail.net",
  "yopmail.com",
  "yopmail.fr",
  "trashmail.com",
  "trashmail.net",
  "throwawaymail.com",
  "throwaway.email",
  "getnada.com",
  "maildrop.cc",
  "discard.email",
  "mailnesia.com",
  "moakt.com",
  "fakeinbox.com",
  "emailondeck.com",
  "mintemail.com",
  "mytemp.email",
  "tmpmail.org",
  "tmpmail.net",
  "dispostable.com",
  "mailcatch.com",
  "inboxkitten.com",
  "spamgourmet.com",
  "mailnull.com",
  "spam4.me",
  "trash-mail.com",
  "getairmail.com",
  "mailinator.net",
  "mailinator.org",
  "localhost",
  "invalid",
  "local",
]);

function digitsOnly(value) {
  return String(value || "").replace(/\D/g, "");
}

function isRepeatedDigits(digits) {
  return /^(\d)\1+$/.test(digits);
}

function isSequentialDigits(digits) {
  if (digits.length < 10) return false;
  const sequences = ["0123456789", "1234567890", "9876543210", "0987654321"];
  if (sequences.includes(digits)) return true;
  let ascending = true;
  let descending = true;
  for (let i = 1; i < digits.length; i += 1) {
    const prev = Number(digits[i - 1]);
    const current = Number(digits[i]);
    if (current !== (prev + 1) % 10) ascending = false;
    if (current !== (prev + 9) % 10) descending = false;
  }
  return ascending || descending;
}

function nationalUsDigits(digits) {
  if (digits.length === 11 && digits.startsWith("1")) return digits.slice(1);
  if (digits.length === 10) return digits;
  return "";
}

function isFictional555(digits) {
  const national = nationalUsDigits(digits);
  if (!national) {
    if (digits.length >= 10) {
      const tail = digits.slice(-10);
      return tail.slice(3, 6) === "555" && tail.slice(6, 8) === "01";
    }
    return false;
  }
  return national.slice(3, 6) === "555" && national.slice(6, 8) === "01";
}

function isValidUsPhone(digits) {
  const national = nationalUsDigits(digits);
  if (!national) return false;
  const area = national[0];
  const exchange = national[3];
  return area >= "2" && area <= "9" && exchange >= "2" && exchange <= "9";
}

function parseEmail(value) {
  const email = String(value || "").trim().toLowerCase();
  if (!email || email.length > 120 || !EMAIL_PATTERN.test(email)) {
    return { ok: false, error: EMAIL_ERROR };
  }
  const at = email.lastIndexOf("@");
  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  if (!local || local.startsWith(".") || local.endsWith(".") || local.includes("..")) {
    return { ok: false, error: EMAIL_ERROR };
  }
  if (!domain || domain.includes("..") || domain.startsWith("-") || !domain.includes(".")) {
    return { ok: false, error: EMAIL_ERROR };
  }
  return { ok: true, email, domain };
}

function isBlockedEmailDomain(domain) {
  const host = String(domain || "").trim().toLowerCase().replace(/\.$/, "");
  if (!host) return true;
  if (BLOCKED_EMAIL_DOMAINS.has(host)) return true;
  for (const blocked of BLOCKED_EMAIL_DOMAINS) {
    if (host.endsWith(`.${blocked}`)) return true;
  }
  return false;
}

function validateEmailFormat(value) {
  const parsed = parseEmail(value);
  if (!parsed.ok) return parsed;
  if (isBlockedEmailDomain(parsed.domain)) {
    return { ok: false, error: EMAIL_ERROR };
  }
  return parsed;
}

function validatePhone(value) {
  const raw = String(value || "").trim();
  if (!raw || raw.length > 24) {
    return { ok: false, error: PHONE_ERROR };
  }
  if (!/^[+()\d\s.-]+$/.test(raw)) {
    return { ok: false, error: PHONE_ERROR };
  }
  const digits = digitsOnly(raw);
  if (digits.length < 10 || digits.length > 15) {
    return { ok: false, error: PHONE_ERROR };
  }
  if (isRepeatedDigits(digits) || isSequentialDigits(digits) || isFictional555(digits)) {
    return { ok: false, error: PHONE_ERROR };
  }
  const looksInternational = raw.startsWith("+") || digits.length > 11;
  if (!looksInternational && !isValidUsPhone(digits)) {
    return { ok: false, error: PHONE_ERROR };
  }
  if (looksInternational && digits.length === 11 && digits.startsWith("1") && !isValidUsPhone(digits)) {
    return { ok: false, error: PHONE_ERROR };
  }
  return { ok: true, phone: raw, digits };
}

function validateName(value) {
  const name = String(value || "").trim().replace(/\s+/g, " ");
  if (name.length < 2 || name.length > 80) {
    return { ok: false, error: "Please enter your name." };
  }
  return { ok: true, name };
}

async function domainHasMx(domain, timeoutMs = MX_TIMEOUT_MS) {
  let timer;
  try {
    const records = await Promise.race([
      dns.resolveMx(domain),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("MX lookup timed out")), timeoutMs);
      }),
    ]);
    return (
      Array.isArray(records) &&
      records.some((record) => record && String(record.exchange || "").trim() && record.exchange !== ".")
    );
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

async function validateEmailForDelivery(value) {
  const parsed = validateEmailFormat(value);
  if (!parsed.ok) return parsed;
  const hasMx = await domainHasMx(parsed.domain);
  if (!hasMx) {
    return { ok: false, error: EMAIL_ERROR };
  }
  return parsed;
}

async function validateLeadContact({ name, phone, email }) {
  const nameResult = validateName(name);
  if (!nameResult.ok) return nameResult;
  const phoneResult = validatePhone(phone);
  if (!phoneResult.ok) return phoneResult;
  const emailResult = await validateEmailForDelivery(email);
  if (!emailResult.ok) return emailResult;
  return {
    ok: true,
    name: nameResult.name,
    phone: phoneResult.phone,
    email: emailResult.email,
  };
}

module.exports = {
  EMAIL_ERROR,
  PHONE_ERROR,
  BLOCKED_EMAIL_DOMAINS,
  digitsOnly,
  parseEmail,
  isBlockedEmailDomain,
  validateEmailFormat,
  validatePhone,
  validateName,
  domainHasMx,
  validateEmailForDelivery,
  validateLeadContact,
};

"use strict";

const dns = require("node:dns");

const originalResolveMx = dns.promises.resolveMx.bind(dns.promises);
const ALLOWED = new Set(["gmail.com", "google.com", "company.co", "brandos-test.com"]);

dns.promises.resolveMx = async (hostname) => {
  const host = String(hostname || "").toLowerCase();
  if (ALLOWED.has(host)) {
    return [{ exchange: `mx.${host}`, priority: 10 }];
  }
  if (host.endsWith(".invalid") || host.includes("no-mx")) {
    const error = new Error("queryMx ENODATA");
    error.code = "ENODATA";
    throw error;
  }
  try {
    return await originalResolveMx(hostname);
  } catch (error) {
    if (error && (error.code === "ENODATA" || error.code === "ENOTFOUND")) {
      throw error;
    }
    throw error;
  }
};

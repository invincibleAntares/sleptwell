/**
 * Environment validation & Razorpay mode detection.
 * Never logs secret values.
 */

let loggedMode = false;

export function getRazorpayConfig() {
  const keyId = process.env.RAZORPAY_KEY_ID || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET || "";
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || "";

  const hasValidKeys =
    keyId.startsWith("rzp_") &&
    !keyId.includes("XXXX") &&
    !keyId.includes("REPLACE") &&
    keySecret.length > 0 &&
    !keySecret.includes("XXXX") &&
    !keySecret.includes("REPLACE");

  if (!loggedMode) {
    loggedMode = true;
    if (keyId.startsWith("rzp_live_")) {
      console.info("[SleptWell] Razorpay running in LIVE mode");
    } else {
      console.info("[SleptWell] Razorpay running in TEST mode");
    }
  }

  return {
    keyId,
    keySecret,
    webhookSecret,
    hasValidKeys,
    isLive: keyId.startsWith("rzp_live_"),
  };
}

export function getAppOptions() {
  const codEnabled = (process.env.COD_ENABLED ?? "false").toLowerCase() === "true";
  const codFeeInr = Math.max(0, Number(process.env.COD_FEE ?? 0) || 0);
  const isProd = process.env.NODE_ENV === "production";
  return { codEnabled, codFeeInr, isProd };
}

export function validateRequiredEnv(requiredKeys: string[]): string[] {
  return requiredKeys.filter((k) => !process.env[k] || process.env[k]?.includes("REPLACE"));
}


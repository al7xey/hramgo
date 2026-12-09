export const supportConfig = {
  MIN_SUPPORT_AMOUNT_RUB: 100,
  MAX_SUPPORT_AMOUNT_RUB: 100000,
  RETURN_REQUEST_REVIEW_DAYS: 10,
  RETURN_PAYMENT_DAYS: 10
} as const;

/** Optional provider-hosted form. A missing value keeps the existing VPS flow. */
export function hostedSupportUrl(
  value = process.env.NEXT_PUBLIC_HRAMGO_SUPPORT_URL ??
    "https://yookassa.ru/my/i/axlei1ijS7Dm/l"
): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    const isProvider = ["yookassa.ru", "yoomoney.ru"].some(
      (host) => url.hostname === host || url.hostname.endsWith("." + host)
    );
    if (
      url.protocol === "https:" &&
      isProvider &&
      !url.port &&
      !url.username &&
      !url.password &&
      url.pathname !== "/"
    )
      return url.href;
  } catch {
    // Invalid configuration must never silently become an external link.
  }
  throw new Error(
    "NEXT_PUBLIC_HRAMGO_SUPPORT_URL must be an HTTPS YooKassa payment link."
  );
}

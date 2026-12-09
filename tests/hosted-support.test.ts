import test from "node:test";
import assert from "node:assert/strict";
import { hostedSupportUrl } from "../src/lib/support/config";

test("retains the current payment flow without a configured hosted URL", () => {
  assert.equal(hostedSupportUrl(""), null);
});

test("accepts HTTPS YooKassa checkout URLs", () => {
  assert.equal(
    hostedSupportUrl("https://yookassa.ru/payments/example"),
    "https://yookassa.ru/payments/example"
  );
});

test("rejects lookalike domains, credential URLs and insecure links", () => {
  for (const url of [
    "https://yookassa.ru.example.net/pay",
    "https://other.example@yookassa.ru/pay",
    "http://yookassa.ru/pay",
    "https://yookassa.ru:444/pay",
    "https://yookassa.ru/"
  ]) {
    assert.throws(() => hostedSupportUrl(url), /HTTPS YooKassa/);
  }
});

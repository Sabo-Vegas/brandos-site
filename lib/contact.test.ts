import assert from "node:assert/strict";
import test from "node:test";
import { EMAIL_ERROR, PHONE_ERROR, validateEmailFormat, validatePhone } from "./contact.ts";

test("frontend rejects fake emails and disposable domains", () => {
  for (const email of [
    "not-an-email",
    "user@example.com",
    "user@test.com",
    "user@asdf.com",
    "user@fake.com",
    "user@mailinator.com",
    "user@guerrillamail.com",
    "user@tempmail.com",
    "user@10minutemail.com",
    "user@yopmail.com",
    "user@trashmail.com",
    "user@sharklasers.com",
    "user@throwawaymail.com",
  ]) {
    const result = validateEmailFormat(email);
    assert.equal(result.ok, false, email);
    if (!result.ok) assert.equal(result.error, EMAIL_ERROR);
  }

  assert.equal(validateEmailFormat("alex@gmail.com").ok, true);
  assert.equal(validateEmailFormat("Alex.Lead+scan@company.co").ok, true);
});

test("frontend rejects fake phone numbers and accepts real ones", () => {
  for (const phone of [
    "111-111-1111",
    "000-000-0000",
    "123-456-7890",
    "012-345-6789",
    "(702) 555-0123",
    "12345",
  ]) {
    const result = validatePhone(phone);
    assert.equal(result.ok, false, phone);
    if (!result.ok) assert.equal(result.error, PHONE_ERROR);
  }

  assert.equal(validatePhone("(702) 908-3454").ok, true);
  assert.equal(validatePhone("+1 702 908 3454").ok, true);
  assert.equal(validatePhone("+44 20 7946 0958").ok, true);
});

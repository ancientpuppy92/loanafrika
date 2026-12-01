import { expect, test } from "bun:test";
import { APPLICATION_RECEIPT_SECONDS, LOAN_APPLICATION_FEE } from "../src/lib/loans";

test("loan applications have no application fee", () => {
  expect(LOAN_APPLICATION_FEE).toBe(0);
});

test("application receipt countdown lasts 15 seconds", () => {
  expect(APPLICATION_RECEIPT_SECONDS).toBe(15);
});
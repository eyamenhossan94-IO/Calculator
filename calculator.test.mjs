import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { evaluateExpression, appendInput } = require("./calculator-engine.js");

test("evaluates arithmetic precedence and parentheses", () => {
  assert.equal(evaluateExpression("2 + 3 * 4"), 14);
  assert.equal(evaluateExpression("(2 + 3) * 4"), 20);
  assert.equal(evaluateExpression("-5 + 12 / 3"), -1);
  assert.equal(evaluateExpression("50% + 1.5"), 2);
  assert.equal(evaluateExpression("0.1 + 0.2"), 0.3);
});

test("rejects malformed expressions and division by zero", () => {
  assert.throws(() => evaluateExpression(""), /Empty expression/);
  assert.throws(() => evaluateExpression("10 / 0"), /Division by zero/);
  assert.throws(() => evaluateExpression("(4 + 2"), /Missing closing parenthesis/);
  assert.throws(() => evaluateExpression("4..2 + 1"), /Invalid number format/);
});

test("appendInput guards operators and decimal points", () => {
  assert.equal(appendInput("", "*"), "");
  assert.equal(appendInput("", "-"), "-");
  assert.equal(appendInput("12+", "*"), "12*");
  assert.equal(appendInput("3.1", "."), "3.1");
  assert.equal(appendInput("10+", "."), "10+0.");
});

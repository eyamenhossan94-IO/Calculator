(function (globalScope) {
  "use strict";

  function tokenize(expression) {
    const tokens = [];
    let i = 0;

    while (i < expression.length) {
      const ch = expression[i];
      if (ch === " " || ch === "\t" || ch === "\n") {
        i += 1;
        continue;
      }

      if ((ch >= "0" && ch <= "9") || ch === ".") {
        let numStr = "";
        let dotCount = 0;
        while (i < expression.length && ((expression[i] >= "0" && expression[i] <= "9") || expression[i] === ".")) {
          if (expression[i] === ".") {
            dotCount += 1;
            if (dotCount > 1) {
              throw new Error("Invalid number format");
            }
          }
          numStr += expression[i];
          i += 1;
        }
        if (numStr === ".") {
          throw new Error("Invalid number format");
        }
        tokens.push({ type: "number", value: Number(numStr) });
        continue;
      }

      if (ch === "+" || ch === "-" || ch === "*" || ch === "/" || ch === "%") {
        tokens.push({ type: "operator", value: ch });
        i += 1;
        continue;
      }

      if (ch === "(" || ch === ")") {
        tokens.push({ type: "paren", value: ch });
        i += 1;
        continue;
      }

      throw new Error("Unexpected character");
    }

    return tokens;
  }

  function evaluateExpression(expression) {
    if (typeof expression !== "string" || !expression.trim()) {
      throw new Error("Empty expression");
    }

    const tokens = tokenize(expression);
    let pos = 0;

    function peek() {
      return tokens[pos];
    }

    function consume() {
      const token = tokens[pos];
      pos += 1;
      return token;
    }

    function parseExpression() {
      let left = parseTerm();
      while (peek() && peek().type === "operator" && (peek().value === "+" || peek().value === "-")) {
        const op = consume().value;
        const right = parseTerm();
        left = op === "+" ? left + right : left - right;
      }
      return left;
    }

    function parseTerm() {
      let left = parsePostfix();
      while (peek() && peek().type === "operator" && (peek().value === "*" || peek().value === "/")) {
        const op = consume().value;
        const right = parsePostfix();
        if (op === "/") {
          if (right === 0) {
            throw new Error("Division by zero");
          }
          left = left / right;
        } else {
          left = left * right;
        }
      }
      return left;
    }

    function parsePostfix() {
      let value = parseUnary();
      while (peek() && peek().type === "operator" && peek().value === "%") {
        consume();
        value = value / 100;
      }
      return value;
    }

    function parseUnary() {
      if (peek() && peek().type === "operator" && (peek().value === "+" || peek().value === "-")) {
        const op = consume().value;
        const operand = parseUnary();
        return op === "-" ? -operand : operand;
      }
      return parsePrimary();
    }

    function parsePrimary() {
      const token = peek();
      if (!token) {
        throw new Error("Unexpected end of expression");
      }
      if (token.type === "number") {
        consume();
        return token.value;
      }
      if (token.type === "paren" && token.value === "(") {
        consume();
        const inner = parseExpression();
        const closing = peek();
        if (!closing || closing.type !== "paren" || closing.value !== ")") {
          throw new Error("Missing closing parenthesis");
        }
        consume();
        return inner;
      }
      throw new Error("Unexpected token");
    }

    const result = parseExpression();
    if (pos < tokens.length) {
      throw new Error("Unexpected trailing token");
    }
    if (!Number.isFinite(result)) {
      throw new Error("Non-finite result");
    }

    return Math.round((result + Number.EPSILON) * 1e12) / 1e12;
  }

  function appendInput(currentExpression, token) {
    const operators = new Set(["+", "-", "*", "/"]);
    const lastChar = currentExpression.slice(-1);

    if (token === ".") {
      const segments = currentExpression.split(/[+\-*/()%]/);
      const currentNumber = segments[segments.length - 1] || "";
      if (currentNumber.includes(".")) {
        return currentExpression;
      }
      if (!currentNumber) {
        return currentExpression + "0.";
      }
      return currentExpression + ".";
    }

    if (operators.has(token)) {
      if (!currentExpression) {
        return token === "-" ? "-" : "";
      }
      if (operators.has(lastChar)) {
        return currentExpression.slice(0, -1) + token;
      }
      return currentExpression + token;
    }

    return currentExpression + token;
  }

  const api = { evaluateExpression, appendInput, tokenize };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    globalScope.CalculatorEngine = api;
  }
})(typeof window !== "undefined" ? window : globalThis);

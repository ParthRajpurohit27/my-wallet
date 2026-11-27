"use strict";
function isOperator(c) {
    return c === "+" || c === "−" || c === "×" || c === "÷";
}
function pressKey(expr, key) {
    if (key === "C")
        return "";
    if (key === "⌫")
        return expr.slice(0, -1);
    if (key === "=") {
        const result = evaluate(expr);
        return result === null || result <= 0 ? expr : String(result / 100);
    }
    if (expr.length >= 40)
        return expr;
    if (isOperator(key)) {
        if (expr === "")
            return expr;
        const base = isOperator(expr.slice(-1)) || expr.endsWith(".") ? expr.slice(0, -1) : expr;
        return base + key;
    }
    const current = expr.split(/[+−×÷]/).pop() ?? "";
    if (key === ".") {
        if (current.includes("."))
            return expr;
        return expr + (current === "" ? "0." : ".");
    }
    const dot = current.indexOf(".");
    if (dot >= 0 && current.length - dot - 1 + key.length > 2)
        return expr;
    if (dot < 0 && current.length + key.length > 9)
        return expr;
    if (current === "0")
        return expr.slice(0, -1) + (key === "00" ? "0" : key);
    if (current === "" && key === "00")
        return expr + "0";
    return expr + key;
}
function evaluate(expr) {
    const clean = expr.replace(/[+−×÷.]+$/, "");
    if (clean === "")
        return null;
    const tokens = clean.match(/\d+(?:\.\d+)?|[+−×÷]/g);
    if (!tokens)
        return null;
    let total = 0;
    let sign = 1;
    let term = Number(tokens[0]);
    for (let i = 1; i < tokens.length; i += 2) {
        const op = tokens[i];
        const n = Number(tokens[i + 1]);
        if (op === "×")
            term *= n;
        else if (op === "÷")
            term /= n;
        else {
            total += sign * term;
            sign = op === "+" ? 1 : -1;
            term = n;
        }
    }
    total += sign * term;
    const paise = Math.round(total * 100);
    return Number.isFinite(paise) && Math.abs(paise) <= MAX_PAISE ? paise : null;
}

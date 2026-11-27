"use strict";
const DEFAULT_TAGS = {
    in: ["#salary", "#keeping", "#repaid"],
    out: ["#purchase", "#returned", "#recharge", "#loan"],
};
const KEYS = ["C", "÷", "×", "⌫", "7", "8", "9", "−", "4", "5", "6", "+", "1", "2", "3", "=", "00", "0", "."];
function openEntrySheet(account, startType, existing) {
    let type = existing?.type ?? startType;
    let tag = tagId(existing?.tag ?? "");
    let expr = existing ? String(existing.paise / 100) : "";
    const exprLine = el("div", "calc-expr");
    const amountLine = el("output", "calc-amount");
    const hint = el("div", "calc-hint");
    const display = el("div", "calc-display", exprLine, amountLine, hint);
    const typeRow = el("div", "segment");
    const tagRow = el("div", "chips");
    const save = button("btn primary wide", "", submit);
    function refresh() {
        const value = evaluate(expr);
        exprLine.textContent = expr || " ";
        amountLine.textContent = money(value ?? 0);
        display.dataset["type"] = type;
        const others = account.entries.filter((e) => e.id !== existing?.id);
        const change = value !== null && value > 0 ? (type === "in" ? value : -value) : 0;
        const after = balanceOf(others) + change;
        hint.textContent = t("afterBalance", { amount: money(after) });
        hint.classList.toggle("warn", after < 0);
        save.disabled = value === null || value <= 0;
        save.textContent = t(existing ? "saveChanges" : type === "in" ? "addMoney" : "deductMoney");
    }
    function drawTypes() {
        const option = (value, label) => {
            const node = button(`seg ${value}`, label, () => {
                type = value;
                drawTypes();
                drawTags();
                refresh();
            });
            node.setAttribute("aria-pressed", String(type === value));
            return node;
        };
        typeRow.replaceChildren(option("in", t("addReceived")), option("out", t("addPaid")));
    }
    function drawTags() {
        const used = account.entries.filter((e) => e.type === type && e.tag).map((e) => tagId(e.tag));
        const names = new Set([...(tag ? [tag] : []), ...DEFAULT_TAGS[type], ...used.reverse()]);
        const chips = [...names].slice(0, 10).map((name) => {
            const chip = button("chip", tagText(name), () => {
                tag = tag === name ? "" : name;
                drawTags();
            });
            chip.setAttribute("aria-pressed", String(tag === name));
            return chip;
        });
        tagRow.replaceChildren(button("chip add", t("newTag"), showTagInput), ...chips);
    }
    function showTagInput() {
        const input = el("input", "text");
        input.maxLength = 24;
        input.placeholder = t("tagName");
        input.enterKeyHint = "done";
        const done = () => {
            const value = input.value.trim();
            if (value)
                tag = value;
            drawTags();
        };
        input.addEventListener("keydown", (event) => {
            if (event.key !== "Enter")
                return;
            event.preventDefault();
            done();
        });
        tagRow.replaceChildren(input, button("chip add", t("ok"), done));
        input.focus();
    }
    function tap(key) {
        expr = pressKey(expr, key);
        refresh();
    }
    function submit() {
        const paise = evaluate(expr);
        if (paise === null || paise <= 0)
            return;
        const typed = tagRow.querySelector("input")?.value.trim();
        const finalTag = typed || tag;
        if (existing)
            Object.assign(existing, { type, paise, tag: finalTag });
        else
            account.entries.push({ id: newId(), type, paise, tag: finalTag });
        commit();
        closeModal();
        render();
        toast(t("saved"));
    }
    const pad = el("div", "keypad");
    for (const key of KEYS) {
        const kind = key === "=" ? "key equals" : /^[\d.]+$/.test(key) ? "key" : "key op";
        pad.append(button(kind, key, () => tap(key)));
    }
    const parts = [typeRow, display, tagRow, pad, save];
    if (existing) {
        parts.push(button("btn danger wide", t("deleteEntry"), () => {
            ask(t("deleteEntryTitle"), `${entryLabel(existing)} · ${money(existing.paise)}`, t("delete"), () => {
                account.entries = account.entries.filter((e) => e.id !== existing.id);
                commit();
                render();
            });
        }));
    }
    drawTypes();
    drawTags();
    refresh();
    display.tabIndex = -1;
    openModal(account.name, ...parts);
    display.focus();
    modal.onkeydown = (event) => {
        if (!pad.isConnected || event.target instanceof HTMLInputElement)
            return;
        const map = { "-": "−", "*": "×", "/": "÷", Backspace: "⌫", Delete: "C" };
        const key = map[event.key] ?? event.key;
        if (KEYS.includes(key)) {
            event.preventDefault();
            tap(key);
        }
        else if (event.key === "Enter" &&
            (!(event.target instanceof HTMLButtonElement) || pad.contains(event.target))) {
            event.preventDefault();
            submit();
        }
    };
}

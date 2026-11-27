function balanceNote(paise: number, use: Lang = lang): string {
  if (paise < 0) return t("overspent", {}, use);
  return t(paise === 0 ? "settled" : "available", {}, use);
}

function printTable(heads: string[], rows: string[][]): HTMLTableElement {
  const headRow = el("tr", "", ...heads.map((h) => el("th", "", h)));
  const bodyRows = rows.map((cells) => el("tr", "", ...cells.map((c) => el("td", "", c))));
  return el("table", "inv-table", el("thead", "", headRow), el("tbody", "", ...bodyRows));
}

function statBox(label: string, value: number, kind: string): HTMLDivElement {
  return el("div", `inv-stat ${kind}`, el("span", "", label), el("strong", "", money(value)));
}

function svgNode(tag: string, attrs: Record<string, string>, text = ""): SVGElement {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  node.textContent = text;
  return node;
}

function verifiedSeal(use: Lang): SVGElement {
  const green = "#12805c";
  const ring = (r: string, width: string, dash = "none"): SVGElement =>
    svgNode("circle", {
      cx: "60",
      cy: "60",
      r,
      fill: "none",
      stroke: green,
      "stroke-width": width,
      "stroke-dasharray": dash,
    });
  const label = (y: string, size: string, value: string, fill: string): SVGElement =>
    svgNode(
      "text",
      { x: "60", y, "font-size": size, "font-weight": "800", "text-anchor": "middle", fill },
      value,
    );
  const seal = svgNode("svg", {
    viewBox: "0 0 120 120",
    class: "inv-seal",
    role: "img",
    "aria-label": t("verified", {}, use),
  });
  seal.append(
    ring("56", "3"),
    ring("50", "4", "1.5 4.35"),
    ring("43", "1.5"),
    svgNode("path", {
      d: "M48 34 l8 8 l17 -17",
      fill: "none",
      stroke: green,
      "stroke-width": "5",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    }),
    svgNode("rect", { x: "7", y: "49", width: "106", height: "25", rx: "5", fill: green }),
    label("67", use === "hi" ? "17" : "16", t("verified", {}, use), "#fff"),
    label("90", "11", t("owner", {}, use).toUpperCase(), green),
  );
  return seal;
}

function signatureFooter(use: Lang, source: string): { node: HTMLElement; image: HTMLImageElement | null } {
  const owner = t("owner", {}, use);
  const box = el("div", "inv-sign");
  let image: HTMLImageElement | null = null;
  if (source) {
    image = el("img", "inv-sign-img");
    image.src = source;
    image.alt = t("signatureOf", { name: owner }, use);
    box.append(image);
  }
  box.append(el("div", "inv-sign-line", owner), el("small", "", t("signature", {}, use)));
  return { node: el("footer", "inv-foot", verifiedSeal(use), box), image };
}

async function printSheet(use: Lang, title: string, balance: number, body: Node[]): Promise<void> {
  const footer = vip ? signatureFooter(use, vip.sign) : null;
  const page = el(
    "div",
    "inv",
    el(
      "header",
      "inv-head",
      el("div", "", el("div", "inv-brand", t("statement", {}, use)), el("h1", "", title)),
      el("div", "inv-total", el("span", "", balanceNote(balance, use)), el("strong", "", money(balance))),
    ),
    ...body,
    ...(footer ? [footer.node] : []),
  );
  page.lang = use;

  const frame = el(
    "table",
    "inv-frame",
    el("thead", "", el("tr", "", el("td"))),
    el("tbody", "", el("tr", "", el("td", "", page))),
    el("tfoot", "", el("tr", "", el("td"))),
  );
  byId("invoice", HTMLDivElement).replaceChildren(frame);
  try {
    await footer?.image?.decode();
  } catch {
    toast(t("signFailed"));
  }
  window.print();
}

function printAccount(account: Account, limit: number, use: Lang): void {
  const entries = account.entries;
  const start = Math.max(0, entries.length - limit);
  let running = balanceOf(entries.slice(0, start));
  const rows: string[][] = [];
  if (start > 0) rows.push(["", t("previousBalance", {}, use), "", "", money(running)]);
  entries.slice(start).forEach((e, i) => {
    running += e.type === "in" ? e.paise : -e.paise;
    rows.push([
      String(start + i + 1),
      entryLabel(e, use),
      e.type === "in" ? money(e.paise) : "—",
      e.type === "out" ? money(e.paise) : "—",
      money(running),
    ]);
  });
  const balance = balanceOf(entries);
  void printSheet(use, account.name, balance, [
    el(
      "div",
      "inv-stats",
      statBox(t("totalReceived", {}, use), totalOf(entries, "in"), "in"),
      statBox(t("totalPaid", {}, use), totalOf(entries, "out"), "out"),
      statBox(t("balance", {}, use), balance, "bal"),
    ),
    el("h2", "inv-title", t("transactions", {}, use)),
    printTable(
      ["#", t("description", {}, use), t("received", {}, use), t("paid", {}, use), t("balance", {}, use)],
      rows,
    ),
  ]);
}

function printSummary(use: Lang): void {
  const all = data.accounts.flatMap((a) => a.entries);
  const rows = data.accounts.map((a, i) => [
    String(i + 1),
    a.name,
    money(totalOf(a.entries, "in")),
    money(totalOf(a.entries, "out")),
    money(balanceOf(a.entries)),
  ]);
  void printSheet(use, t("allAccounts", {}, use), balanceOf(all), [
    el(
      "div",
      "inv-stats",
      statBox(t("totalReceived", {}, use), totalOf(all, "in"), "in"),
      statBox(t("totalPaid", {}, use), totalOf(all, "out"), "out"),
      statBox(t("balance", {}, use), balanceOf(all), "bal"),
    ),
    el("h2", "inv-title", t("accounts", {}, use)),
    printTable(
      ["#", t("account", {}, use), t("received", {}, use), t("paid", {}, use), t("balance", {}, use)],
      rows,
    ),
  ]);
}

function printDialog(account?: Account, use: Lang = lang): void {
  modal.onkeydown = null;
  const choose = (key: TextKey, run: () => void): HTMLButtonElement =>
    button("btn ghost wide", t(key), () => {
      closeModal();
      run();
    });
  const options = account
    ? [
        choose("last10", () => printAccount(account, 10, use)),
        choose("last25", () => printAccount(account, 25, use)),
        choose("fullHistory", () => printAccount(account, Number.MAX_SAFE_INTEGER, use)),
      ]
    : [choose("printNow", () => printSummary(use))];
  openModal(
    t("printTitle"),
    el("p", "muted", t("printLanguage")),
    langSwitch(use, (next) => printDialog(account, next)),
    ...options,
    el("p", "muted", t("pdfHint")),
  );
}

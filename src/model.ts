type EntryType = "in" | "out";

interface Entry {
  id: string;
  type: EntryType;
  paise: number;
  tag: string;
}

interface Account {
  id: string;
  name: string;
  entries: Entry[];
}

interface AppData {
  app: "hisaab-khata";
  version: 1;
  accounts: Account[];
}

const MAX_PAISE = 99_999_999_999;

function emptyData(): AppData {
  return { app: "hisaab-khata", version: 1, accounts: [] };
}

function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}

function balanceOf(entries: readonly Entry[]): number {
  return entries.reduce((sum, e) => sum + (e.type === "in" ? e.paise : -e.paise), 0);
}

function totalOf(entries: readonly Entry[], type: EntryType): number {
  return entries.reduce((sum, e) => sum + (e.type === type ? e.paise : 0), 0);
}

function money(paise: number): string {
  const abs = Math.abs(paise);
  const text = (abs / 100).toLocaleString("en-IN", {
    minimumFractionDigits: abs % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return (paise < 0 ? "−₹" : "₹") + text;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function readEntry(v: unknown): Entry | null {
  if (!isRecord(v)) return null;
  const { id, type, paise, tag } = v;
  if (typeof id !== "string" || id === "") return null;
  if (type !== "in" && type !== "out") return null;
  if (typeof paise !== "number" || !Number.isInteger(paise)) return null;
  if (paise <= 0 || paise > MAX_PAISE) return null;
  if (typeof tag !== "string") return null;
  return { id, type, paise, tag: tag.slice(0, 40) };
}

function readAccount(v: unknown): Account | null {
  if (!isRecord(v)) return null;
  const { id, name, entries } = v;
  if (typeof id !== "string" || id === "") return null;
  if (typeof name !== "string" || name.trim() === "") return null;
  if (!Array.isArray(entries)) return null;
  const list: Entry[] = [];
  for (const raw of entries as unknown[]) {
    const entry = readEntry(raw);
    if (!entry) return null;
    list.push(entry);
  }
  return { id, name: name.slice(0, 30), entries: list };
}

function parseData(text: string): AppData | null {
  let v: unknown;
  try {
    v = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isRecord(v) || v["app"] !== "hisaab-khata" || v["version"] !== 1) return null;
  const accounts = v["accounts"];
  if (!Array.isArray(accounts)) return null;
  const result = emptyData();
  for (const raw of accounts as unknown[]) {
    const account = readAccount(raw);
    if (!account) return null;
    result.accounts.push(account);
  }
  return result;
}

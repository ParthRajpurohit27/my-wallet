const DATA_KEY = "hisaab.data";
const PENDING_KEY = "hisaab.pending";
const BROKEN_KEY = "hisaab.broken";
const VIP_KEY = "hisaab.vip";

interface VipSession {
  uid: string;
  rev: number;
  dirty: boolean;
  sign: string;
}

let data: AppData = emptyData();
let vip: VipSession | null = null;
let pendingChanges = 0;
let changeCount = 0;
let storageOk = true;

function readVipCache(): { session: VipSession; data: AppData } | null {
  const raw = localStorage.getItem(VIP_KEY);
  if (raw === null) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!isRecord(value)) return null;
    const { uid, rev, dirty, sign, payload } = value;
    if (typeof uid !== "string" || typeof rev !== "number" || typeof payload !== "string") return null;
    const parsed = parseData(payload);
    if (!parsed) return null;
    const session = { uid, rev, dirty: dirty === true, sign: typeof sign === "string" ? sign : "" };
    return { session, data: parsed };
  } catch {
    return null;
  }
}

function loadData(): void {
  data = emptyData();
  vip = null;
  try {
    const cache = readVipCache();
    if (cache) {
      vip = cache.session;
      data = cache.data;
      return;
    }
    const raw = localStorage.getItem(DATA_KEY);
    if (raw !== null) {
      const parsed = parseData(raw);
      if (parsed) data = parsed;
      else localStorage.setItem(BROKEN_KEY, raw);
    }
    pendingChanges = Number(localStorage.getItem(PENDING_KEY)) || 0;
  } catch {
    storageOk = false;
  }
}

function persist(): void {
  try {
    if (vip) {
      localStorage.setItem(VIP_KEY, JSON.stringify({ ...vip, payload: JSON.stringify(data) }));
    } else {
      localStorage.setItem(DATA_KEY, JSON.stringify(data));
      localStorage.setItem(PENDING_KEY, String(pendingChanges));
    }
    storageOk = true;
  } catch {
    storageOk = false;
  }
}

function commit(): void {
  changeCount += 1;
  if (vip) vip.dirty = true;
  else pendingChanges += 1;
  persist();
  if (vip) void pushCloud();
}

function removeStored(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    storageOk = false;
  }
}

function clearDeviceData(): void {
  removeStored(DATA_KEY);
  removeStored(PENDING_KEY);
  pendingChanges = 0;
}

function downloadBackup(): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const now = new Date();
  const pad = (n: number): string => String(n).padStart(2, "0");
  const stamp =
    `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}` +
    `_${pad(now.getHours())}-${pad(now.getMinutes())}`;
  link.href = url;
  link.download = `hisaab-backup-${stamp}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  if (!vip) {
    pendingChanges = 0;
    persist();
  }
}

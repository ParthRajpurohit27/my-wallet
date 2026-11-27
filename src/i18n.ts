type Lang = "en" | "hi";

const EN = {
  appName: "My Ledger",
  tagline: "Every account separate. Every rupee clear.",
  newAccountFirst: "＋ Create new account",
  openFile: "⬆ Open backup file",
  totalBalance: "Total balance of all accounts",
  printSummary: "🖨 Print summary",
  accounts: "Accounts",
  entryCount: "Entries: {n}",
  newAccount: "＋ New account",
  download: "⬇ Download backup",
  upload: "⬆ Upload file",
  noStorage: "This browser cannot save data. Download a backup before closing.",
  backupDue: "Unsaved backup changes: {n}. Tap to download ⬇",
  close: "Close",
  back: "Back",
  cancel: "Cancel",
  save: "Save",
  delete: "Delete",
  accountName: "Account name",
  nameRequired: "Please enter a name",
  nameTaken: "This name already exists",
  quickSister: "Sister",
  quickMother: "Mother",
  quickWallet: "My Wallet",
  quickSavings: "My Savings",
  createTitle: "New account",
  rename: "✎ Rename",
  renameTitle: "Rename account",
  deleteAccount: "Delete account",
  deleteAccountTitle: "Delete {name}?",
  deleteAccountText: "Its entries ({n}) will also be removed. Balance: {amount}",
  badFile: "This is not a valid backup file",
  readFailed: "Could not read the file",
  openFileTitle: "Open this file?",
  openFileText: "The file has {a} accounts and {n} entries. It will replace your current data.",
  openConfirm: "Yes, open",
  backupFirst: "Back up current data first",
  fileOpened: "File opened ✓",
  downloaded: "Backup file downloaded ✓",
  available: "Available balance",
  overspent: "Overspent (amount receivable)",
  settled: "Account settled",
  received: "Received",
  paid: "Paid",
  printStatement: "🖨 Print statement",
  history: "History",
  tapToEdit: "Tap to edit",
  noEntries: "No entries yet. Use the buttons below.",
  addReceived: "＋ Money received",
  addPaid: "－ Money paid",
  labelReceived: "Money received",
  labelPaid: "Money paid",
  afterBalance: "Balance after this: {amount}",
  saveChanges: "Save changes",
  addMoney: "Add money",
  deductMoney: "Deduct money",
  newTag: "＋ New tag",
  tagName: "Tag name",
  ok: "OK",
  saved: "Saved ✓",
  deleteEntry: "Delete this entry",
  deleteEntryTitle: "Delete entry?",
  tagSalary: "From salary",
  tagKeeping: "For safekeeping",
  tagRepaid: "Loan repaid",
  tagPurchase: "Purchase",
  tagReturned: "Returned",
  tagRecharge: "Recharge",
  tagLoan: "Loan",
  printTitle: "Print statement",
  printLanguage: "Statement language",
  last10: "Last 10 entries",
  last25: "Last 25 entries",
  fullHistory: "Full history",
  printNow: "Print / Save as PDF",
  pdfHint: "For a PDF, choose “Save as PDF” on the print screen.",
  signFailed: "Signature could not be loaded",
  statement: "ACCOUNT STATEMENT",
  allAccounts: "All Accounts",
  totalReceived: "Total received",
  totalPaid: "Total paid",
  balance: "Balance",
  transactions: "Transaction history",
  description: "Description",
  account: "Account",
  previousBalance: "Previous balance",
  signature: "Signature",
  signatureOf: "Signature of {name}",
  verified: "VERIFIED",
  owner: "Parth",
  madeBy: "Designed and developed by Parth Rajpurohit",
  vipLogin: "★ VIP Login",
  login: "Log in",
  logout: "Log out",
  password: "Password",
  wrongPassword: "Incorrect password",
  tooManyTries: "Too many attempts. Please try again later.",
  networkError: "Check your internet connection",
  loginFailed: "Login failed. Check the setup.",
  notConfigured: "VIP login is not set up yet",
  logoutTitle: "Log out?",
  logoutText: "Your accounts stay safe in the cloud.",
  logoutUnsaved: "Some changes are not saved to the cloud yet and will be lost.",
  cloudConnecting: "Connecting to cloud…",
  cloudSyncing: "Saving…",
  cloudSaved: "Saved to cloud ✓",
  cloudOffline: "Not synced. Check your internet.",
  cloudDenied: "Cloud access denied. Check the database rules.",
  cloudBadData: "Cloud data could not be read",
  moveTitle: "Move accounts to cloud?",
  moveText: "Accounts on this device: {n}. The cloud is empty.",
  moveConfirm: "Yes, move",
  conflictTitle: "Which data should be kept?",
  conflictText: "The cloud was changed from another device while this one had unsaved changes.",
  useCloud: "Keep cloud data",
  useDevice: "Keep this device's data",
  addSign: "Add signature",
  changeSign: "Change signature",
  signTooLarge: "This image is too large",
};

type TextKey = keyof typeof EN;

const HI: Record<TextKey, string> = {
  appName: "मेरा हिसाब",
  tagline: "हर खाता अलग, हर रुपया साफ़।",
  newAccountFirst: "＋ नया खाता बनाएँ",
  openFile: "⬆ बैकअप फ़ाइल खोलें",
  totalBalance: "सभी खातों की कुल शेष राशि",
  printSummary: "🖨 सारांश प्रिंट करें",
  accounts: "खाते",
  entryCount: "प्रविष्टियाँ: {n}",
  newAccount: "＋ नया खाता",
  download: "⬇ बैकअप डाउनलोड",
  upload: "⬆ फ़ाइल अपलोड",
  noStorage: "इस ब्राउज़र में डेटा सेव नहीं हो रहा। बंद करने से पहले बैकअप डाउनलोड करें।",
  backupDue: "बिना बैकअप के बदलाव: {n}। डाउनलोड करने के लिए दबाएँ ⬇",
  close: "बंद करें",
  back: "वापस",
  cancel: "रद्द करें",
  save: "सेव करें",
  delete: "हटाएँ",
  accountName: "खाते का नाम",
  nameRequired: "कृपया नाम लिखें",
  nameTaken: "यह नाम पहले से मौजूद है",
  quickSister: "दीदी",
  quickMother: "माँ",
  quickWallet: "मेरा वॉलेट",
  quickSavings: "मेरी बचत",
  createTitle: "नया खाता",
  rename: "✎ नाम बदलें",
  renameTitle: "खाते का नाम बदलें",
  deleteAccount: "खाता हटाएँ",
  deleteAccountTitle: "{name} खाता हटाएँ?",
  deleteAccountText: "इसकी प्रविष्टियाँ ({n}) भी हट जाएँगी। शेष राशि: {amount}",
  badFile: "यह सही बैकअप फ़ाइल नहीं है",
  readFailed: "फ़ाइल पढ़ी नहीं जा सकी",
  openFileTitle: "यह फ़ाइल खोलें?",
  openFileText: "फ़ाइल में खाते: {a}, प्रविष्टियाँ: {n}। यह आपके मौजूदा डेटा की जगह ले लेगी।",
  openConfirm: "हाँ, खोलें",
  backupFirst: "पहले मौजूदा डेटा का बैकअप लें",
  fileOpened: "फ़ाइल खुल गई ✓",
  downloaded: "बैकअप फ़ाइल डाउनलोड हो गई ✓",
  available: "शेष राशि",
  overspent: "अधिक खर्च (राशि लेनी है)",
  settled: "हिसाब बराबर",
  received: "प्राप्त",
  paid: "भुगतान",
  printStatement: "🖨 विवरण प्रिंट करें",
  history: "लेन-देन",
  tapToEdit: "बदलने के लिए दबाएँ",
  noEntries: "अभी कोई प्रविष्टि नहीं है। नीचे के बटन दबाएँ।",
  addReceived: "＋ राशि मिली",
  addPaid: "－ राशि दी",
  labelReceived: "राशि प्राप्त",
  labelPaid: "राशि भुगतान",
  afterBalance: "इसके बाद शेष: {amount}",
  saveChanges: "बदलाव सेव करें",
  addMoney: "राशि जोड़ें",
  deductMoney: "राशि घटाएँ",
  newTag: "＋ नया टैग",
  tagName: "टैग का नाम",
  ok: "ठीक है",
  saved: "सेव हो गया ✓",
  deleteEntry: "यह प्रविष्टि हटाएँ",
  deleteEntryTitle: "प्रविष्टि हटाएँ?",
  tagSalary: "वेतन से",
  tagKeeping: "रखने के लिए",
  tagRepaid: "उधार वापसी",
  tagPurchase: "सामान खरीद",
  tagReturned: "वापस दिया",
  tagRecharge: "रिचार्ज",
  tagLoan: "उधार",
  printTitle: "विवरण प्रिंट करें",
  printLanguage: "विवरण की भाषा",
  last10: "अंतिम 10 प्रविष्टियाँ",
  last25: "अंतिम 25 प्रविष्टियाँ",
  fullHistory: "पूरा लेन-देन",
  printNow: "प्रिंट करें / PDF सेव करें",
  pdfHint: "PDF के लिए प्रिंट स्क्रीन पर “Save as PDF” चुनें।",
  signFailed: "हस्ताक्षर लोड नहीं हो सका",
  statement: "खाता विवरण",
  allAccounts: "सभी खाते",
  totalReceived: "कुल प्राप्त",
  totalPaid: "कुल भुगतान",
  balance: "शेष राशि",
  transactions: "लेन-देन का विवरण",
  description: "विवरण",
  account: "खाता",
  previousBalance: "पिछली शेष राशि",
  signature: "हस्ताक्षर",
  signatureOf: "{name} के हस्ताक्षर",
  verified: "सत्यापित",
  owner: "पार्थ",
  madeBy: "निर्माता: पार्थ राजपुरोहित",
  vipLogin: "★ VIP लॉगिन",
  login: "लॉगिन करें",
  logout: "लॉगआउट",
  password: "पासवर्ड",
  wrongPassword: "पासवर्ड गलत है",
  tooManyTries: "बहुत अधिक प्रयास। कुछ देर बाद कोशिश करें।",
  networkError: "इंटरनेट कनेक्शन जाँचें",
  loginFailed: "लॉगिन नहीं हुआ। सेटअप जाँचें।",
  notConfigured: "VIP लॉगिन अभी सेट नहीं है",
  logoutTitle: "लॉगआउट करें?",
  logoutText: "आपके खाते क्लाउड में सुरक्षित रहेंगे।",
  logoutUnsaved: "कुछ बदलाव अभी क्लाउड में सेव नहीं हुए हैं, वे मिट जाएँगे।",
  cloudConnecting: "क्लाउड से जुड़ रहा है…",
  cloudSyncing: "सेव हो रहा है…",
  cloudSaved: "क्लाउड में सेव ✓",
  cloudOffline: "सिंक नहीं हुआ। इंटरनेट जाँचें।",
  cloudDenied: "क्लाउड अनुमति नहीं मिली। डेटाबेस नियम जाँचें।",
  cloudBadData: "क्लाउड डेटा पढ़ा नहीं जा सका",
  moveTitle: "खाते क्लाउड में भेजें?",
  moveText: "इस फ़ोन में खाते: {n}। क्लाउड खाली है।",
  moveConfirm: "हाँ, भेजें",
  conflictTitle: "कौन सा डेटा रखें?",
  conflictText: "इस फ़ोन में बिना सेव बदलाव थे और क्लाउड दूसरे डिवाइस से बदल गया।",
  useCloud: "क्लाउड वाला रखें",
  useDevice: "इस फ़ोन वाला रखें",
  addSign: "हस्ताक्षर जोड़ें",
  changeSign: "हस्ताक्षर बदलें",
  signTooLarge: "यह चित्र बहुत बड़ा है",
};

const LANG_KEY = "hisaab.lang";
let lang: Lang = "en";

function t(key: TextKey, vars: Record<string, string | number> = {}, use: Lang = lang): string {
  const text = (use === "hi" ? HI : EN)[key];
  return text.replace(/\{(\w+)\}/g, (match, name: string) => String(vars[name] ?? match));
}

function setLang(next: Lang): void {
  lang = next;
  document.documentElement.lang = next;
  document.title = t("appName");
  try {
    localStorage.setItem(LANG_KEY, next);
  } catch {
    storageOk = false;
  }
}

function loadLang(): void {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(LANG_KEY);
  } catch {
    saved = null;
  }
  setLang(saved === "hi" ? "hi" : "en");
}

const PRESET_TAGS: Record<string, TextKey> = {
  "#salary": "tagSalary",
  "#keeping": "tagKeeping",
  "#repaid": "tagRepaid",
  "#purchase": "tagPurchase",
  "#returned": "tagReturned",
  "#recharge": "tagRecharge",
  "#loan": "tagLoan",
};

const OLD_TAGS: Record<string, string> = {
  "Salary se": "#salary",
  "Rakhne ko": "#keeping",
  "Udhaar wapas": "#repaid",
  Saman: "#purchase",
  "Wapas diya": "#returned",
  Recharge: "#recharge",
  Udhaar: "#loan",
};

function tagId(tag: string): string {
  return OLD_TAGS[tag] ?? tag;
}

function tagText(tag: string, use: Lang = lang): string {
  const id = tagId(tag);
  const key = PRESET_TAGS[id];
  return key ? t(key, {}, use) : id;
}

function entryLabel(e: Entry, use: Lang = lang): string {
  return e.tag ? tagText(e.tag, use) : t(e.type === "in" ? "labelReceived" : "labelPaid", {}, use);
}

function langSwitch(current: Lang, onPick: (next: Lang) => void): HTMLDivElement {
  const option = (value: Lang, label: string): HTMLButtonElement => {
    const node = button("seg lang", label, () => onPick(value));
    node.setAttribute("aria-pressed", String(current === value));
    return node;
  };
  return el("div", "segment", option("en", "English"), option("hi", "हिन्दी"));
}

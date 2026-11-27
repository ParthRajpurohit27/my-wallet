const view = byId("view", HTMLElement);
const picker = byId("file", HTMLInputElement);

function openedAccount(): Account | undefined {
  const id = location.hash.replace("#/", "");
  return data.accounts.find((a) => a.id === id);
}

function nameDialog(title: string, initial: string, onSave: (name: string) => void): void {
  const input = el("input", "text");
  input.maxLength = 30;
  input.value = initial;
  input.placeholder = t("accountName");
  const submit = (): void => {
    const name = input.value.trim();
    if (!name) return toast(t("nameRequired"));
    const clash = data.accounts.some((a) => a.name.toLowerCase() === name.toLowerCase());
    if (clash && name.toLowerCase() !== initial.toLowerCase()) return toast(t("nameTaken"));
    closeModal();
    onSave(name);
  };
  input.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    submit();
  });
  const presets: TextKey[] = ["quickSister", "quickMother", "quickWallet", "quickSavings"];
  const quick = presets
    .map((key) => t(key))
    .filter((n) => !data.accounts.some((a) => a.name === n))
    .map((n) =>
      button("chip", n, () => {
        input.value = n;
        submit();
      }),
    );
  modal.onkeydown = null;
  openModal(title, el("div", "chips wrap", ...quick), input, button("btn primary wide", t("save"), submit));
}

function createAccount(): void {
  nameDialog(t("createTitle"), "", (name) => {
    const account: Account = { id: newId(), name, entries: [] };
    data.accounts.push(account);
    commit();
    location.hash = `/${account.id}`;
    render();
  });
}

async function importFile(file: File): Promise<void> {
  const incoming = file.size <= 5_000_000 ? parseData(await file.text()) : null;
  if (!incoming) {
    toast(t("badFile"));
    return;
  }
  const apply = (): void => {
    data = incoming;
    if (vip) {
      commit();
    } else {
      pendingChanges = 0;
      persist();
    }
    history.replaceState(null, "", location.pathname + location.search);
    render();
    toast(t("fileOpened"));
  };
  if (data.accounts.length === 0) return apply();
  const count = incoming.accounts.reduce((n, a) => n + a.entries.length, 0);
  ask(
    t("openFileTitle"),
    t("openFileText", { a: incoming.accounts.length, n: count }),
    t("openConfirm"),
    apply,
    button("btn ghost wide", t("backupFirst"), () => {
      downloadBackup();
      toast(t("downloaded"));
    }),
  );
}

function saveBackup(): void {
  downloadBackup();
  render();
  toast(t("downloaded"));
}

function fileActions(): HTMLDivElement {
  return el(
    "div",
    "row",
    button("btn ghost", t("download"), saveBackup),
    button("btn ghost", t("upload"), () => picker.click()),
  );
}

function warnings(): Node[] {
  if (!storageOk) {
    return [el("div", "banner", t("noStorage"))];
  }
  if (!vip && pendingChanges >= 5) {
    return [button("banner", t("backupDue", { n: pendingChanges }), saveBackup)];
  }
  return [];
}

function languageBar(): HTMLDivElement {
  return langSwitch(lang, (next) => {
    setLang(next);
    render();
  });
}

function vipArea(): Node {
  return vip ? vipPanel() : button("vip-login", t("vipLogin"), loginDialog);
}

function homeView(): Node[] {
  if (data.accounts.length === 0) {
    return [
      vipArea(),
      el(
        "section",
        "empty",
        languageBar(),
        el("div", "logo", "₹"),
        el("h1", "", t("appName")),
        el("p", "muted", t("tagline")),
        button("btn primary wide", t("newAccountFirst"), createAccount),
        button("btn ghost wide", t("openFile"), () => picker.click()),
      ),
    ];
  }
  const total = data.accounts.reduce((sum, a) => sum + balanceOf(a.entries), 0);
  const cards = data.accounts.map((a, i) => {
    const bal = balanceOf(a.entries);
    return button(
      "card",
      el(
        "span",
        "card-inner",
        el("span", `avatar c${i % 5}`, a.name.charAt(0).toUpperCase()),
        el("span", "grow", el("b", "", a.name), el("small", "", t("entryCount", { n: a.entries.length }))),
        el("strong", bal < 0 ? "neg" : "", money(bal)),
      ),
      () => {
        location.hash = `/${a.id}`;
      },
    );
  });
  return [
    el("header", "top", el("h1", "grow", t("appName")), languageBar()),
    vipArea(),
    el(
      "section",
      "hero",
      el("span", "", t("totalBalance")),
      el("strong", "", money(total)),
      button("hero-btn", t("printSummary"), () => printDialog()),
    ),
    ...warnings(),
    el("h2", "section-title", t("accounts")),
    ...cards,
    button("btn primary wide", t("newAccount"), createAccount),
    fileActions(),
  ];
}

function accountView(account: Account): Node[] {
  const bal = balanceOf(account.entries);
  const back = button("icon-btn", "←", () => {
    location.hash = "";
  });
  back.setAttribute("aria-label", t("back"));

  const rows = [...account.entries]
    .reverse()
    .map((e) =>
      button(
        "card",
        el(
          "span",
          "card-inner",
          el("span", `dot ${e.type}`, e.type === "in" ? "↓" : "↑"),
          el("span", "grow", el("b", "", entryLabel(e)), el("small", "", t("tapToEdit"))),
          el("strong", e.type === "in" ? "pos" : "neg", (e.type === "in" ? "+" : "−") + money(e.paise)),
        ),
        () => openEntrySheet(account, e.type, e),
      ),
    );

  return [
    el("header", "top", back, el("h1", "grow", account.name), languageBar()),
    el(
      "section",
      "hero",
      el("span", "", balanceNote(bal)),
      el("strong", "", money(bal)),
      el(
        "div",
        "hero-stats",
        el("span", "", `${t("received")} ${money(totalOf(account.entries, "in"))}`),
        el("span", "", `${t("paid")} ${money(totalOf(account.entries, "out"))}`),
      ),
      button("hero-btn", t("printStatement"), () => printDialog(account)),
    ),
    ...(vip ? [vipPanel()] : []),
    ...warnings(),
    el("h2", "section-title", t("history")),
    ...(rows.length ? rows : [el("p", "muted center", t("noEntries"))]),
    el(
      "div",
      "row",
      button("btn ghost", t("rename"), () =>
        nameDialog(t("renameTitle"), account.name, (name) => {
          account.name = name;
          commit();
          render();
        }),
      ),
      button("btn danger", t("deleteAccount"), () => {
        modal.onkeydown = null;
        ask(
          t("deleteAccountTitle", { name: account.name }),
          t("deleteAccountText", { n: account.entries.length, amount: money(bal) }),
          t("delete"),
          () => {
            data.accounts = data.accounts.filter((a) => a.id !== account.id);
            commit();
            location.hash = "";
            render();
          },
        );
      }),
    ),
    fileActions(),
    el(
      "nav",
      "bottom",
      button("btn in", t("addReceived"), () => openEntrySheet(account, "in")),
      button("btn out", t("addPaid"), () => openEntrySheet(account, "out")),
    ),
  ];
}

function render(): void {
  const account = openedAccount();
  view.replaceChildren(...(account ? accountView(account) : homeView()), el("footer", "credit", t("madeBy")));
}

picker.addEventListener("change", () => {
  const file = picker.files?.[0];
  picker.value = "";
  if (file) importFile(file).catch(() => toast(t("readFailed")));
});

window.addEventListener("hashchange", () => {
  closeModal();
  render();
  window.scrollTo(0, 0);
});

window.addEventListener("storage", (event) => {
  if (event.key !== (vip ? VIP_KEY : DATA_KEY)) return;
  loadData();
  closeModal();
  render();
});

loadLang();
loadData();
render();
startCloud();

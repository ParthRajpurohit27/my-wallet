"use strict";
let auth = null;
let database = null;
let cloudRef = null;
let stopListening = null;
let cloudState = "connecting";
let cloudReady = false;
let pushing = false;
let conflictOpen = false;
let signedOut = false;
let clearAfterPush = false;
function cloudConfigured() {
    return !Object.values(FIREBASE_CONFIG).includes("PASTE_HERE");
}
function setCloudState(next) {
    if (cloudState === next)
        return;
    cloudState = next;
    refreshStatus();
}
function readCloudDoc(snapshot) {
    const value = snapshot.data() ?? {};
    const rev = typeof value["rev"] === "number" ? value["rev"] : 0;
    const sign = typeof value["sign"] === "string" ? value["sign"] : "";
    const payload = value["payload"];
    if (payload === undefined)
        return { rev, sign, data: emptyData() };
    const parsed = typeof payload === "string" ? parseData(payload) : null;
    return parsed ? { rev, sign, data: parsed } : null;
}
function startCloud() {
    if (!cloudConfigured() || typeof firebase === "undefined")
        return;
    firebase.initializeApp(FIREBASE_CONFIG);
    auth = firebase.auth();
    database = firebase.firestore();
    auth.onAuthStateChanged((user) => {
        signedOut = !user;
        if (user)
            openCloud(user.uid);
        else
            closeCloud();
    });
    window.addEventListener("online", () => void pushCloud());
    window.addEventListener("offline", () => {
        if (vip)
            setCloudState("offline");
    });
}
function openCloud(uid) {
    if (!database)
        return;
    stopListening?.();
    cloudReady = false;
    cloudState = "connecting";
    cloudRef = database.collection("ledgers").doc(uid);
    if (vip?.uid === uid) {
        listenCloud(emptyData());
        return;
    }
    const deviceData = vip ? emptyData() : data;
    vip = { uid, rev: -1, dirty: false, sign: "" };
    data = emptyData();
    persist();
    listenCloud(deviceData);
    closeModal();
    render();
}
function listenCloud(deviceData) {
    if (!cloudRef)
        return;
    let offerDeviceData = deviceData.accounts.length > 0;
    stopListening = cloudRef.onSnapshot({ includeMetadataChanges: true }, (snapshot) => {
        if (!navigator.onLine)
            setCloudState("offline");
        if (!vip || snapshot.metadata.fromCache || snapshot.metadata.hasPendingWrites)
            return;
        const remote = readCloudDoc(snapshot);
        if (!remote) {
            toast(t("cloudBadData"));
            return;
        }
        cloudReady = true;
        receiveCloud(remote);
        if (offerDeviceData && remote.data.accounts.length === 0 && !vip.dirty)
            offerUpload(deviceData);
        offerDeviceData = false;
    }, () => {
        setCloudState("offline");
        toast(t("cloudDenied"));
    });
}
function sameAsDevice(remote) {
    return JSON.stringify(remote.data) === JSON.stringify(data);
}
function receiveCloud(remote) {
    if (!vip || remote.rev < vip.rev)
        return;
    const signChanged = vip.sign !== remote.sign;
    vip.sign = remote.sign;
    if (remote.rev === vip.rev || (vip.rev < 0 && remote.rev === 0 && vip.dirty)) {
        vip.rev = remote.rev;
        persist();
        if (vip.dirty)
            void pushCloud();
        else
            setCloudState("saved");
        if (signChanged)
            refreshStatus();
    }
    else if (vip.dirty) {
        if (pushing)
            return;
        if (sameAsDevice(remote))
            adoptCloud(remote);
        else
            resolveConflict(remote);
    }
    else {
        adoptCloud(remote);
    }
}
function adoptCloud(remote) {
    if (!vip)
        return;
    vip.rev = remote.rev;
    vip.dirty = false;
    vip.sign = remote.sign;
    data = remote.data;
    persist();
    cloudState = "saved";
    closeModal();
    render();
}
function offerUpload(deviceData) {
    ask(t("moveTitle"), t("moveText", { n: deviceData.accounts.length }), t("moveConfirm"), () => {
        data = deviceData;
        clearAfterPush = true;
        commit();
        render();
    });
}
function resolveConflict(remote) {
    if (conflictOpen)
        return;
    conflictOpen = true;
    setCloudState("offline");
    const choose = (key, run) => button("btn ghost wide", t(key), () => {
        conflictOpen = false;
        closeModal();
        run();
    });
    modal.onkeydown = null;
    openModal(t("conflictTitle"), el("p", "muted", t("conflictText")), button("btn ghost wide", t("backupFirst"), downloadBackup), choose("useCloud", () => adoptCloud(remote)), choose("useDevice", () => {
        if (!vip)
            return;
        vip.rev = remote.rev;
        commit();
        render();
    }));
    modal.addEventListener("close", () => (conflictOpen = false), { once: true });
}
async function pushCloud() {
    const session = vip;
    const ref = cloudRef;
    if (!session?.dirty || !ref || !database || !cloudReady || pushing)
        return;
    pushing = true;
    setCloudState("syncing");
    const sentChange = changeCount;
    const payload = JSON.stringify(data);
    let conflict = null;
    try {
        await database.runTransaction(async (transaction) => {
            const remote = readCloudDoc(await transaction.get(ref));
            if (!remote)
                throw new Error("Invalid cloud data");
            if (remote.rev !== session.rev) {
                conflict = remote;
                return;
            }
            conflict = null;
            transaction.set(ref, { payload, rev: remote.rev + 1, updatedAt: Date.now() }, { merge: true });
        });
    }
    catch {
        pushing = false;
        setCloudState("offline");
        return;
    }
    pushing = false;
    if (vip !== session)
        return;
    if (conflict) {
        if (sameAsDevice(conflict))
            adoptCloud(conflict);
        else
            resolveConflict(conflict);
        return;
    }
    session.rev += 1;
    session.dirty = changeCount !== sentChange;
    persist();
    if (clearAfterPush) {
        clearAfterPush = false;
        clearDeviceData();
    }
    if (session.dirty)
        void pushCloud();
    else
        setCloudState("saved");
}
function closeCloud() {
    stopListening?.();
    stopListening = null;
    cloudRef = null;
    cloudReady = false;
    if (!vip)
        return;
    if (vip.dirty) {
        cloudState = "offline";
        render();
        return;
    }
    removeStored(VIP_KEY);
    loadData();
    closeModal();
    render();
}
function loginErrorKey(reason) {
    const code = isRecord(reason) ? String(reason["code"]) : "";
    if (/wrong-password|invalid-credential|invalid-login|user-not-found/.test(code))
        return "wrongPassword";
    if (code.includes("too-many-requests"))
        return "tooManyTries";
    if (code.includes("network"))
        return "networkError";
    return "loginFailed";
}
function loginDialog() {
    if (!cloudConfigured())
        return toast(t("notConfigured"));
    if (!auth)
        return toast(t("networkError"));
    const service = auth;
    const input = el("input", "text");
    input.type = "password";
    input.autocomplete = "current-password";
    input.placeholder = t("password");
    const error = el("p", "error");
    const submit = button("btn primary wide", t("login"), () => void signIn());
    async function signIn() {
        if (!input.value || submit.disabled)
            return;
        submit.disabled = true;
        error.textContent = "";
        try {
            await service.signInWithEmailAndPassword(VIP_EMAIL, input.value);
            closeModal();
            render();
        }
        catch (reason) {
            error.textContent = t(loginErrorKey(reason));
            submit.disabled = false;
        }
    }
    input.addEventListener("keydown", (event) => {
        if (event.key !== "Enter")
            return;
        event.preventDefault();
        void signIn();
    });
    modal.onkeydown = null;
    openModal(t("vipLogin"), input, error, submit);
    input.focus();
}
function logout() {
    const leave = () => {
        if (vip)
            vip.dirty = false;
        removeStored(VIP_KEY);
        loadData();
        render();
        void auth?.signOut();
    };
    modal.onkeydown = null;
    ask(t("logoutTitle"), t(vip?.dirty ? "logoutUnsaved" : "logoutText"), t("logout"), leave);
}
function readImage(file) {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const image = new Image();
        image.onload = () => {
            const scale = Math.min(1, 600 / image.width);
            const canvas = el("canvas");
            canvas.width = Math.round(image.width * scale);
            canvas.height = Math.round(image.height * scale);
            canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
            URL.revokeObjectURL(url);
            resolve(canvas.toDataURL("image/png"));
        };
        image.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error("Invalid image"));
        };
        image.src = url;
    });
}
async function saveSignature(file) {
    if (!vip || !cloudRef)
        return;
    if (!navigator.onLine)
        return toast(t("networkError"));
    try {
        const sign = await readImage(file);
        if (sign.length > 600000)
            return toast(t("signTooLarge"));
        await cloudRef.set({ sign }, { merge: true });
        vip.sign = sign;
        persist();
        render();
        toast(t("saved"));
    }
    catch {
        toast(t("signFailed"));
    }
}
function statusText() {
    const keys = {
        connecting: "cloudConnecting",
        syncing: "cloudSyncing",
        saved: "cloudSaved",
        offline: "cloudOffline",
    };
    return t(vip?.dirty && cloudState === "saved" ? "cloudSyncing" : keys[cloudState]);
}
function refreshStatus() {
    const node = document.getElementById("cloud-status");
    if (!node)
        return;
    node.textContent = statusText();
    node.dataset["state"] = cloudState;
}
function vipPanel() {
    const status = el("span", "grow", statusText());
    status.id = "cloud-status";
    status.dataset["state"] = cloudState;
    const picker = el("input");
    picker.type = "file";
    picker.accept = "image/*";
    picker.hidden = true;
    picker.addEventListener("change", () => {
        const file = picker.files?.[0];
        if (file)
            void saveSignature(file);
    });
    return el("section", "vip", el("div", "vip-row", el("b", "", "★ VIP"), status), el("div", "vip-row", ...(signedOut
        ? [button("chip", t("login"), loginDialog)]
        : [button("chip", t(vip?.sign ? "changeSign" : "addSign"), () => picker.click())]), button("chip", t("logout"), logout), picker));
}

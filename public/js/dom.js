"use strict";
function byId(id, kind) {
    const node = document.getElementById(id);
    if (!(node instanceof kind))
        throw new Error(`Element not found: ${id}`);
    return node;
}
function el(tag, className = "", ...children) {
    const node = document.createElement(tag);
    if (className)
        node.className = className;
    node.append(...children);
    return node;
}
function button(className, label, onClick) {
    const node = el("button", className, label);
    node.type = "button";
    node.addEventListener("click", onClick);
    return node;
}
const modal = byId("modal", HTMLDialogElement);
function openModal(title, ...body) {
    const close = button("icon-btn", "✕", closeModal);
    close.setAttribute("aria-label", t("close"));
    modal.replaceChildren(el("div", "sheet-head", el("h2", "", title), close), ...body);
    if (!modal.open)
        modal.showModal();
}
function closeModal() {
    if (modal.open)
        modal.close();
}
function ask(title, message, yes, onYes, extra) {
    openModal(title, el("p", "muted", message), ...(extra ? [extra] : []), el("div", "row", button("btn ghost", t("cancel"), closeModal), button("btn primary", yes, () => {
        closeModal();
        onYes();
    })));
}
const toastNode = byId("toast", HTMLDivElement);
let toastTimer = 0;
function toast(message) {
    (modal.open ? modal : document.body).append(toastNode);
    toastNode.textContent = message;
    toastNode.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastNode.classList.remove("show"), 2600);
}

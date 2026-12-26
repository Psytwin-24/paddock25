(() => {
  "use strict";
  const menu = document.querySelector(".menu-toggle");
  const nav = document.getElementById("nav");
  const closeMenu = () => { menu.setAttribute("aria-expanded", "false"); menu.setAttribute("aria-label", "Open menu"); nav.classList.remove("is-open"); };
  menu.addEventListener("click", () => {
    if (menu.getAttribute("aria-expanded") === "true") closeMenu();
    else { menu.setAttribute("aria-expanded","true"); menu.setAttribute("aria-label", "Close menu"); nav.classList.add("is-open"); }
  });
  nav.addEventListener("click", e => { if (e.target.closest("a")) closeMenu(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("is-open")) { closeMenu(); menu.focus(); } });
  document.addEventListener("click", e => { if (!nav.contains(e.target) && !menu.contains(e.target)) closeMenu(); });
  window.matchMedia("(min-width: 821px)").addEventListener("change", closeMenu);
  document.getElementById("year").textContent = new Date().getFullYear();
  const products = {
    cocoa: { name:"Dark Cocoa", status:"Edition 01 · First release planned", image:"assets/cocoa.webp", description:"A chocolate-forward cereal concept with rich cocoa, delicate sweetness and a satisfying crunch. The first flavour we're developing for Dubai.", allergens:"Proposed recipe contains soy and oats." },
    pistachio: { name:"Pistachio & Sea Salt", status:"Edition 02 · Future concept", image:"assets/pistachio.webp", description:"Toasted pistachio notes balanced with a thoughtful touch of sea salt. A gently nutty, sophisticated take on breakfast.", allergens:"Proposed recipe contains soy, oats and pistachio (tree nuts)." },
    cinnamon: { name:"Cinnamon Crunch", status:"Edition 03 · Future concept", image:"assets/cinnamon.webp", description:"A warm cinnamon and vanilla flavour concept designed for a comforting, crunchy morning bowl.", allergens:"Proposed recipe contains soy and oats." }
  };
  const dialog = document.getElementById("product-dialog");
  const save = document.getElementById("save-flavour");
  const status = document.getElementById("preference-status");
  let active, trigger;
  const key = "paddock25.cereal.favourite";
  const getSaved = () => { try { return localStorage.getItem(key); } catch { return null; } };
  const setStatus = () => {
    const saved = getSaved() === active;
    save.textContent = saved ? "Remove favourite" : "Save my favourite";
    status.textContent = saved ? "Your favourite is saved on this device. No order or signup." : "Saves your choice on this device only. No order or signup.";
  };
  document.querySelectorAll("[data-product]").forEach(button => button.addEventListener("click", () => {
    active = button.dataset.product;
    trigger = button;
    const p = products[active];
    document.getElementById("dialog-title").textContent = p.name;
    document.getElementById("dialog-kicker").textContent = p.status;
    const img = document.getElementById("dialog-image");
    img.src = p.image;
    img.alt = p.name + " concept carton";
    document.getElementById("dialog-description").textContent = p.description;
    document.getElementById("dialog-allergens").textContent = p.allergens;
    setStatus();
    dialog.showModal();
  }));
  save.addEventListener("click", () => {
    try { if (getSaved() === active) localStorage.removeItem(key); else localStorage.setItem(key, active); setStatus(); }
    catch { status.textContent = "This browser does not allow saving preferences."; }
  });
  dialog.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", e => { if (e.target === dialog) { const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close(); } });
  dialog.addEventListener("close", () => trigger?.focus());
})();

/* =========================================================
   GEYO.L — ARTISANAL PUDDING STORE CONTROLLER
   Interactive Menu Filter, Order Tray & WhatsApp Checkout
   ========================================================= */

(function () {
  "use strict";

  const WA_NUMBER = "6281284719204";

  const MENU_ITEMS = [
    {
      id: "caramel-purin",
      name: "Classic Burnt Caramel Purin",
      category: "signature",
      tag: "Signature",
      serving: "150 ml · Saus karamel terpisah",
      price: 18000,
      desc: "Puding custard telur dan susu segar dengan tekstur lembut dan siraman karamel bakar yang tidak terlalu manis.",
      img: "img/pudding-caramel.jpg"
    },
    {
      id: "uji-matcha",
      name: "Uji Matcha Cream Pudding",
      category: "signature",
      tag: "Signature",
      serving: "160 ml · Taburan matcha",
      price: 22000,
      desc: "Aroma teh hijau Uji yang earthy dipadukan lapisan krim susu dingin dan tekstur puding silky.",
      img: "img/pudding-matcha-choco.jpg"
    },
    {
      id: "belgian-choco",
      name: "Belgian Dark Choco Silk",
      category: "signature",
      tag: "Favorit",
      serving: "160 ml · Cocoa nibs",
      price: 22000,
      desc: "Cokelat hitam pekat bertekstur lumer dengan taburan cocoa nibs renyah di bagian atas.",
      img: "img/pudding-matcha-choco.jpg"
    },
    {
      id: "mango-milk",
      name: "Tropical Mango Milk",
      category: "buah",
      tag: "Buah Segar",
      serving: "160 ml · Potongan mangga",
      price: 20000,
      desc: "Puding susu dingin yang ringan dengan puree mangga harum manis dan potongan buah segar.",
      img: "img/pudding-fruit.jpg"
    },
    {
      id: "strawberry-cream",
      name: "Fresh Strawberry Cream",
      category: "buah",
      tag: "Buah Segar",
      serving: "160 ml · Stroberi segar",
      price: 21000,
      desc: "Perpaduan rasa manis-asam stroberi segar dan lapisan puding susu lembut yang menyegarkan.",
      img: "img/pudding-fruit.jpg"
    },
    {
      id: "hampers-six",
      name: "Hampers Box Isi 6 Varian",
      category: "hampers",
      tag: "Hampers",
      serving: "6 jar · Kartu ucapan & pita",
      price: 115000,
      desc: "Paket bingkisan berisi 6 puding pilihan rasa lengkap dengan kotak pendingin mini dan kartu ucapan.",
      img: "img/pudding-caramel.jpg"
    }
  ];

  const cart = {};
  let activeFilter = "all";

  function formatRupiah(num) {
    return "Rp " + num.toLocaleString("id-ID");
  }

  function openWhatsApp(text) {
    const url = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  /* Sticky Header */
  const header = document.querySelector(".site-header");
  if (header) {
    window.addEventListener(
      "scroll",
      () => header.classList.toggle("scrolled", window.scrollY > 12),
      { passive: true }
    );
  }

  /* Mobile Nav */
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* Render Menu */
  const menuGrid = document.getElementById("menuGrid");
  function renderMenu() {
    if (!menuGrid) return;
    const items =
      activeFilter === "all"
        ? MENU_ITEMS
        : MENU_ITEMS.filter((item) => item.category === activeFilter);

    menuGrid.innerHTML = items
      .map((item) => {
        const qty = cart[item.id] || 0;
        const actionHtml =
          qty === 0
            ? `<button type="button" class="btn btn-secondary" data-add="${item.id}">Tambah</button>`
            : `<div class="qty-control" aria-label="Jumlah ${item.name}">
                 <button type="button" class="qty-btn" data-dec="${item.id}" aria-label="Kurangi">-</button>
                 <span class="qty-val">${qty}</span>
                 <button type="button" class="qty-btn" data-inc="${item.id}" aria-label="Tambah">+</button>
               </div>`;

        return `
          <article class="menu-card">
            <div class="menu-media">
              <img src="${item.img}" alt="${item.name}">
              <span class="menu-badge">${item.tag}</span>
            </div>
            <div class="menu-body">
              <div class="menu-meta">${item.serving}</div>
              <h3>${item.name}</h3>
              <p class="menu-desc">${item.desc}</p>
              <div class="menu-footer">
                <div class="menu-price">
                  <small>Harga</small>
                  ${formatRupiah(item.price)}
                </div>
                ${actionHtml}
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  /* Update Cart Drawer */
  const cartCount = document.getElementById("cartCount");
  const drawerItems = document.getElementById("drawerItems");
  const drawerEmpty = document.getElementById("drawerEmpty");
  const drawerTotal = document.getElementById("drawerTotal");
  const checkoutBtn = document.getElementById("checkoutBtn");

  function renderCart() {
    const entries = Object.entries(cart).filter(([, qty]) => qty > 0);
    const totalCount = entries.reduce((sum, [, qty]) => sum + qty, 0);
    let totalPrice = 0;

    if (cartCount) cartCount.textContent = String(totalCount);

    if (!drawerItems || !drawerEmpty || !drawerTotal) return;

    if (entries.length === 0) {
      drawerItems.innerHTML = "";
      drawerEmpty.style.display = "block";
      drawerTotal.textContent = formatRupiah(0);
      if (checkoutBtn) checkoutBtn.disabled = true;
      return;
    }

    drawerEmpty.style.display = "none";
    if (checkoutBtn) checkoutBtn.disabled = false;

    drawerItems.innerHTML = entries
      .map(([id, qty]) => {
        const item = MENU_ITEMS.find((m) => m.id === id);
        if (!item) return "";
        const sub = item.price * qty;
        totalPrice += sub;
        return `
          <div class="drawer-item">
            <div>
              <strong>${item.name}</strong>
              <span class="num">${qty} × ${formatRupiah(item.price)}</span>
            </div>
            <div class="qty-control">
              <button type="button" class="qty-btn" data-dec="${item.id}" aria-label="Kurangi">-</button>
              <span class="qty-val">${qty}</span>
              <button type="button" class="qty-btn" data-inc="${item.id}" aria-label="Tambah">+</button>
            </div>
          </div>
        `;
      })
      .join("");

    drawerTotal.textContent = formatRupiah(totalPrice);
  }

  function updateQty(id, delta) {
    const next = (cart[id] || 0) + delta;
    if (next <= 0) {
      delete cart[id];
    } else {
      cart[id] = next;
    }
    renderMenu();
    renderCart();
  }

  document.addEventListener("click", (e) => {
    const addBtn = e.target.closest("[data-add]");
    const incBtn = e.target.closest("[data-inc]");
    const decBtn = e.target.closest("[data-dec]");
    if (addBtn) updateQty(addBtn.getAttribute("data-add"), 1);
    if (incBtn) updateQty(incBtn.getAttribute("data-inc"), 1);
    if (decBtn) updateQty(decBtn.getAttribute("data-dec"), -1);
  });

  /* Filter Buttons */
  document.querySelectorAll("[data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.getAttribute("data-filter") || "all";
      document.querySelectorAll("[data-filter]").forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");
      renderMenu();
    });
  });

  /* Drawer Open/Close */
  const drawer = document.getElementById("orderDrawer");
  const backdrop = document.getElementById("drawerBackdrop");
  const openDrawerBtn = document.getElementById("openDrawer");
  const closeDrawerBtn = document.getElementById("closeDrawer");

  function toggleDrawer(show) {
    if (!drawer || !backdrop) return;
    drawer.classList.toggle("open", show);
    backdrop.classList.toggle("open", show);
    drawer.setAttribute("aria-hidden", String(!show));
    document.body.style.overflow = show ? "hidden" : "";
  }

  if (openDrawerBtn) openDrawerBtn.addEventListener("click", () => toggleDrawer(true));
  if (closeDrawerBtn) closeDrawerBtn.addEventListener("click", () => toggleDrawer(false));
  if (backdrop) backdrop.addEventListener("click", () => toggleDrawer(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer && drawer.classList.contains("open")) {
      toggleDrawer(false);
    }
  });

  /* Checkout from Drawer */
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
      const entries = Object.entries(cart).filter(([, qty]) => qty > 0);
      if (!entries.length) return;
      let total = 0;
      const lines = entries.map(([id, qty]) => {
        const item = MENU_ITEMS.find((m) => m.id === id);
        total += item.price * qty;
        return `- ${item.name} (${qty}x) = ${formatRupiah(item.price * qty)}`;
      });

      const msg =
        "Halo GEYO.L Purwakarta, saya ingin memesan puding:\n" +
        lines.join("\n") +
        "\n\nEstimasi Total: " +
        formatRupiah(total) +
        "\nMohon konfirmasi ketersediaan stok hari ini.";
      openWhatsApp(msg);
    });
  }

  /* Direct Pre-order / Inquiry Form with Inline Validation */
  const inquiryForm = document.getElementById("geyolForm");
  if (inquiryForm) {
    const statusEl = document.getElementById("formStatus");

    const setErr = (id, invalid) => {
      const el = document.getElementById(id);
      if (el && el.closest(".field")) {
        el.closest(".field").classList.toggle("has-error", invalid);
      }
    };

    inquiryForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nama = document.getElementById("custName").value.trim();
      const phone = document.getElementById("custPhone").value.trim();
      const delivery = document.getElementById("custDelivery").value;
      const notes = document.getElementById("custNotes").value.trim();

      const digits = phone.replace(/\D/g, "");
      const errName = nama.length < 2;
      const errPhone = digits.length < 9 || digits.length > 15;
      const errNotes = notes.length < 4;

      setErr("custName", errName);
      setErr("custPhone", errPhone);
      setErr("custNotes", errNotes);

      if (errName || errPhone || errNotes) {
        if (statusEl) {
          statusEl.textContent = "Lengkapi kolom yang ditandai sebelum mengirim pesanan.";
          statusEl.className = "form-status show is-error";
        }
        return;
      }

      if (statusEl) {
        statusEl.textContent = "Pesanan disiapkan. Membuka WhatsApp resmi GEYO.L.";
        statusEl.className = "form-status show is-success";
      }

      const msg =
        "Halo GEYO.L Purwakarta, saya ingin pesan / pre-order:\n" +
        "Nama: " + nama + "\n" +
        "No. WhatsApp: " + phone + "\n" +
        "Pengambilan: " + delivery + "\n" +
        "Detail Pesanan: " + notes;
      openWhatsApp(msg);
    });
  }

  /* Scroll Reveal */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("visible"));
  }

  renderMenu();
  renderCart();
})();

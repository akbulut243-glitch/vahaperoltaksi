/* ==========================================================================
   Vahap Erol Taksi — Uygulama Yöneticisi, Oturum Doğrulama & Yönlendirme
   ========================================================================== */

(function (global) {
  const U = global.SariYolUtils;
  const D = global.SariYolData;
  const I = global.SariYolIcons;

  const SESS_KEY = "vet_panel_auth_token_v5";
  const PERSIST_KEY = "vet_panel_remember_token_v5";

  function formatBrandHtml(name) {
    const clean = String(name || "Vahap Erol Taksi").trim();
    const parts = clean.split(/\s+/);
    if (parts.length <= 1) return U.escapeHtml(clean);
    const last = parts.pop();
    return `${U.escapeHtml(parts.join(" "))} <em>${U.escapeHtml(last)}</em>`;
  }

  const App = {
    state: D.createDefaultState(),
    currentRoute: "anasayfa",
    activePanelTab: "ozet",
    activeForumTopicId: null,
    panelAuthed: false,

    async init() {
      const saved = await U.loadState();
      if (saved && typeof saved === "object" && Array.isArray(saved.reviews)) {
        const def = D.createDefaultState();
        this.state = Object.assign({}, def, saved);
        this.state.siteSettings = Object.assign({}, def.siteSettings, saved.siteSettings || {});
        this.state.siteSettings.tariffs = Object.assign({}, def.siteSettings.tariffs, (saved.siteSettings && saved.siteSettings.tariffs) || {});
        this.state.vehicle = Object.assign({}, def.vehicle, saved.vehicle || {});
        this.state.auth = Object.assign({}, def.auth, saved.auth || {});
        if (!Array.isArray(saved.presetRoutes)) this.state.presetRoutes = def.presetRoutes;
      }

      this.restoreSession();
      this.applyTheme(this.state.theme || "light");
      this.bindGlobalEvents();
      this.parseHashAndRender();
    },

    getExpectedHash() {
      return (this.state.auth && this.state.auth.credentialHash) || D.createDefaultState().auth.credentialHash;
    },

    restoreSession() {
      const expected = this.getExpectedHash();
      let token = "";
      try {
        token = sessionStorage.getItem(SESS_KEY) || localStorage.getItem(PERSIST_KEY) || "";
      } catch (_) {
        token = "";
      }
      this.panelAuthed = Boolean(token && token === expected);
    },

    isPanelAuthenticated() {
      return this.panelAuthed === true;
    },

    async loginPanel(username, password, remember) {
      const enteredHash = await U.hashCredentials(username, password);
      const expected = this.getExpectedHash();
      if (enteredHash !== expected) {
        return { ok: false, error: "Kullanıcı adı veya şifre hatalı." };
      }
      this.panelAuthed = true;
      try {
        sessionStorage.setItem(SESS_KEY, expected);
        if (remember) localStorage.setItem(PERSIST_KEY, expected);
        else localStorage.removeItem(PERSIST_KEY);
      } catch (_) {
        // ignore storage errors
      }
      this.syncChrome();
      return { ok: true };
    },

    logoutPanel() {
      this.panelAuthed = false;
      try {
        sessionStorage.removeItem(SESS_KEY);
        localStorage.removeItem(PERSIST_KEY);
      } catch (_) {
        // ignore
      }
      this.syncChrome();
      this.toast("Yönetici oturumu kapatıldı.", "success");
      this.render();
    },

    async changePanelCredentials(currentUsername, currentPassword, newUsername, newPassword) {
      const checkHash = await U.hashCredentials(currentUsername, currentPassword);
      if (checkHash !== this.getExpectedHash()) {
        return { ok: false, error: "Mevcut kullanıcı adı veya şifre doğrulanamadı." };
      }
      if (!newUsername || newUsername.trim().length < 3) {
        return { ok: false, error: "Yeni kullanıcı adı en az 3 karakter olmalıdır." };
      }
      if (!newPassword || newPassword.length < 6) {
        return { ok: false, error: "Yeni şifre en az 6 karakter olmalıdır." };
      }
      const nextHash = await U.hashCredentials(newUsername.trim(), newPassword);
      this.state.auth = { credentialHash: nextHash };
      try {
        sessionStorage.setItem(SESS_KEY, nextHash);
        if (localStorage.getItem(PERSIST_KEY)) localStorage.setItem(PERSIST_KEY, nextHash);
      } catch (_) {
        // ignore
      }
      await this.persist();
      return { ok: true };
    },

    getCurrentUser() {
      if (this.isPanelAuthenticated()) {
        return this.state.users.find((u) => u.role === "admin") || this.state.users[0];
      }
      return {
        id: "u_guest",
        name: "",
        role: "guest",
        roleLabel: "Yolcu",
        avatar: ""
      };
    },

    async persist() {
      await U.saveState(this.state);
      this.syncChrome();
    },

    applyTheme(theme) {
      this.state.theme = theme === "dark" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", this.state.theme);
    },

    navigate(route, panelTab) {
      const normalized = route === "hizmetler" ? "aracim" : (route || "anasayfa");
      this.currentRoute = normalized;
      if (normalized === "panel" && panelTab) this.activePanelTab = panelTab;
      const targetHash = normalized === "panel" && this.activePanelTab
        ? `#panel/${this.activePanelTab}`
        : `#${this.currentRoute}`;
      if (window.location.hash !== targetHash) window.location.hash = targetHash;
      else this.render();
      this.closeMobileMenu();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },

    parseHashAndRender() {
      const raw = (window.location.hash || "#anasayfa").replace(/^#/, "").split("?")[0];
      const parts = raw.split("/").filter(Boolean);
      let route = parts[0] || "anasayfa";
      if (route === "hizmetler") route = "aracim";
      const valid = ["anasayfa", "aracim", "ucret-hesapla", "yorumlar", "forum", "galeri", "rehber", "iletisim", "panel"];
      this.currentRoute = valid.includes(route) ? route : "anasayfa";
      if (this.currentRoute === "panel" && parts[1]) this.activePanelTab = parts[1];
      this.render();
      window.scrollTo({ top: 0 });
    },

    syncChrome() {
      const st = this.state;
      const s = st.siteSettings;
      const v = st.vehicle;
      const authed = this.isPanelAuthenticated();
      const adminUser = st.users.find((u) => u.role === "admin") || st.users[0];
      const unanswered = st.reviews.filter((r) => !r.replies || r.replies.length === 0).length;

      const brandTitle = s.brandName || "Vahap Erol Taksi";
      const brandSub = s.brandSubtitle || "Elazığ Merkez • Tek Araç Özel Taksi";
      document.title = `${brandTitle} — ${brandSub}`;

      const setHtml = (id, val) => { const el = document.getElementById(id); if (el) el.innerHTML = val; };
      const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };

      setHtml("header-brand-name", formatBrandHtml(brandTitle));
      setText("header-brand-sub", brandSub);
      setHtml("footer-brand-name", formatBrandHtml(brandTitle));
      setText("footer-brand-sub", brandSub);
      setText("footer-copyright", `© 2026 ${brandTitle}`);

      const waNum = U.normalizeWhatsAppTR(s.phone);
      const waHref = U.whatsappUrl(s.phone, `Merhaba, ${brandTitle} için ulaşmak istiyorum.`);

      const phoneEl = document.getElementById("topbar-phone");
      if (phoneEl) {
        const sp = phoneEl.querySelector("span");
        if (sp) sp.textContent = s.phone;
        phoneEl.href = "tel:+" + waNum;
      }

      ["topbar-whatsapp", "footer-whatsapp-link", "floating-whatsapp-btn"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.href = waHref;
      });

      setText("footer-phone", s.phone);
      const fpl = document.getElementById("footer-phone-link");
      if (fpl) fpl.href = "tel:+" + waNum;
      setText("footer-email", s.email);
      setText("footer-plate", v.plate || s.plate);
      setText("footer-station-name", s.station);
      setText("footer-address", s.address);

      setText("nav-reviews-count", st.reviews.length);
      setText("nav-forum-count", st.forumTopics.length);

      // Header Panel Button: Giriş yapılmadıysa kilit ikonu + "Panel Girişi", yapıldıysa Profil + Bildirim
      const lockEl = document.getElementById("header-panel-lock");
      const avEl = document.getElementById("header-user-avatar");
      const badge = document.getElementById("header-pending-badge");

      if (authed) {
        if (lockEl) lockEl.hidden = true;
        if (avEl) {
          avEl.hidden = false;
          avEl.src = adminUser.avatar || "assets/images/driver-avatar.jpg";
          avEl.alt = adminUser.name;
        }
        setText("header-user-name", adminUser.name);
        setText("header-user-sub", "Panel");
        if (badge) {
          badge.textContent = String(unanswered);
          badge.hidden = unanswered === 0;
        }
      } else {
        if (lockEl) lockEl.hidden = false;
        if (avEl) avEl.hidden = true;
        setText("header-user-name", "Panel Girişi");
        setText("header-user-sub", "Yönetici");
        if (badge) badge.hidden = true;
      }

      document.querySelectorAll("[data-route]").forEach((el) => {
        if (el.classList.contains("nav-link") || el.classList.contains("mobile-nav-link") || el.id === "header-panel-btn") {
          el.classList.toggle("active", el.dataset.route === this.currentRoute);
        }
      });
    },

    render() {
      const main = document.getElementById("app-main");
      if (!main) return;

      switch (this.currentRoute) {
        case "aracim":
          main.innerHTML = global.SariYolPages.renderServices(this);
          global.SariYolPages.bindServices(this);
          break;
        case "ucret-hesapla":
          main.innerHTML = global.SariYolPages.renderCalculator(this);
          global.SariYolPages.bindCalculator(this);
          break;
        case "yorumlar":
          main.innerHTML = global.SariYolReviews.renderReviews(this);
          global.SariYolReviews.bindReviews(this);
          break;
        case "forum":
          main.innerHTML = global.SariYolForum.renderForum(this);
          global.SariYolForum.bindForum(this);
          break;
        case "galeri":
          main.innerHTML = global.SariYolPages.renderGallery(this);
          global.SariYolPages.bindGallery(this);
          break;
        case "rehber":
          main.innerHTML = global.SariYolPages.renderGuide(this);
          global.SariYolPages.bindGuide(this);
          break;
        case "iletisim":
          main.innerHTML = global.SariYolPages.renderContact(this);
          global.SariYolPages.bindContact(this);
          break;
        case "panel":
          main.innerHTML = global.SariYolPanel.renderPanel(this);
          global.SariYolPanel.bindPanel(this);
          break;
        default:
          main.innerHTML = global.SariYolPages.renderHome(this);
          global.SariYolPages.bindHome(this);
          break;
      }

      this.syncChrome();
    },

    bindGlobalEvents() {
      window.addEventListener("hashchange", () => this.parseHashAndRender());

      document.addEventListener("click", (e) => {
        const lbEl = e.target.closest("[data-lightbox-src]");
        if (lbEl) {
          this.openLightbox(lbEl.dataset.lightboxSrc, lbEl.dataset.lightboxTitle, lbEl.dataset.lightboxDesc, lbEl.dataset.lightboxMeta);
          return;
        }
        const closeBtn = e.target.closest("[data-close-modal]");
        if (closeBtn) { this.closeModal(closeBtn.dataset.closeModal); return; }
        if (e.target.classList.contains("modal-backdrop")) { e.target.hidden = true; return; }
        if (e.target.closest("[data-action='open-quick-booking']")) { this.openQuickBookingModal({}); return; }
        if (e.target.closest("[data-action='logout-panel']")) { this.logoutPanel(); return; }

        const routeEl = e.target.closest("[data-route]");
        if (routeEl) {
          e.preventDefault();
          const targetRoute = routeEl.dataset.route;
          const panelTab = routeEl.dataset.panelTab || (targetRoute === "panel" ? this.activePanelTab : null);
          if (targetRoute !== "forum") this.activeForumTopicId = null;
          this.navigate(targetRoute, panelTab);
        }
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") ["auth-modal", "booking-modal", "lightbox-modal"].forEach((id) => this.closeModal(id));
      });

      const themeBtn = document.getElementById("theme-toggle-btn");
      if (themeBtn) {
        themeBtn.addEventListener("click", async () => {
          this.applyTheme(this.state.theme === "dark" ? "light" : "dark");
          await this.persist();
        });
      }

      const mobileBtn = document.getElementById("mobile-menu-btn");
      if (mobileBtn) {
        mobileBtn.addEventListener("click", () => {
          const d = document.getElementById("mobile-drawer");
          if (d) d.hidden = !d.hidden;
        });
      }
    },

    closeMobileMenu() {
      const d = document.getElementById("mobile-drawer");
      if (d) d.hidden = true;
    },

    openModal(id) { const el = document.getElementById(id); if (el) el.hidden = false; },
    closeModal(id) { const el = document.getElementById(id); if (el) el.hidden = true; },

    openLightbox(src, title, desc, meta) {
      document.getElementById("lightbox-img").src = src;
      document.getElementById("lightbox-title").textContent = title || "Fotoğraf";
      document.getElementById("lightbox-desc").textContent = desc || "";
      document.getElementById("lightbox-meta").textContent = meta || this.state.siteSettings.brandName;
      this.openModal("lightbox-modal");
    },

    openQuickBookingModal(prefill) {
      const p = prefill || {};
      const v = this.state.vehicle;
      const body = document.getElementById("booking-modal-body");
      body.innerHTML = `
        <div class="panel-subtle flex-between mb-2" style="padding:10px 14px">
          <span class="text-sm"><strong>${U.escapeHtml(v.name)}</strong></span>
          ${I.trPlate(v.plate, true)}
        </div>
        <form id="modal-booking-form" class="form-stack">
          <div class="form-row-2">
            <div class="field"><label for="mb-name">Ad Soyad</label><input id="mb-name" class="input" required placeholder="Adınız Soyadınız" /></div>
            <div class="field"><label for="mb-phone">Telefon</label><input id="mb-phone" class="input" required placeholder="05XX XXX XX XX" /></div>
          </div>
          <div class="field"><label for="mb-from">Alınacak Adres</label><input id="mb-from" class="input" required value="${U.escapeHtml(p.from || "")}" placeholder="Semt, cadde, bina" /></div>
          <div class="field"><label for="mb-to">Gidilecek Adres</label><input id="mb-to" class="input" required value="${U.escapeHtml(p.to || "")}" placeholder="Hedef adres" /></div>
          <div class="form-row-2">
            <div class="field">
              <label for="mb-triptype">Yolculuk Türü</label>
              <select id="mb-triptype" class="select">
                <option>Şehir İçi</option>
                <option>Havalimanı Transfer</option>
                <option>Şehirler Arası</option>
                <option>Gece Yolculuğu</option>
              </select>
            </div>
            <div class="field"><label for="mb-pax">Yolcu (Maks ${v.passengers})</label><input id="mb-pax" type="number" min="1" max="${v.passengers}" value="1" class="input" /></div>
          </div>
          ${p.estimatedPrice ? `<div class="tag-pill tag-ochre mono" style="width:fit-content">Tahmini tutar: ${p.estimatedPrice} ₺</div>` : ""}
          <div class="field"><label for="mb-notes">Not (isteğe bağlı)</label><input id="mb-notes" class="input" placeholder="Valiz, çocuk koltuğu, uçuş kodu..." /></div>
          <button type="submit" class="btn btn-primary btn-lg btn-block">${I.icon("car", 15)} Talebi Gönder</button>
        </form>
      `;

      document.getElementById("modal-booking-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        this.state.bookings.unshift({
          id: U.uid("bk"),
          customerName: document.getElementById("mb-name").value.trim(),
          phone: document.getElementById("mb-phone").value.trim(),
          from: document.getElementById("mb-from").value.trim(),
          to: document.getElementById("mb-to").value.trim(),
          tripType: document.getElementById("mb-triptype").value,
          dateTime: new Date().toLocaleString("tr-TR"),
          passengers: Number(document.getElementById("mb-pax").value) || 1,
          notes: document.getElementById("mb-notes").value.trim(),
          estimatedPrice: p.estimatedPrice || 0,
          status: "Beklemede",
          createdAt: new Date().toISOString()
        });
        await this.persist();
        this.closeModal("booking-modal");
        this.toast("Rezervasyon talebiniz iletildi.", "success");
        if (this.currentRoute === "panel" && this.isPanelAuthenticated()) this.render();
      });

      this.openModal("booking-modal");
    },

    toast(message, type) {
      const container = document.getElementById("toast-container");
      if (!container) return;
      const el = document.createElement("div");
      el.className = "toast " + (type || "");
      el.textContent = message;
      container.appendChild(el);
      setTimeout(() => {
        el.style.opacity = "0";
        el.style.transform = "translateX(16px)";
        el.style.transition = "0.22s ease";
        setTimeout(() => el.remove(), 240);
      }, 3400);
    }
  };

  global.SariYolApp = App;
  document.addEventListener("DOMContentLoaded", () => App.init());
})(window);

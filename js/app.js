/* ==========================================================================
   Vahap Erol Taksi — Uygulama Yöneticisi, Dinamik Başlık & Modallar
   ========================================================================== */

(function (global) {
  const U = global.SariYolUtils;
  const D = global.SariYolData;
  const I = global.SariYolIcons;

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

    async init() {
      const saved = await U.loadState();
      if (saved && typeof saved === "object" && Array.isArray(saved.reviews)) {
        const def = D.createDefaultState();
        this.state = Object.assign({}, def, saved);
        this.state.siteSettings = Object.assign({}, def.siteSettings, saved.siteSettings || {});
        this.state.siteSettings.tariffs = Object.assign({}, def.siteSettings.tariffs, (saved.siteSettings && saved.siteSettings.tariffs) || {});
        this.state.vehicle = Object.assign({}, def.vehicle, saved.vehicle || {});
      }

      this.applyTheme(this.state.theme || "light");
      this.bindGlobalEvents();
      this.parseHashAndRender();
    },

    getCurrentUser() {
      return this.state.users.find((u) => u.id === this.state.currentUserId) || this.state.users[0];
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
      const user = this.getCurrentUser();
      const unanswered = st.reviews.filter((r) => !r.replies || r.replies.length === 0).length;

      const brandTitle = s.brandName || "Vahap Erol Taksi";
      const brandSub = s.brandSubtitle || "Beşiktaş • Tek Araç Özel Taksi";
      document.title = `${brandTitle} — ${brandSub}`;

      const setHtml = (id, val) => { const el = document.getElementById(id); if (el) el.innerHTML = val; };
      const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };

      setHtml("header-brand-name", formatBrandHtml(brandTitle));
      setText("header-brand-sub", brandSub);
      setHtml("footer-brand-name", formatBrandHtml(brandTitle));
      setText("footer-brand-sub", brandSub);
      setText("footer-copyright", `© 2026 ${brandTitle}`);

      setText("topbar-status-text", v.status);
      const dot = document.getElementById("topbar-status-dot");
      if (dot) dot.style.background = global.SariYolPages.statusDotColor(v.status);

      setText("topbar-plate", v.plate || s.plate);
      const phoneEl = document.getElementById("topbar-phone");
      if (phoneEl) {
        const sp = phoneEl.querySelector("span");
        if (sp) sp.textContent = s.phone;
        phoneEl.href = "tel:+" + (s.whatsapp || "905325553434");
      }

      setText("footer-phone", s.phone);
      const fpl = document.getElementById("footer-phone-link");
      if (fpl) fpl.href = "tel:+" + (s.whatsapp || "905325553434");
      setText("footer-email", s.email);
      setText("footer-plate", v.plate || s.plate);
      setText("footer-station-name", s.station);
      setText("footer-address", s.address);

      setText("nav-reviews-count", st.reviews.length);
      setText("nav-forum-count", st.forumTopics.length);

      setText("header-user-name", user.name);
      const hAv = document.getElementById("header-user-avatar");
      if (hAv) { hAv.src = user.avatar || "assets/images/driver-avatar.jpg"; hAv.alt = user.name; }

      const badge = document.getElementById("header-pending-badge");
      if (badge) { badge.textContent = String(unanswered); badge.hidden = unanswered === 0; }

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
        if (e.target.closest("[data-action='open-auth']") || e.target.closest("#header-auth-btn")) { this.openAuthModal(); return; }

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

    openAuthModal() {
      const body = document.getElementById("auth-modal-body");
      const current = this.getCurrentUser();

      body.innerHTML = `
        <div class="mb-2">
          <div class="text-xs muted" style="font-weight:600;margin-bottom:8px">MEVCUT HESAPLAR</div>
          <div class="form-stack" style="gap:8px">
            ${this.state.users.map((u) => `
              <div class="panel flex-between" style="padding:11px 14px;${u.id === current.id ? "border-color:var(--ink)" : ""}">
                <div class="author-row">
                  ${u.avatar
                    ? `<img src="${U.escapeHtml(u.avatar)}" alt="" class="monogram" style="width:36px;height:36px" />`
                    : `<div class="monogram" style="width:36px;height:36px">${U.initials(u.name)}</div>`}
                  <div>
                    <strong class="text-sm">${U.escapeHtml(u.name)}</strong>
                    <div class="text-xs muted">${U.escapeHtml(u.roleLabel)}</div>
                  </div>
                </div>
                ${u.id === current.id
                  ? `<span class="tag-pill tag-green">Aktif</span>`
                  : `<button type="button" class="btn btn-ink btn-sm" data-switch-user="${u.id}">Seç</button>`}
              </div>
            `).join("")}
          </div>
        </div>

        <div class="divider"></div>

        <div>
          <div class="text-xs muted" style="font-weight:600;margin-bottom:8px">YENİ HESAP OLUŞTUR</div>
          <form id="register-user-form" class="form-stack" style="gap:12px">
            <div class="form-row-2">
              <div class="field">
                <label for="reg-name">Ad Soyad</label>
                <input id="reg-name" class="input" required placeholder="Adınız Soyadınız" />
              </div>
              <div class="field">
                <label for="reg-role">Hesap Türü</label>
                <select id="reg-role" class="select">
                  <option value="member">Yolcu / Üye</option>
                  <option value="admin">Şoför / Yönetici</option>
                </select>
              </div>
            </div>
            <div class="field">
              <label for="reg-phone">Telefon</label>
              <input id="reg-phone" class="input" placeholder="05XX XXX XX XX" />
            </div>
            <button type="submit" class="btn btn-primary btn-block">Oluştur ve Giriş Yap</button>
          </form>
        </div>
      `;

      body.querySelectorAll("[data-switch-user]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          this.state.currentUserId = btn.dataset.switchUser;
          await this.persist();
          this.closeModal("auth-modal");
          this.toast("Aktif hesap: " + this.getCurrentUser().name, "success");
          this.render();
        });
      });

      const regForm = document.getElementById("register-user-form");
      if (regForm) {
        regForm.addEventListener("submit", async (e) => {
          e.preventDefault();
          const role = document.getElementById("reg-role").value;
          const newUser = {
            id: U.uid("u"),
            name: document.getElementById("reg-name").value.trim(),
            email: "",
            phone: document.getElementById("reg-phone").value.trim(),
            role,
            roleLabel: role === "admin" ? "Şoför / Site Sahibi" : "Kayıtlı Yolcu",
            plate: role === "admin" ? this.state.vehicle.plate : "",
            vehicle: role === "admin" ? this.state.vehicle.name : "",
            avatar: "",
            bio: "",
            joinedAt: new Date().toISOString()
          };
          this.state.users.push(newUser);
          this.state.currentUserId = newUser.id;
          await this.persist();
          this.closeModal("auth-modal");
          this.toast("Hesap oluşturuldu: " + newUser.name, "success");
          this.render();
        });
      }

      this.openModal("auth-modal");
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
        if (this.currentRoute === "panel") this.render();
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

/* ==========================================================================
   Tek Araçlı Kişisel Taksi — Ana Uygulama Yöneticisi, Dinamik Başlık & Yönlendirme
   ========================================================================== */

(function (global) {
  const U = global.SariYolUtils;
  const D = global.SariYolData;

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
      const found = this.state.users.find((u) => u.id === this.state.currentUserId);
      return found || this.state.users[0];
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
      if (normalized === "panel" && panelTab) {
        this.activePanelTab = panelTab;
      }
      const targetHash = normalized === "panel" && this.activePanelTab
        ? `#panel/${this.activePanelTab}`
        : `#${this.currentRoute}`;
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      } else {
        this.render();
      }
      this.closeMobileMenu();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },

    parseHashAndRender() {
      const raw = (window.location.hash || "#anasayfa").replace(/^#/, "");
      const parts = raw.split("/");
      let route = parts[0] || "anasayfa";
      if (route === "hizmetler") route = "aracim";
      const validRoutes = ["anasayfa", "aracim", "ucret-hesapla", "yorumlar", "forum", "galeri", "rehber", "iletisim", "panel"];
      this.currentRoute = validRoutes.includes(route) ? route : "anasayfa";
      if (this.currentRoute === "panel" && parts[1]) {
        this.activePanelTab = parts[1];
      }
      this.render();
    },

    syncChrome() {
      const st = this.state;
      const s = st.siteSettings;
      const v = st.vehicle;
      const user = this.getCurrentUser();
      const unanswered = st.reviews.filter((r) => !r.replies || r.replies.length === 0).length;

      // Dinamik Site Başlığı (Tarayıcı Sekmesi + Header + Footer)
      const brandTitle = s.brandName || "Vahap Erol Taksi";
      const brandSub = s.brandSubtitle || "7/24 Güvenilir Tek Araç Özel Taksi";
      document.title = `${brandTitle} — ${brandSub}`;

      const hBrand = document.getElementById("header-brand-name");
      if (hBrand) hBrand.innerHTML = formatBrandHtml(brandTitle);
      const hSub = document.getElementById("header-brand-sub");
      if (hSub) hSub.textContent = brandSub;

      const fBrand = document.getElementById("footer-brand-name");
      if (fBrand) fBrand.innerHTML = formatBrandHtml(brandTitle);
      const fSub = document.getElementById("footer-brand-sub");
      if (fSub) fSub.textContent = brandSub;
      const fCopy = document.getElementById("footer-copyright");
      if (fCopy) fCopy.textContent = `© 2026 ${brandTitle} — Tüm hakları saklıdır.`;

      // Canlı Müsaitlik Durumu (Topbar)
      const stPill = document.getElementById("topbar-status-pill");
      const stText = document.getElementById("topbar-status-text");
      if (stText) stText.textContent = `${v.status} • 7/24 Hizmet`;
      if (stPill) {
        stPill.style.color = v.status === "Müsait" ? "#4ade80" : v.status === "Yolcuda" ? "#fbbf24" : "#f87171";
        const dot = stPill.querySelector(".pulse-dot");
        if (dot) {
          dot.style.background = v.status === "Müsait" ? "#22c55e" : v.status === "Yolcuda" ? "#f59e0b" : "#ef4444";
        }
      }

      // Topbar & Footer bilgileri
      const elPlate = document.getElementById("topbar-plate");
      if (elPlate) elPlate.innerHTML = `Plaka: <strong>${U.escapeHtml(v.plate || s.plate)}</strong>`;
      const elStation = document.getElementById("topbar-station");
      if (elStation) elStation.textContent = s.station;
      const elPhone = document.getElementById("topbar-phone");
      if (elPhone) {
        const span = elPhone.querySelector("span");
        if (span) span.textContent = s.phone;
        elPhone.href = "tel:+" + (s.whatsapp || "905325553434");
      }

      const fPhone = document.getElementById("footer-phone");
      if (fPhone) fPhone.textContent = s.phone;
      const fEmail = document.getElementById("footer-email");
      if (fEmail) fEmail.textContent = s.email;
      const fPlate = document.getElementById("footer-plate");
      if (fPlate) fPlate.textContent = v.plate || s.plate;
      const fAddr = document.getElementById("footer-address");
      if (fAddr) fAddr.textContent = s.address;

      // Nav sayaçları
      const rc = document.getElementById("nav-reviews-count");
      if (rc) rc.textContent = st.reviews.length;
      const fc = document.getElementById("nav-forum-count");
      if (fc) fc.textContent = st.forumTopics.length;

      // Header kullanıcı bilgisi
      const hName = document.getElementById("header-user-name");
      if (hName) hName.textContent = user.name;
      const hAvatar = document.getElementById("header-user-avatar");
      if (hAvatar) {
        hAvatar.src = user.avatar || "assets/images/driver-avatar.jpg";
        hAvatar.alt = user.name;
      }

      const pendingBadge = document.getElementById("header-pending-badge");
      if (pendingBadge) {
        pendingBadge.textContent = String(unanswered);
        pendingBadge.hidden = unanswered === 0;
      }

      // Aktif menü sınıfı
      document.querySelectorAll("[data-route]").forEach((el) => {
        if (el.classList.contains("nav-link") || el.classList.contains("mobile-nav-link") || el.id === "header-panel-btn") {
          el.classList.toggle("active", el.dataset.route === this.currentRoute);
        }
      });
    },

    render() {
      const main = document.getElementById("app-main");
      if (!main) return;

      let html = "";
      switch (this.currentRoute) {
        case "aracim":
          html = global.SariYolPages.renderServices(this);
          main.innerHTML = html;
          global.SariYolPages.bindServices(this);
          break;
        case "ucret-hesapla":
          html = global.SariYolPages.renderCalculator(this);
          main.innerHTML = html;
          global.SariYolPages.bindCalculator(this);
          break;
        case "yorumlar":
          html = global.SariYolReviews.renderReviews(this);
          main.innerHTML = html;
          global.SariYolReviews.bindReviews(this);
          break;
        case "forum":
          html = global.SariYolForum.renderForum(this);
          main.innerHTML = html;
          global.SariYolForum.bindForum(this);
          break;
        case "galeri":
          html = global.SariYolPages.renderGallery(this);
          main.innerHTML = html;
          global.SariYolPages.bindGallery(this);
          break;
        case "rehber":
          html = global.SariYolPages.renderGuide(this);
          main.innerHTML = html;
          global.SariYolPages.bindGuide(this);
          break;
        case "iletisim":
          html = global.SariYolPages.renderContact(this);
          main.innerHTML = html;
          global.SariYolPages.bindContact(this);
          break;
        case "panel":
          html = global.SariYolPanel.renderPanel(this);
          main.innerHTML = html;
          global.SariYolPanel.bindPanel(this);
          break;
        default:
          html = global.SariYolPages.renderHome(this);
          main.innerHTML = html;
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
          this.openLightbox(
            lbEl.dataset.lightboxSrc,
            lbEl.dataset.lightboxTitle || "",
            lbEl.dataset.lightboxDesc || "",
            lbEl.dataset.lightboxMeta || ""
          );
          return;
        }

        const closeBtn = e.target.closest("[data-close-modal]");
        if (closeBtn) {
          this.closeModal(closeBtn.dataset.closeModal);
          return;
        }

        if (e.target.classList.contains("modal-backdrop")) {
          e.target.hidden = true;
          return;
        }

        if (e.target.closest("[data-action='open-quick-booking']")) {
          this.openQuickBookingModal({});
          return;
        }

        if (e.target.closest("[data-action='open-auth']") || e.target.closest("#header-auth-btn")) {
          this.openAuthModal();
          return;
        }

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
        if (e.key === "Escape") {
          ["auth-modal", "booking-modal", "lightbox-modal"].forEach((id) => this.closeModal(id));
        }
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
          const drawer = document.getElementById("mobile-drawer");
          if (drawer) drawer.hidden = !drawer.hidden;
        });
      }
    },

    closeMobileMenu() {
      const drawer = document.getElementById("mobile-drawer");
      if (drawer) drawer.hidden = true;
    },

    openModal(id) {
      const el = document.getElementById(id);
      if (el) el.hidden = false;
    },

    closeModal(id) {
      const el = document.getElementById(id);
      if (el) el.hidden = true;
    },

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
          <strong class="text-sm">Hızlı Hesap Geçişi (Tek Tıkla Rol Değiştir)</strong>
          <div class="form-grid mt-1" style="gap:8px">
            ${this.state.users.map((u) => `
              <div class="card flex-between" style="padding:12px 14px;${u.id === current.id ? "border-color:var(--amber);background:var(--amber-soft)" : ""}">
                <div class="author-row">
                  ${u.avatar
                    ? `<img src="${U.escapeHtml(u.avatar)}" alt="" class="avatar-circle" style="width:38px;height:38px" />`
                    : `<div class="avatar-circle" style="width:38px;height:38px;font-size:0.85rem">${U.initials(u.name)}</div>`}
                  <div>
                    <strong class="text-sm">${U.escapeHtml(u.name)}</strong>
                    <div class="text-xs text-muted">${U.escapeHtml(u.roleLabel)} ${u.plate ? "• " + U.escapeHtml(u.plate) : ""}</div>
                  </div>
                </div>
                ${u.id === current.id
                  ? `<span class="badge badge-success">Aktif</span>`
                  : `<button type="button" class="btn btn-primary btn-sm" data-switch-user="${u.id}">Geçiş Yap</button>`}
              </div>
            `).join("")}
          </div>
        </div>

        <div class="divider"></div>

        <div>
          <strong class="text-sm">Yeni Hesap Oluştur (Kayıt Ol)</strong>
          <form id="register-user-form" class="form-grid mt-1" style="gap:12px">
            <div class="form-row-2">
              <div class="field">
                <label for="reg-name">Ad Soyad</label>
                <input id="reg-name" class="input" required placeholder="Örn: Mehmet Kaya" />
              </div>
              <div class="field">
                <label for="reg-role">Hesap Türü</label>
                <select id="reg-role" class="select">
                  <option value="member">👤 Yolcu / Üye</option>
                  <option value="admin">🚖 Taksici / Site Sahibi</option>
                </select>
              </div>
            </div>
            <div class="field">
              <label for="reg-phone">Telefon</label>
              <input id="reg-phone" class="input" placeholder="05XX XXX XX XX" />
            </div>
            <button type="submit" class="btn btn-dark btn-block">Yeni Hesabı Oluştur ve Giriş Yap</button>
          </form>
        </div>
      `;

      body.querySelectorAll("[data-switch-user]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          this.state.currentUserId = btn.dataset.switchUser;
          await this.persist();
          this.closeModal("auth-modal");
          this.toast("Aktif hesap değiştirildi: " + this.getCurrentUser().name, "success");
          this.render();
        });
      });

      const regForm = document.getElementById("register-user-form");
      if (regForm) {
        regForm.addEventListener("submit", async (e) => {
          e.preventDefault();
          const role = document.getElementById("reg-role").value;
          const roleLabel = role === "admin" ? "Taksici / Site Sahibi" : "Onaylı Yolcu";
          const newUser = {
            id: U.uid("u"),
            name: document.getElementById("reg-name").value.trim(),
            email: "",
            phone: document.getElementById("reg-phone").value.trim(),
            role,
            roleLabel,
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
          this.toast("Hoş geldiniz " + newUser.name + "! Hesabınız oluşturuldu.", "success");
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
        <div class="card mb-2" style="padding:10px 14px;background:var(--amber-soft);border-color:var(--amber-border);font-size:0.84rem">
          🚖 Araç: <strong>${U.escapeHtml(v.name)}</strong> (<span class="fleet-plate">${U.escapeHtml(v.plate)}</span>) • Durum: <strong>${U.escapeHtml(v.status)}</strong>
        </div>
        <form id="modal-booking-form" class="form-grid">
          <div class="form-row-2">
            <div class="field">
              <label for="mb-name">Ad Soyad</label>
              <input id="mb-name" class="input" required placeholder="Adınız Soyadınız" />
            </div>
            <div class="field">
              <label for="mb-phone">Telefon</label>
              <input id="mb-phone" class="input" required placeholder="05XX XXX XX XX" />
            </div>
          </div>
          <div class="field">
            <label for="mb-from">Alınacak Adres</label>
            <input id="mb-from" class="input" required value="${U.escapeHtml(p.from || "")}" placeholder="Semt, cadde, bina..." />
          </div>
          <div class="field">
            <label for="mb-to">Gidilecek Adres</label>
            <input id="mb-to" class="input" required value="${U.escapeHtml(p.to || "")}" placeholder="Hedef konum..." />
          </div>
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
            <div class="field">
              <label for="mb-pax">Yolcu Sayısı (Maks ${v.passengers})</label>
              <input id="mb-pax" type="number" min="1" max="${v.passengers}" value="1" class="input" />
            </div>
          </div>
          ${p.estimatedPrice ? `<div class="badge badge-amber" style="width:fit-content">Hesaplanan Tahmini Ücret: ${p.estimatedPrice} ₺</div>` : ""}
          <div class="field">
            <label for="mb-notes">Not (İsteğe Bağlı)</label>
            <input id="mb-notes" class="input" placeholder="Valiz, çocuk koltuğu, POS cihazı vb." />
          </div>
          <button type="submit" class="btn btn-primary btn-lg btn-block">🚖 Taksi Talebini Onayla</button>
        </form>
      `;

      const form = document.getElementById("modal-booking-form");
      form.addEventListener("submit", async (e) => {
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
        this.toast("Taksi çağrınız alındı! Panelden yönetebilirsiniz.", "success");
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
        el.style.transform = "translateX(20px)";
        el.style.transition = "0.25s ease";
        setTimeout(() => el.remove(), 260);
      }, 3600);
    }
  };

  global.SariYolApp = App;
  document.addEventListener("DOMContentLoaded", () => App.init());
})(window);

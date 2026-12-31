/* ==========================================================================
   Vahap Erol Taksi — Stüdyo Kullanıcı Paneli (Site Başlığı, Resim, Cevap, Araç)
   ========================================================================== */

(function (global) {
  const U = global.SariYolUtils;
  const D = global.SariYolData;
  const I = global.SariYolIcons;

  let reviewInboxFilter = "unanswered";
  let uploadTarget = "gallery";
  let stagedUploads = [];

  function renderLoginGate(app) {
    const s = app.state.siteSettings;
    return `
      <section class="login-gate-wrap">
        <div class="login-gate-card">
          <div class="login-emblem">${I.icon("lock", 20)}</div>
          <span class="kicker">Yönetici Oturumu</span>
          <h1 style="font-size:1.65rem">${U.escapeHtml(s.brandName)} Paneli</h1>
          <p class="text-sm muted mt-1 mb-2">Site başlığı, resim yükleme, yorum yanıtlama ve araç ayarları için kullanıcı adı ve şifrenizle giriş yapın.</p>

          <form id="panel-login-form" class="form-stack" autocomplete="on">
            <div class="login-error" id="panel-login-error" hidden></div>

            <div class="field">
              <label for="login-username">Kullanıcı Adı</label>
              <input id="login-username" name="username" class="input" required autocomplete="username" placeholder="Kullanıcı adınız" />
            </div>

            <div class="field">
              <label for="login-password">Şifre</label>
              <div class="pw-wrap">
                <input id="login-password" name="password" type="password" class="input" required autocomplete="current-password" placeholder="Şifreniz" />
                <button type="button" class="pw-toggle" id="toggle-pw-vis" aria-label="Şifreyi göster veya gizle">${I.icon("eye", 16)}</button>
              </div>
            </div>

            <label class="flex-row text-sm muted" style="cursor:pointer">
              <input type="checkbox" id="login-remember" checked />
              <span>Bu tarayıcıda oturumu açık tut</span>
            </label>

            <button type="submit" class="btn btn-ink btn-lg btn-block" id="login-submit-btn">
              ${I.icon("lock", 15)} Panele Giriş Yap
            </button>
          </form>

          <div class="divider"></div>
          <div class="flex-between text-xs muted">
            <span>Yalnızca site yöneticisi içindir</span>
            <a href="#anasayfa" data-route="anasayfa" style="color:var(--ink);font-weight:600">← Ana sayfaya dön</a>
          </div>
        </div>
      </section>
    `;
  }

  function renderPanel(app) {
    if (!app.isPanelAuthenticated()) {
      return renderLoginGate(app);
    }

    const tab = app.activePanelTab || "ozet";
    const st = app.state;
    const user = app.getCurrentUser();
    const unansweredCount = st.reviews.filter((r) => !r.replies || r.replies.length === 0).length;
    const pendingBookings = st.bookings.filter((b) => b.status === "Beklemede").length;

    const tabs = [
      { id: "ozet", icon: "layout", label: "Genel Bakış", badge: "" },
      { id: "yorumlar", icon: "message", label: "Yorumlara Cevap", badge: unansweredCount ? String(unansweredCount) : "" },
      { id: "medya", icon: "image", label: "Resim Yükleme", badge: String(st.mediaLibrary.length) },
      { id: "forum", icon: "messages", label: "Forum Yönetimi", badge: String(st.forumTopics.length) },
      { id: "rezervasyonlar", icon: "calendar", label: "Rezervasyonlar", badge: pendingBookings ? String(pendingBookings) : "" },
      { id: "ayarlar", icon: "sliders", label: "Site Başlığı & Araç", badge: "" }
    ];

    let bodyHtml = "";
    if (tab === "ozet") bodyHtml = renderOverviewTab(app);
    else if (tab === "yorumlar") bodyHtml = renderReviewsTab(app);
    else if (tab === "medya") bodyHtml = renderMediaTab(app);
    else if (tab === "forum") bodyHtml = renderForumTab(app);
    else if (tab === "rezervasyonlar") bodyHtml = renderBookingsTab(app);
    else if (tab === "ayarlar") bodyHtml = renderSettingsTab(app);

    return `
      <section class="page-head" style="padding:36px 0 28px">
        <div class="container page-head-inner">
          <div>
            <span class="kicker">Yönetim &amp; Kullanıcı Paneli</span>
            <h1 style="font-size:clamp(1.65rem,2.8vw,2.25rem)">${U.escapeHtml(st.siteSettings.brandName)} Panel</h1>
            <p>Site başlığını, aracınızın canlı durumunu, fotoğrafları, yolcu yorumlarını ve rezervasyonları buradan yönetin.</p>
          </div>
          <div class="flex-row">
            <button type="button" class="btn btn-primary btn-sm" data-panel-switch="medya">${I.icon("upload", 14)} Resim Yükle</button>
            <button type="button" class="btn btn-outline btn-sm" data-action="logout-panel">${I.icon("logOut", 14)} Çıkış Yap</button>
          </div>
        </div>
      </section>

      <section class="section-tight">
        <div class="container">
          <div class="studio-layout">
            <aside class="panel studio-sidebar">
              <div class="studio-user-head">
                ${user.avatar
                  ? `<img src="${U.escapeHtml(user.avatar)}" alt="${U.escapeHtml(user.name)}" class="studio-avatar" />`
                  : `<div class="monogram" style="width:46px;height:46px">${U.initials(user.name)}</div>`}
                <div style="min-width:0">
                  <strong style="display:block;font-size:0.92rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${U.escapeHtml(user.name)}</strong>
                  <span class="text-xs muted">${U.escapeHtml(user.roleLabel)}</span>
                </div>
              </div>
              <nav class="studio-nav" aria-label="Panel sekmeleri">
                ${tabs.map((t) => `
                  <button type="button" class="studio-tab ${tab === t.id ? "active" : ""}" data-panel-switch="${t.id}">
                    <span class="studio-tab-left">${I.icon(t.icon, 15)} ${t.label}</span>
                    ${t.badge ? `<span class="mono text-xs" style="opacity:0.85">${t.badge}</span>` : ""}
                  </button>
                `).join("")}
                <div class="divider" style="margin:6px 4px"></div>
                <button type="button" class="studio-tab" style="color:var(--red)" data-action="logout-panel">
                  <span class="studio-tab-left">${I.icon("logOut", 15)} Çıkış Yap</span>
                </button>
              </nav>
            </aside>

            <div>${bodyHtml}</div>
          </div>
        </div>
      </section>
    `;
  }

  /* ---- 1. Genel Bakış + Hızlı Site Başlığı & Müsaitlik ---- */
  function renderOverviewTab(app) {
    const st = app.state;
    const s = st.siteSettings;
    const v = st.vehicle;
    const stats = global.SariYolPages.computeReviewStats(st.reviews);
    const unanswered = st.reviews.filter((r) => !r.replies || r.replies.length === 0);
    const pendingBookings = st.bookings.filter((b) => b.status === "Beklemede");

    return `
      <!-- Hızlı Site Başlığı ve Canlı Müsaitlik -->
      <div class="panel panel-pad mb-2">
        <div class="split-2" style="align-items:start">
          <form id="quick-title-form" class="form-stack" style="gap:11px">
            <div class="flex-between">
              <strong class="text-sm">Site Başlığı &amp; Alt Başlık</strong>
              <span class="text-xs muted">Anında güncellenir</span>
            </div>
            <div class="form-row-2">
              <div class="field">
                <label for="quick-brand-input">Site Başlığı</label>
                <input id="quick-brand-input" class="input" required value="${U.escapeHtml(s.brandName)}" />
              </div>
              <div class="field">
                <label for="quick-sub-input">Alt Başlık</label>
                <input id="quick-sub-input" class="input" value="${U.escapeHtml(s.brandSubtitle || "")}" />
              </div>
            </div>
            <div>
              <button type="submit" class="btn btn-ink btn-sm">${I.icon("check", 14)} Başlığı Kaydet</button>
            </div>
          </form>

          <div class="panel-subtle" style="padding:16px">
            <div class="flex-between">
              <strong class="text-sm">Anlık Müsaitlik Durumu</strong>
              ${I.trPlate(v.plate, true)}
            </div>
            <p class="text-xs muted mt-1">Seçilen durum üst menü ve ana sayfada anında görünür.</p>
            <div class="segmented mt-2">
              <button type="button" class="seg-btn ok ${v.status === "Müsait" ? "active" : ""}" data-set-vstatus="Müsait">Müsait</button>
              <button type="button" class="seg-btn warn ${v.status === "Yolcuda" ? "active" : ""}" data-set-vstatus="Yolcuda">Yolcuda</button>
              <button type="button" class="seg-btn off ${v.status === "Mola / Kapalı" ? "active" : ""}" data-set-vstatus="Mola / Kapalı">Kapalı</button>
            </div>
          </div>
        </div>
      </div>

      <!-- KPI Şeridi -->
      <div class="kpi-strip">
        <div class="kpi-cell">
          <small>Ortalama Puan</small>
          <strong>${stats.avg}</strong>
          <small>${stats.count} değerlendirme</small>
        </div>
        <div class="kpi-cell">
          <small>Cevap Bekleyen</small>
          <strong style="color:${unanswered.length ? "var(--red)" : "var(--green)"}">${unanswered.length}</strong>
          <small>yorum</small>
        </div>
        <div class="kpi-cell">
          <small>Medya Arşivi</small>
          <strong>${st.mediaLibrary.length}</strong>
          <small>${st.gallery.length} galeri görseli</small>
        </div>
        <div class="kpi-cell">
          <small>Bekleyen Talep</small>
          <strong>${pendingBookings.length}</strong>
          <small>${st.bookings.length} toplam kayıt</small>
        </div>
      </div>

      <div class="split-2">
        <div class="panel panel-pad">
          <div class="flex-between mb-2">
            <h4>Cevap Bekleyen Yorumlar</h4>
            <button type="button" class="btn btn-ghost btn-sm" data-panel-switch="yorumlar">Tümü ${I.icon("arrowRight", 13)}</button>
          </div>
          ${unanswered.length ? `
            <div class="form-stack" style="gap:10px">
              ${unanswered.slice(0, 3).map((r) => `
                <div class="panel-subtle" style="padding:12px 14px">
                  <div class="flex-between">
                    <strong class="text-sm">${U.escapeHtml(r.authorName)}</strong>
                    ${U.renderStars(r.rating, 5, 12)}
                  </div>
                  <div class="text-xs muted mt-1">${U.escapeHtml(r.title)}</div>
                  <button type="button" class="btn btn-ink btn-sm mt-1" data-panel-switch="yorumlar">Yanıtla</button>
                </div>
              `).join("")}
            </div>
          ` : `<p class="text-sm muted">Bekleyen yorum bulunmuyor.</p>`}
        </div>

        <div class="panel panel-pad">
          <div class="flex-between mb-2">
            <h4>Son Rezervasyonlar</h4>
            <button type="button" class="btn btn-ghost btn-sm" data-panel-switch="rezervasyonlar">Tümü ${I.icon("arrowRight", 13)}</button>
          </div>
          ${st.bookings.length ? `
            <div class="form-stack" style="gap:10px">
              ${st.bookings.slice(0, 3).map((b) => `
                <div class="panel-subtle" style="padding:12px 14px">
                  <div class="flex-between">
                    <strong class="text-sm">${U.escapeHtml(b.customerName)}</strong>
                    <span class="tag-pill ${b.status === "Onaylandı" ? "tag-green" : b.status === "Beklemede" ? "tag-ochre" : ""}">${U.escapeHtml(b.status)}</span>
                  </div>
                  <div class="text-xs muted mt-1">${U.escapeHtml(b.from)} → ${U.escapeHtml(b.to)}</div>
                  <div class="mono text-xs mt-1">
                    <a href="tel:+${U.normalizeWhatsAppTR(b.phone)}" style="color:var(--ink);font-weight:600;display:inline-flex;align-items:center;gap:5px" title="Müşteriyi doğrudan ara">
                      ${I.icon("phone", 12)} ${U.escapeHtml(b.phone)}
                    </a>
                  </div>
                </div>
              `).join("")}
            </div>
          ` : `<p class="text-sm muted">Henüz rezervasyon talebi yok.</p>`}
        </div>
      </div>
    `;
  }

  /* ---- 2. Yorum Cevaplama Kutusu ---- */
  function renderReviewsTab(app) {
    const reviews = app.state.reviews;
    const unansweredCount = reviews.filter((r) => !r.replies || r.replies.length === 0).length;
    const answeredCount = reviews.length - unansweredCount;

    let list = reviews.slice();
    if (reviewInboxFilter === "unanswered") list = list.filter((r) => !r.replies || r.replies.length === 0);
    else if (reviewInboxFilter === "answered") list = list.filter((r) => r.replies && r.replies.length > 0);

    return `
      <div class="panel panel-pad mb-2">
        <div class="flex-between">
          <div>
            <h3>Yorum Yanıtlama Kutusu</h3>
            <p class="text-sm muted mt-1">Gelen değerlendirmelere tek tıkla hazır şablon veya kişisel yanıt yazın.</p>
          </div>
          <a href="#yorumlar" class="btn btn-outline btn-sm" data-route="yorumlar">Sayfayı Gör ${I.icon("arrowUpRight", 13)}</a>
        </div>
        <div class="tab-strip mt-2">
          <button type="button" class="tab-chip ${reviewInboxFilter === "unanswered" ? "active" : ""}" data-pinbox-filter="unanswered">Cevap Bekleyen (${unansweredCount})</button>
          <button type="button" class="tab-chip ${reviewInboxFilter === "all" ? "active" : ""}" data-pinbox-filter="all">Tümü (${reviews.length})</button>
          <button type="button" class="tab-chip ${reviewInboxFilter === "answered" ? "active" : ""}" data-pinbox-filter="answered">Yanıtlanan (${answeredCount})</button>
        </div>
      </div>

      <div class="form-stack" style="gap:14px">
        ${list.length ? list.map((rev) => `
          <div class="panel panel-pad">
            <div class="flex-between">
              <div class="author-row">
                <div class="monogram">${U.initials(rev.authorName)}</div>
                <div>
                  <strong>${U.escapeHtml(rev.authorName)}</strong>
                  <div class="text-xs muted">${U.escapeHtml(rev.route || "Şehir İçi")} · ${U.timeAgoTR(rev.createdAt)}</div>
                </div>
              </div>
              <div class="flex-row">
                ${U.renderStars(rev.rating, 5, 13)}
                <button type="button" class="btn btn-danger btn-sm" data-panel-del-review="${rev.id}">Sil</button>
              </div>
            </div>

            <h4 class="mt-2">${U.escapeHtml(rev.title)}</h4>
            <p class="text-sm mt-1 muted" style="white-space:pre-line">${U.escapeHtml(rev.comment)}</p>

            ${rev.replies && rev.replies.length ? `
              <div class="reply-thread mt-2">
                ${rev.replies.map((rep) => `
                  <div class="reply-block ${rep.isOfficial ? "official" : ""}">
                    <div class="flex-between">
                      <strong class="text-sm">${U.escapeHtml(rep.authorName)}</strong>
                      <div class="flex-row" style="gap:8px">
                        <span class="text-xs muted">${U.timeAgoTR(rep.createdAt)}</span>
                        <button type="button" class="btn btn-ghost btn-sm" style="color:var(--red);padding:2px 6px" data-panel-del-reply="${rev.id}:${rep.id}">Sil</button>
                      </div>
                    </div>
                    <p class="text-sm mt-1" style="white-space:pre-line">${U.escapeHtml(rep.text)}</p>
                  </div>
                `).join("")}
              </div>
            ` : ""}

            <form class="inline-composer mt-2" data-panel-reply-form="${rev.id}">
              <div class="tpl-strip">
                ${D.QUICK_REPLY_TEMPLATES.map((t, idx) => `
                  <button type="button" class="tpl-btn" data-ptpl="${idx}">Hazır yanıt ${idx + 1}</button>
                `).join("")}
              </div>
              <textarea class="textarea" name="replyText" rows="2" required placeholder="Yoruma yanıtınızı yazın..."></textarea>
              <div><button type="submit" class="btn btn-primary btn-sm">Yanıtı Yayınla</button></div>
            </form>
          </div>
        `).join("") : `<div class="panel empty-box"><h3>Bekleyen yorum yok</h3><p class="mt-1">Diğer sekmelerden yanıtlanan yorumları inceleyebilirsiniz.</p></div>`}
      </div>
    `;
  }

  /* ---- 3. Resim Yükleme Merkezi ---- */
  function renderMediaTab(app) {
    const media = app.state.mediaLibrary;

    return `
      <div class="panel panel-pad mb-2">
        <h3>Resim Yükleme Merkezi</h3>
        <p class="text-sm muted mt-1">Fotoğraf yükleyip galerinize, aracınızın fotoğraf vitrinine veya profil fotoğrafınıza doğrudan uygulayın.</p>

        <form id="panel-media-upload-form" class="form-stack mt-2">
          <div class="field">
            <label>Hedef Alan</label>
            <div class="tab-strip">
              <button type="button" class="tab-chip ${uploadTarget === "gallery" ? "active" : ""}" data-upload-target="gallery">Galeriye Ekle</button>
              <button type="button" class="tab-chip ${uploadTarget === "vehicle" ? "active" : ""}" data-upload-target="vehicle">Aracımın Fotoğraflarına Ekle</button>
              <button type="button" class="tab-chip ${uploadTarget === "avatar" ? "active" : ""}" data-upload-target="avatar">Profil Fotoğrafım Yap</button>
              <button type="button" class="tab-chip ${uploadTarget === "library" ? "active" : ""}" data-upload-target="library">Arşive Kaydet</button>
            </div>
          </div>

          <div class="dropzone" id="panel-dropzone">
            <div style="color:var(--ink-muted)">${I.icon("upload", 26)}</div>
            <strong>Görselleri buraya bırakın veya bilgisayardan seçin</strong>
            <span class="text-xs muted">JPG, PNG, WebP · Otomatik boyutlandırılır</span>
            <input id="panel-file-input" type="file" accept="image/*" ${uploadTarget === "avatar" ? "" : "multiple"} hidden />
            <button type="button" class="btn btn-ink btn-sm mt-1" id="panel-browse-files-btn">Dosya Seç</button>
          </div>

          ${stagedUploads.length ? `
            <div class="preview-strip">
              ${stagedUploads.map((item, idx) => `
                <div class="preview-thumb" style="width:104px;height:104px">
                  <img src="${item.dataUrl}" alt="${U.escapeHtml(item.name)}" />
                  <button type="button" class="preview-rm" data-rm-staged="${idx}">×</button>
                </div>
              `).join("")}
            </div>
          ` : ""}

          ${uploadTarget !== "avatar" ? `
            <div class="form-row-2">
              <div class="field">
                <label for="pm-title">Başlık</label>
                <input id="pm-title" class="input" required placeholder="Örn: Aracımın yeni fotoğrafı" />
              </div>
              <div class="field">
                <label for="pm-cat">Kategori</label>
                <select id="pm-cat" class="select">
                  <option ${uploadTarget === "vehicle" ? "selected" : ""}>Aracım</option>
                  <option>İç Mekan</option>
                  <option>Elazığ</option>
                  <option>Durak</option>
                  <option>Yolcu Kareleri</option>
                </select>
              </div>
            </div>
            ${uploadTarget === "vehicle" ? `
              <label class="flex-row text-sm" style="cursor:pointer">
                <input type="checkbox" id="pm-set-main-vehicle" checked />
                <span>Aracın ana kapak fotoğrafı olarak ayarla</span>
              </label>
            ` : ""}
            <div class="field">
              <label for="pm-desc">Açıklama</label>
              <input id="pm-desc" class="input" placeholder="İsteğe bağlı kısa açıklama" />
            </div>
          ` : ""}

          <div>
            <button type="submit" class="btn btn-primary">
              ${uploadTarget === "avatar" ? "Profil Fotoğrafını Güncelle" : uploadTarget === "vehicle" ? "Aracıma Ekle ve Kaydet" : "Fotoğrafları Yayınla"}
            </button>
          </div>
        </form>
      </div>

      <div class="panel panel-pad">
        <div class="flex-between mb-2">
          <h4>Medya Kütüphanesi (${media.length})</h4>
          <span class="text-xs muted">Tek tıkla araç kapağı, galeri veya profil yapın</span>
        </div>

        ${media.length ? `
          <div class="media-grid">
            ${media.map((m) => `
              <div class="media-card">
                <img src="${U.escapeHtml(m.dataUrl)}" alt="${U.escapeHtml(m.title)}"
                  data-lightbox-src="${U.escapeHtml(m.dataUrl)}"
                  data-lightbox-title="${U.escapeHtml(m.title)}"
                  data-lightbox-desc="${U.escapeHtml(m.uploadedBy)}"
                  data-lightbox-meta="${U.escapeHtml(m.target || 'Arşiv')}" />
                <div class="media-card-body">
                  <strong class="text-sm" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${U.escapeHtml(m.title)}</strong>
                  <div class="flex-between text-xs muted">
                    <span class="tag-pill">${U.escapeHtml(m.target || "Arşiv")}</span>
                    <span class="mono">~${m.sizeKB || 100} KB</span>
                  </div>
                  <div class="flex-row" style="gap:5px">
                    <button type="button" class="btn btn-outline btn-sm" style="flex:1;padding:5px 7px;font-size:0.72rem" data-media-to-vehicle="${m.id}">Araç Kapağı</button>
                    <button type="button" class="btn btn-outline btn-sm" style="padding:5px 7px;font-size:0.72rem" data-media-to-gallery="${m.id}" title="Galeriye ekle">${I.icon("image", 12)}</button>
                    <button type="button" class="btn btn-outline btn-sm" style="padding:5px 7px;font-size:0.72rem" data-media-to-avatar="${m.id}" title="Profil yap">${I.icon("user", 12)}</button>
                    <button type="button" class="btn btn-danger btn-sm" style="padding:5px 7px;font-size:0.72rem" data-media-del="${m.id}" title="Sil">${I.icon("trash", 12)}</button>
                  </div>
                </div>
              </div>
            `).join("")}
          </div>
        ` : `<div class="empty-box"><p>Henüz görsel yüklenmedi.</p></div>`}
      </div>
    `;
  }

  /* ---- 4. Forum Yönetimi ---- */
  function renderForumTab(app) {
    const topics = app.state.forumTopics;
    return `
      <div class="panel panel-pad mb-2">
        <div class="flex-between">
          <div>
            <h3>Forum Başlıkları</h3>
            <p class="text-sm muted mt-1">Konuları sabitleyin, yanıtlayın veya kaldırın.</p>
          </div>
          <a href="#forum" class="btn btn-ink btn-sm" data-route="forum">${I.icon("plus", 14)} Yeni Konu</a>
        </div>
      </div>

      <div class="thread-list">
        ${topics.map((t) => `
          <div class="thread-row" style="grid-template-columns:1fr auto;cursor:default">
            <div>
              <div class="flex-row" style="gap:6px;margin-bottom:5px">
                ${t.pinned ? `<span class="tag-pill tag-ink">Sabit</span>` : ""}
                <span class="tag-pill tag-ochre">${U.escapeHtml(global.SariYolPages.getCatName(t.category))}</span>
                <span class="mono text-xs muted">${(t.replies || []).length} yanıt</span>
              </div>
              <strong class="text-sm">${U.escapeHtml(t.title)}</strong>
              <div class="text-xs muted mt-1">${U.escapeHtml(t.authorName)} · ${U.timeAgoTR(t.createdAt)}</div>
            </div>
            <div class="flex-row" style="gap:6px">
              <button type="button" class="btn btn-outline btn-sm" data-panel-open-topic="${t.id}">Aç</button>
              <button type="button" class="btn btn-ghost btn-sm" data-panel-pin-topic="${t.id}">${t.pinned ? "Sabiti Kaldır" : "Sabitle"}</button>
              <button type="button" class="btn btn-danger btn-sm" data-panel-del-topic="${t.id}">Sil</button>
            </div>
          </div>
        `).join("")}
      </div>
    `;
  }

  /* ---- 5. Rezervasyonlar & Kayıp Eşya ---- */
  function renderBookingsTab(app) {
    const bookings = app.state.bookings;
    const lostItems = app.state.lostItems;

    return `
      <div class="panel panel-pad mb-2">
        <h3 class="mb-2">Rezervasyon Talepleri (${bookings.length})</h3>
        ${bookings.length ? `
          <div class="form-stack" style="gap:10px">
            ${bookings.map((b) => `
              <div class="panel-subtle" style="padding:15px 16px">
                <div class="flex-between">
                  <div>
                    <div class="flex-row" style="gap:10px">
                      <strong>${U.escapeHtml(b.customerName)}</strong>
                      <a href="tel:+${U.normalizeWhatsAppTR(b.phone)}" class="btn btn-outline btn-sm mono" style="padding:4px 10px;font-size:0.78rem" title="Müşteriyi doğrudan ara">
                        ${I.icon("phone", 13)} ${U.escapeHtml(b.phone)}
                      </a>
                    </div>
                    <div class="text-sm mt-1">${U.escapeHtml(b.from)} → <strong>${U.escapeHtml(b.to)}</strong></div>
                    <div class="text-xs muted mt-1">${U.escapeHtml(b.tripType || "Şehir İçi")} · ${b.passengers || 1} kişi · ${U.escapeHtml(b.dateTime)} ${b.estimatedPrice ? `· <span class="mono">${b.estimatedPrice} ₺</span>` : ""}</div>
                    ${b.notes ? `<div class="text-xs muted mt-1">Not: ${U.escapeHtml(b.notes)}</div>` : ""}
                  </div>
                  <span class="tag-pill ${b.status === "Onaylandı" ? "tag-green" : b.status === "Beklemede" ? "tag-ochre" : b.status === "İptal Edildi" ? "tag-red" : ""}">${U.escapeHtml(b.status)}</span>
                </div>
                <div class="flex-row mt-2">
                  <button type="button" class="btn btn-success btn-sm" data-bk-status="${b.id}:Onaylandı">${I.icon("whatsapp", 13)} Onayla &amp; WhatsApp Gönder</button>
                  <button type="button" class="btn btn-outline btn-sm" data-bk-status="${b.id}:Tamamlandı">Tamamlandı</button>
                  <button type="button" class="btn btn-danger btn-sm" data-bk-status="${b.id}:İptal Edildi">İptal</button>
                  <button type="button" class="btn btn-ghost btn-sm" style="margin-left:auto;color:var(--red)" data-bk-del="${b.id}">Sil</button>
                </div>
              </div>
            `).join("")}
          </div>
        ` : `<p class="text-sm muted">Henüz talep bulunmuyor.</p>`}
      </div>

      <div class="panel panel-pad">
        <h3 class="mb-2">Kayıp Eşya Kayıtları (${lostItems.length})</h3>
        ${lostItems.length ? `
          <div class="form-stack" style="gap:10px">
            ${lostItems.map((l) => `
              <div class="panel-subtle" style="padding:14px 16px">
                <div class="flex-between">
                  <div class="flex-row" style="gap:8px">
                    <strong>${U.escapeHtml(l.reporterName)}</strong>
                    <a href="tel:+${U.normalizeWhatsAppTR(l.phone)}" class="mono text-xs" style="color:var(--ink);font-weight:600;display:inline-flex;align-items:center;gap:4px">
                      ${I.icon("phone", 12)} ${U.escapeHtml(l.phone)}
                    </a>
                  </div>
                  <span class="tag-pill ${l.status === "Teslim Edildi" ? "tag-green" : "tag-ochre"}">${U.escapeHtml(l.status)}</span>
                </div>
                <div class="text-sm mt-1">${U.escapeHtml(l.itemDesc)}</div>
                <div class="text-xs muted mt-1">${U.escapeHtml(l.route)} · ${U.escapeHtml(l.date)}</div>
                <div class="flex-row mt-2">
                  <button type="button" class="btn btn-outline btn-sm" data-lost-status="${l.id}:Bulundu">Bulundu</button>
                  <button type="button" class="btn btn-success btn-sm" data-lost-status="${l.id}:Teslim Edildi">Teslim Edildi</button>
                  <button type="button" class="btn btn-ghost btn-sm" style="color:var(--red)" data-lost-del="${l.id}">Sil</button>
                </div>
              </div>
            `).join("")}
          </div>
        ` : `<p class="text-sm muted">Kayıp eşya bildirimi yok.</p>`}
      </div>
    `;
  }

  /* ---- 6. Site Başlığı, Tek Araç, Profil & Tarife Ayarları ---- */
  function renderSettingsTab(app) {
    const user = app.getCurrentUser();
    const s = app.state.siteSettings;
    const v = app.state.vehicle;
    const t = s.tariffs;

    return `
      <div class="form-stack" style="gap:20px">
        <div class="panel panel-pad">
          <span class="kicker">Site Kimliği</span>
          <h3 class="mb-2">Site Başlığı &amp; Slogan</h3>
          <form id="panel-brand-form" class="form-stack">
            <div class="form-row-2">
              <div class="field">
                <label for="br-name">Site Başlığı</label>
                <input id="br-name" class="input" required value="${U.escapeHtml(s.brandName)}" />
              </div>
              <div class="field">
                <label for="br-sub">Alt Başlık / Slogan</label>
                <input id="br-sub" class="input" value="${U.escapeHtml(s.brandSubtitle || "")}" />
              </div>
            </div>
            <div class="field">
              <label for="br-bio">Ana Sayfa Tanıtım Metni</label>
              <textarea id="br-bio" class="textarea" rows="2">${U.escapeHtml(s.bio || "")}</textarea>
            </div>
            <div><button type="submit" class="btn btn-primary">Site Başlığını Kaydet</button></div>
          </form>
        </div>

        <div class="panel panel-pad">
          <h3 class="mb-2">Aracımın Bilgileri (Tek Araç)</h3>
          <form id="panel-vehicle-form" class="form-stack">
            <div class="form-row-2">
              <div class="field">
                <label for="vh-name">Marka &amp; Model</label>
                <input id="vh-name" class="input" required value="${U.escapeHtml(v.name)}" />
              </div>
              <div class="field">
                <label for="vh-plate">Plaka</label>
                <input id="vh-plate" class="input mono" required value="${U.escapeHtml(v.plate)}" />
              </div>
            </div>
            <div class="form-row-3">
              <div class="field">
                <label for="vh-year">Model Yılı</label>
                <input id="vh-year" class="input mono" value="${U.escapeHtml(v.year)}" />
              </div>
              <div class="field">
                <label for="vh-fuel">Yakıt / Motor</label>
                <input id="vh-fuel" class="input" value="${U.escapeHtml(v.fuel)}" />
              </div>
              <div class="field">
                <label for="vh-status">Müsaitlik Durumu</label>
                <select id="vh-status" class="select">
                  <option ${v.status === "Müsait" ? "selected" : ""}>Müsait</option>
                  <option ${v.status === "Yolcuda" ? "selected" : ""}>Yolcuda</option>
                  <option ${v.status === "Mola / Kapalı" ? "selected" : ""}>Mola / Kapalı</option>
                </select>
              </div>
            </div>
            <div class="form-row-2">
              <div class="field">
                <label for="vh-pax">Yolcu Kapasitesi</label>
                <input id="vh-pax" type="number" min="1" max="8" class="input" value="${v.passengers}" />
              </div>
              <div class="field">
                <label for="vh-lug">Bagaj (Valiz) Sayısı</label>
                <input id="vh-lug" type="number" min="1" max="10" class="input" value="${v.luggage}" />
              </div>
            </div>
            <div class="field">
              <label for="vh-features">Donanımlar (virgülle ayırın)</label>
              <input id="vh-features" class="input" value="${U.escapeHtml((v.features || []).join(", "))}" />
            </div>
            <div class="field">
              <label for="vh-desc">Açıklama</label>
              <textarea id="vh-desc" class="textarea" rows="3">${U.escapeHtml(v.description || "")}</textarea>
            </div>
            <div class="flex-row">
              <button type="submit" class="btn btn-ink">Araç Bilgilerini Kaydet</button>
              <button type="button" class="btn btn-outline" data-panel-switch="medya">Araç Fotoğrafı Yükle</button>
            </div>
          </form>
        </div>

        <div class="panel panel-pad">
          <h3 class="mb-2">Şoför Profili, Durak &amp; Taksimetre Tarifesi</h3>
          <form id="panel-site-form" class="form-stack">
            <div class="form-row-2">
              <div class="field">
                <label for="prof-name">Şoför Adı Soyadı</label>
                <input id="prof-name" class="input" required value="${U.escapeHtml(user.name)}" />
              </div>
              <div class="field">
                <label for="st-phone">Telefon Numarası</label>
                <input id="st-phone" class="input mono" value="${U.escapeHtml(s.phone)}" />
              </div>
            </div>
            <div class="form-row-3">
              <div class="field">
                <label for="st-station">Durak Adı</label>
                <input id="st-station" class="input" value="${U.escapeHtml(s.station)}" />
              </div>
              <div class="field">
                <label for="st-email">E-Posta</label>
                <input id="st-email" class="input" value="${U.escapeHtml(s.email)}" />
              </div>
              <div class="field">
                <label for="st-exp">Tecrübe (Yıl)</label>
                <input id="st-exp" type="number" min="1" max="60" class="input mono" value="${s.experienceYears}" />
              </div>
            </div>
            <div class="field">
              <label for="st-address">Adres</label>
              <input id="st-address" class="input" value="${U.escapeHtml(s.address)}" />
            </div>

            <div class="divider"></div>
            <div class="form-row-2">
              <div class="field"><label for="tf-open">Açılış (₺)</label><input id="tf-open" type="number" step="0.5" class="input mono" value="${t.opening}" /></div>
              <div class="field"><label for="tf-km">KM Başı (₺)</label><input id="tf-km" type="number" step="0.5" class="input mono" value="${t.perKm}" /></div>
              <div class="field"><label for="tf-min">İndi-Bindi (₺)</label><input id="tf-min" type="number" step="1" class="input mono" value="${t.minFare}" /></div>
              <div class="field"><label for="tf-wait">Bekleme / dk (₺)</label><input id="tf-wait" type="number" step="0.5" class="input mono" value="${t.waitPerMin}" /></div>
            </div>

            <div><button type="submit" class="btn btn-primary">Bilgileri &amp; Tarifeyi Kaydet</button></div>
          </form>
        </div>

        <div class="panel panel-pad">
          <div class="flex-between mb-2">
            <div>
              <h3>Sık Kullanılan Güzergahlar (${(app.state.presetRoutes || []).length})</h3>
              <p class="text-sm muted mt-1">Ücret Hesaplama sayfasında tek tıkla seçilebilen hazır güzergahları ekleyin veya silin.</p>
            </div>
            <a href="#ucret-hesapla" class="btn btn-outline btn-sm" data-route="ucret-hesapla">Hesaplayıcıyı Gör</a>
          </div>

          <form id="panel-add-route-form" class="panel-subtle form-stack mb-2" style="padding:16px">
            <div class="form-row-2">
              <div class="field"><label for="pr-from">Başlangıç Noktası</label><input id="pr-from" class="input" required placeholder="Örn: Gazi Caddesi" /></div>
              <div class="field"><label for="pr-to">Varış Noktası</label><input id="pr-to" class="input" required placeholder="Örn: Elazığ Havalimanı (EZS)" /></div>
            </div>
            <div class="form-row-2">
              <div class="field"><label for="pr-km">Mesafe (km)</label><input id="pr-km" type="number" min="1" max="500" value="10" required class="input mono" /></div>
              <div class="field"><label for="pr-wait">Tahmini Bekleme (dk)</label><input id="pr-wait" type="number" min="0" max="90" value="4" required class="input mono" /></div>
            </div>
            <div><button type="submit" class="btn btn-primary btn-sm">${I.icon("plus", 14)} Yeni Güzergah Ekle</button></div>
          </form>

          ${(app.state.presetRoutes || []).length ? `
            <div class="form-stack" style="gap:8px">
              ${app.state.presetRoutes.map((r) => `
                <div class="panel-subtle flex-between" style="padding:10px 14px">
                  <div>
                    <strong class="text-sm">${U.escapeHtml(r.label)}</strong>
                    <div class="mono text-xs muted">${r.km} km · ${r.waitMin || 0} dk bekleme</div>
                  </div>
                  <button type="button" class="btn btn-danger btn-sm" data-panel-del-route="${U.escapeHtml(r.id)}">${I.icon("trash", 13)} Sil</button>
                </div>
              `).join("")}
            </div>
          ` : `<p class="text-sm muted">Henüz kayıtlı güzergah yok.</p>`}
        </div>

        <div class="panel panel-pad">
          <h3 class="mb-2">Giriş Bilgilerini Değiştir</h3>
          <p class="text-sm muted mb-2">Panel kullanıcı adınızı veya şifrenizi güncellemek için mevcut bilgilerinizi doğrulayın.</p>
          <form id="panel-auth-change-form" class="form-stack">
            <div class="form-row-2">
              <div class="field"><label for="auth-cur-user">Mevcut Kullanıcı Adı</label><input id="auth-cur-user" class="input" required /></div>
              <div class="field"><label for="auth-cur-pw">Mevcut Şifre</label><input id="auth-cur-pw" type="password" class="input" required /></div>
            </div>
            <div class="form-row-2">
              <div class="field"><label for="auth-new-user">Yeni Kullanıcı Adı</label><input id="auth-new-user" class="input" required /></div>
              <div class="field"><label for="auth-new-pw">Yeni Şifre</label><input id="auth-new-pw" type="password" class="input" required minlength="6" /></div>
            </div>
            <div><button type="submit" class="btn btn-ink btn-sm">${I.icon("key", 14)} Giriş Bilgilerini Güncelle</button></div>
          </form>
        </div>

        <div class="panel panel-pad">
          <h3 class="mb-2">Veri Yedekleme</h3>
          <p class="text-sm muted mb-2">Tüm verilerinizi JSON dosyası olarak bilgisayarınıza yedekleyebilir veya yedeği geri yükleyebilirsiniz.</p>
          <div class="flex-row">
            <button type="button" class="btn btn-outline btn-sm" id="btn-export-json">${I.icon("download", 14)} Yedeği İndir</button>
            <label class="btn btn-outline btn-sm" style="cursor:pointer">
              ${I.icon("upload", 14)} Yedek Yükle
              <input id="input-import-json" type="file" accept=".json,application/json" hidden />
            </label>
            <button type="button" class="btn btn-danger btn-sm" id="btn-reset-demo">${I.icon("refresh", 14)} Sıfırla</button>
          </div>
        </div>
      </div>
    `;
  }

  function bindPanel(app) {
    if (!app.isPanelAuthenticated()) {
      const pwInput = document.getElementById("login-password");
      const togglePw = document.getElementById("toggle-pw-vis");
      if (togglePw && pwInput) {
        togglePw.addEventListener("click", () => {
          const isHidden = pwInput.type === "password";
          pwInput.type = isHidden ? "text" : "password";
          togglePw.innerHTML = I.icon(isHidden ? "eyeOff" : "eye", 16);
        });
      }

      const loginForm = document.getElementById("panel-login-form");
      if (loginForm) {
        const userField = document.getElementById("login-username");
        if (userField) userField.focus();

        loginForm.addEventListener("submit", async (e) => {
          e.preventDefault();
          const errBox = document.getElementById("panel-login-error");
          const username = document.getElementById("login-username").value.trim();
          const password = document.getElementById("login-password").value;
          const remember = document.getElementById("login-remember").checked;
          if (errBox) errBox.hidden = true;

          const res = await app.loginPanel(username, password, remember);
          if (!res.ok) {
            if (errBox) {
              errBox.textContent = res.error;
              errBox.hidden = false;
            }
            return;
          }
          app.toast("Giriş başarılı. Hoş geldiniz.", "success");
          app.render();
        });
      }
      return;
    }

    document.querySelectorAll("[data-panel-switch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        app.activePanelTab = btn.dataset.panelSwitch;
        if (window.location.hash !== "#panel/" + app.activePanelTab) {
          history.replaceState(null, "", "#panel/" + app.activePanelTab);
        }
        app.render();
      });
    });

    const quickTitleForm = document.getElementById("quick-title-form");
    if (quickTitleForm) {
      quickTitleForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = document.getElementById("quick-brand-input").value.trim();
        if (!name) return;
        app.state.siteSettings.brandName = name;
        app.state.siteSettings.brandSubtitle = document.getElementById("quick-sub-input").value.trim();
        await app.persist();
        app.toast("Site başlığı güncellendi: " + name, "success");
        app.render();
      });
    }

    document.querySelectorAll("[data-set-vstatus]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        app.state.vehicle.status = btn.dataset.setVstatus;
        await app.persist();
        app.toast("Durum güncellendi: " + app.state.vehicle.status, "success");
        app.render();
      });
    });

    document.querySelectorAll("[data-pinbox-filter]").forEach((btn) => {
      btn.addEventListener("click", () => { reviewInboxFilter = btn.dataset.pinboxFilter; app.render(); });
    });

    document.querySelectorAll("[data-ptpl]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const form = btn.closest("form");
        const ta = form && form.querySelector("textarea[name='replyText']");
        if (ta) { ta.value = D.QUICK_REPLY_TEMPLATES[Number(btn.dataset.ptpl)] || ""; ta.focus(); }
      });
    });

    document.querySelectorAll("[data-panel-reply-form]").forEach((form) => {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const rev = app.state.reviews.find((r) => r.id === form.dataset.panelReplyForm);
        const text = form.querySelector("textarea[name='replyText']").value.trim();
        if (!rev || !text) return;
        const user = app.getCurrentUser();
        rev.replies = rev.replies || [];
        rev.replies.push({
          id: U.uid("rep"),
          authorId: user.id,
          authorName: user.name,
          authorRole: user.roleLabel,
          isOfficial: user.role === "admin" || user.role === "driver",
          text,
          createdAt: new Date().toISOString()
        });
        await app.persist();
        app.toast("Yanıt yayınlandı.", "success");
        app.render();
      });
    });

    document.querySelectorAll("[data-panel-del-reply]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const [revId, repId] = btn.dataset.panelDelReply.split(":");
        const rev = app.state.reviews.find((r) => r.id === revId);
        if (!rev) return;
        rev.replies = (rev.replies || []).filter((r) => r.id !== repId);
        await app.persist();
        app.toast("Yanıt silindi.", "success");
        app.render();
      });
    });

    document.querySelectorAll("[data-panel-del-review]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        app.state.reviews = app.state.reviews.filter((r) => r.id !== btn.dataset.panelDelReview);
        await app.persist();
        app.toast("Yorum silindi.", "success");
        app.render();
      });
    });

    document.querySelectorAll("[data-upload-target]").forEach((btn) => {
      btn.addEventListener("click", () => { uploadTarget = btn.dataset.uploadTarget; app.render(); });
    });

    const dropzone = document.getElementById("panel-dropzone");
    const fileInput = document.getElementById("panel-file-input");
    const browseBtn = document.getElementById("panel-browse-files-btn");

    async function handleFiles(fileList) {
      const files = Array.from(fileList || []);
      if (!files.length) return;
      const limit = uploadTarget === "avatar" ? 1 : 8;
      if (uploadTarget === "avatar") stagedUploads = [];
      for (const f of files.slice(0, limit)) {
        try { stagedUploads.push(await U.processImageFile(f)); }
        catch (err) { app.toast(err.message, "error"); }
      }
      app.render();
    }

    if (browseBtn && fileInput) browseBtn.addEventListener("click", (e) => { e.stopPropagation(); fileInput.click(); });
    if (dropzone && fileInput) {
      dropzone.addEventListener("click", () => fileInput.click());
      dropzone.addEventListener("dragover", (e) => { e.preventDefault(); dropzone.classList.add("dragover"); });
      dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
      dropzone.addEventListener("drop", (e) => { e.preventDefault(); dropzone.classList.remove("dragover"); handleFiles(e.dataTransfer.files); });
      fileInput.addEventListener("change", () => handleFiles(fileInput.files));
    }

    document.querySelectorAll("[data-rm-staged]").forEach((btn) => {
      btn.addEventListener("click", () => { stagedUploads.splice(Number(btn.dataset.rmStaged), 1); app.render(); });
    });

    const mediaForm = document.getElementById("panel-media-upload-form");
    if (mediaForm) {
      mediaForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!stagedUploads.length) { app.toast("Lütfen önce bir görsel seçin.", "error"); return; }
        const user = app.getCurrentUser();
        const now = new Date().toISOString();

        if (uploadTarget === "avatar") {
          const pic = stagedUploads[0];
          user.avatar = pic.dataUrl;
          app.state.mediaLibrary.unshift({ id: U.uid("med"), title: user.name + " Profil", category: "Durak", target: "Profil", dataUrl: pic.dataUrl, sizeKB: pic.sizeKB, uploadedBy: user.name, createdAt: now });
          stagedUploads = [];
          await app.persist();
          app.toast("Profil fotoğrafı güncellendi.", "success");
          app.render();
          return;
        }

        const title = document.getElementById("pm-title").value.trim();
        const cat = document.getElementById("pm-cat").value;
        const desc = (document.getElementById("pm-desc").value || "").trim();

        if (uploadTarget === "vehicle") {
          const setMain = document.getElementById("pm-set-main-vehicle") && document.getElementById("pm-set-main-vehicle").checked;
          app.state.vehicle.photos = app.state.vehicle.photos || [];
          stagedUploads.forEach((pic, idx) => {
            const itemTitle = stagedUploads.length > 1 ? `${title} (${idx + 1})` : title;
            const medId = U.uid("med");
            app.state.vehicle.photos.unshift(pic.dataUrl);
            app.state.mediaLibrary.unshift({ id: medId, title: itemTitle, category: "Aracım", target: "Araç Fotoğrafı", dataUrl: pic.dataUrl, sizeKB: pic.sizeKB, uploadedBy: user.name, createdAt: now });
            app.state.gallery.unshift({ id: U.uid("gal"), mediaId: medId, title: itemTitle, category: "Aracım", description: desc || app.state.vehicle.name, image: pic.dataUrl, uploaderName: user.name, likes: 1, createdAt: now });
          });
          if (setMain && stagedUploads[0]) app.state.vehicle.mainImage = stagedUploads[0].dataUrl;
          stagedUploads = [];
          await app.persist();
          app.toast("Araç fotoğrafları güncellendi.", "success");
          app.render();
          return;
        }

        stagedUploads.forEach((pic, idx) => {
          const itemTitle = stagedUploads.length > 1 ? `${title} (${idx + 1})` : title;
          const medId = U.uid("med");
          app.state.mediaLibrary.unshift({ id: medId, title: itemTitle, category: cat, target: uploadTarget === "gallery" ? "Galeri" : "Arşiv", dataUrl: pic.dataUrl, sizeKB: pic.sizeKB, uploadedBy: user.name, createdAt: now });
          if (uploadTarget === "gallery") {
            app.state.gallery.unshift({ id: U.uid("gal"), mediaId: medId, title: itemTitle, category: cat, description: desc, image: pic.dataUrl, uploaderName: user.name, likes: 1, createdAt: now });
          }
        });
        stagedUploads = [];
        await app.persist();
        app.toast("Görseller kaydedildi.", "success");
        app.render();
      });
    }

    document.querySelectorAll("[data-media-to-vehicle]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const m = app.state.mediaLibrary.find((x) => x.id === btn.dataset.mediaToVehicle);
        if (!m) return;
        app.state.vehicle.mainImage = m.dataUrl;
        app.state.vehicle.photos = app.state.vehicle.photos || [];
        if (!app.state.vehicle.photos.includes(m.dataUrl)) app.state.vehicle.photos.unshift(m.dataUrl);
        await app.persist();
        app.toast("Araç kapak fotoğrafı değiştirildi.", "success");
      });
    });

    document.querySelectorAll("[data-media-to-gallery]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const m = app.state.mediaLibrary.find((x) => x.id === btn.dataset.mediaToGallery);
        if (!m) return;
        const already = app.state.gallery.some((g) => g.mediaId === m.id || g.image === m.dataUrl);
        if (already) {
          app.toast("Bu görsel zaten galeride yayında.", "success");
          return;
        }
        app.state.gallery.unshift({ id: U.uid("gal"), mediaId: m.id, title: m.title, category: m.category || "Aracım", description: "", image: m.dataUrl, uploaderName: app.getCurrentUser().name, likes: 1, createdAt: new Date().toISOString() });
        await app.persist();
        app.toast("Galeriye eklendi.", "success");
        app.render();
      });
    });

    document.querySelectorAll("[data-media-to-avatar]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const m = app.state.mediaLibrary.find((x) => x.id === btn.dataset.mediaToAvatar);
        if (!m) return;
        app.getCurrentUser().avatar = m.dataUrl;
        await app.persist();
        app.toast("Profil fotoğrafı güncellendi.", "success");
        app.render();
      });
    });

    document.querySelectorAll("[data-media-del]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const medId = btn.dataset.mediaDel;
        const targetItem = app.state.mediaLibrary.find((x) => x.id === medId);
        const removedUrl = targetItem ? targetItem.dataUrl : "";

        // 1. Medya kütüphanesinden sil
        app.state.mediaLibrary = app.state.mediaLibrary.filter((x) => x.id !== medId);

        // 2. Galeriden de eşleşen tüm kayıtları sil
        app.state.gallery = (app.state.gallery || []).filter((g) => {
          if (g.mediaId && g.mediaId === medId) return false;
          if (removedUrl && g.image === removedUrl) return false;
          return true;
        });

        // 3. Araç fotoğraflarındaysa oradan da temizle
        if (removedUrl && app.state.vehicle) {
          app.state.vehicle.photos = (app.state.vehicle.photos || []).filter((src) => src !== removedUrl);
          if (app.state.vehicle.mainImage === removedUrl) {
            app.state.vehicle.mainImage = app.state.vehicle.photos[0] || "assets/images/fleet-yellow.jpg";
          }
        }

        await app.persist();
        app.toast("Görsel kütüphaneden ve galeriden kalıcı olarak silindi.", "success");
        app.render();
      });
    });

    document.querySelectorAll("[data-panel-open-topic]").forEach((btn) => {
      btn.addEventListener("click", () => { app.activeForumTopicId = btn.dataset.panelOpenTopic; app.navigate("forum"); });
    });

    document.querySelectorAll("[data-panel-pin-topic]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const t = app.state.forumTopics.find((x) => x.id === btn.dataset.panelPinTopic);
        if (t) { t.pinned = !t.pinned; await app.persist(); app.render(); }
      });
    });

    document.querySelectorAll("[data-panel-del-topic]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        app.state.forumTopics = app.state.forumTopics.filter((x) => x.id !== btn.dataset.panelDelTopic);
        await app.persist();
        app.toast("Konu silindi.", "success");
        app.render();
      });
    });

    document.querySelectorAll("[data-bk-status]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const [id, status] = btn.dataset.bkStatus.split(":");
        const bk = app.state.bookings.find((x) => x.id === id);
        if (!bk) return;
        bk.status = status;

        // Onaylanınca tarayıcı popup engeline takılmadan anında müşteriye WhatsApp mesajı aç
        if (status === "Onaylandı" && bk.phone) {
          const approvalMsg = "Talebiniz Onaylanmıştır En Kısa Sürede Size Dönüş Yapılacaktır";
          const waLink = U.whatsappUrl(bk.phone, approvalMsg);
          window.open(waLink, "_blank", "noopener,noreferrer");
        }

        await app.persist();
        app.toast(status === "Onaylandı" ? "Talep onaylandı ve müşteriye WhatsApp mesajı hazırlandı." : "Durum: " + status, "success");
        app.render();
      });
    });

    document.querySelectorAll("[data-bk-del]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        app.state.bookings = app.state.bookings.filter((x) => x.id !== btn.dataset.bkDel);
        await app.persist();
        app.render();
      });
    });

    document.querySelectorAll("[data-lost-status]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const [id, status] = btn.dataset.lostStatus.split(":");
        const item = app.state.lostItems.find((x) => x.id === id);
        if (item) { item.status = status; await app.persist(); app.render(); }
      });
    });

    document.querySelectorAll("[data-lost-del]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        app.state.lostItems = app.state.lostItems.filter((x) => x.id !== btn.dataset.lostDel);
        await app.persist();
        app.render();
      });
    });

    const brandForm = document.getElementById("panel-brand-form");
    if (brandForm) {
      brandForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = document.getElementById("br-name").value.trim();
        if (!name) return;
        app.state.siteSettings.brandName = name;
        app.state.siteSettings.brandSubtitle = document.getElementById("br-sub").value.trim();
        app.state.siteSettings.bio = document.getElementById("br-bio").value.trim();
        await app.persist();
        app.toast("Site başlığı kaydedildi: " + name, "success");
        app.render();
      });
    }

    const vehicleForm = document.getElementById("panel-vehicle-form");
    if (vehicleForm) {
      vehicleForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const v = app.state.vehicle;
        v.name = document.getElementById("vh-name").value.trim() || v.name;
        v.plate = document.getElementById("vh-plate").value.trim() || v.plate;
        v.year = document.getElementById("vh-year").value.trim() || v.year;
        v.fuel = document.getElementById("vh-fuel").value.trim() || v.fuel;
        v.status = document.getElementById("vh-status").value;
        v.passengers = Number(document.getElementById("vh-pax").value) || 4;
        v.luggage = Number(document.getElementById("vh-lug").value) || 3;
        v.features = document.getElementById("vh-features").value.split(",").map((x) => x.trim()).filter(Boolean);
        v.description = document.getElementById("vh-desc").value.trim();
        app.state.siteSettings.plate = v.plate;
        const owner = app.state.users.find((u) => u.role === "admin");
        if (owner) { owner.plate = v.plate; owner.vehicle = v.name; }
        await app.persist();
        app.toast("Araç bilgileri kaydedildi.", "success");
        app.render();
      });
    }

    const siteForm = document.getElementById("panel-site-form");
    if (siteForm) {
      siteForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const s = app.state.siteSettings;
        const user = app.getCurrentUser();
        user.name = document.getElementById("prof-name").value.trim() || user.name;
        s.phone = document.getElementById("st-phone").value.trim() || s.phone;
        s.whatsapp = U.normalizeWhatsAppTR(s.phone);
        user.phone = s.phone;
        s.station = document.getElementById("st-station").value.trim() || s.station;
        s.email = document.getElementById("st-email").value.trim() || s.email;
        s.experienceYears = Number(document.getElementById("st-exp").value) || s.experienceYears;
        s.address = document.getElementById("st-address").value.trim() || s.address;
        s.tariffs.opening = Number(document.getElementById("tf-open").value) || s.tariffs.opening;
        s.tariffs.perKm = Number(document.getElementById("tf-km").value) || s.tariffs.perKm;
        s.tariffs.minFare = Number(document.getElementById("tf-min").value) || s.tariffs.minFare;
        s.tariffs.waitPerMin = Number(document.getElementById("tf-wait").value) || s.tariffs.waitPerMin;
        await app.persist();
        app.toast("İletişim, WhatsApp numarası ve tarife güncellendi.", "success");
        app.render();
      });
    }

    const addRouteForm = document.getElementById("panel-add-route-form");
    if (addRouteForm) {
      addRouteForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const from = document.getElementById("pr-from").value.trim();
        const to = document.getElementById("pr-to").value.trim();
        const km = Math.max(1, Number(document.getElementById("pr-km").value) || 1);
        const waitMin = Math.max(0, Number(document.getElementById("pr-wait").value) || 0);
        app.state.presetRoutes = app.state.presetRoutes || [];
        app.state.presetRoutes.push({
          id: U.uid("rt"),
          label: `${from} – ${to}`,
          from,
          to,
          km,
          waitMin
        });
        await app.persist();
        app.toast("Yeni güzergah eklendi.", "success");
        app.render();
      });
    }

    document.querySelectorAll("[data-panel-del-route]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.panelDelRoute;
        app.state.presetRoutes = (app.state.presetRoutes || []).filter((r) => r.id !== id);
        await app.persist();
        app.toast("Güzergah silindi.", "success");
        app.render();
      });
    });

    const authChangeForm = document.getElementById("panel-auth-change-form");
    if (authChangeForm) {
      authChangeForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const res = await app.changePanelCredentials(
          document.getElementById("auth-cur-user").value,
          document.getElementById("auth-cur-pw").value,
          document.getElementById("auth-new-user").value,
          document.getElementById("auth-new-pw").value
        );
        if (!res.ok) {
          app.toast(res.error, "error");
          return;
        }
        authChangeForm.reset();
        app.toast("Panel kullanıcı adı ve şifresi güncellendi.", "success");
      });
    }

    const exportBtn = document.getElementById("btn-export-json");
    if (exportBtn) {
      exportBtn.addEventListener("click", () => {
        const stamp = new Date().toISOString().slice(0, 10);
        const slug = (app.state.siteSettings.brandName || "taksi").toLowerCase().replace(/[^a-z0-9]+/g, "-");
        U.exportJson(app.state, `${slug}-yedek-${stamp}.json`);
        app.toast("Yedek indirildi.", "success");
      });
    }

    const importInput = document.getElementById("input-import-json");
    if (importInput) {
      importInput.addEventListener("change", async () => {
        if (!importInput.files || !importInput.files[0]) return;
        try {
          app.state = await U.importJsonFile(importInput.files[0]);
          await app.persist();
          app.toast("Yedek yüklendi.", "success");
          app.render();
        } catch (err) {
          app.toast(err.message, "error");
        }
      });
    }

    const resetBtn = document.getElementById("btn-reset-demo");
    if (resetBtn) {
      resetBtn.addEventListener("click", async () => {
        if (!window.confirm("Tüm veriler başlangıç durumuna sıfırlansın mı?")) return;
        await U.clearState();
        app.state = D.createDefaultState();
        await app.persist();
        app.toast("Veriler sıfırlandı.", "success");
        app.render();
      });
    }
  }

  global.SariYolPanel = { renderPanel, bindPanel };
})(window);

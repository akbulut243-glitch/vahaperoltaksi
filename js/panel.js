/* ==========================================================================
   Tek Araçlı Kişisel Taksi — Kullanıcı Paneli (Site Başlığı, Resim, Cevap, Forum, Araç)
   ========================================================================== */

(function (global) {
  const U = global.SariYolUtils;
  const D = global.SariYolData;

  let reviewInboxFilter = "unanswered"; // unanswered, all, answered
  let uploadTarget = "gallery"; // gallery, vehicle, avatar, library
  let stagedUploads = [];

  function renderPanel(app) {
    const tab = app.activePanelTab || "ozet";
    const st = app.state;
    const user = app.getCurrentUser();
    const unansweredCount = st.reviews.filter((r) => !r.replies || r.replies.length === 0).length;
    const pendingBookings = st.bookings.filter((b) => b.status === "Beklemede").length;

    const tabs = [
      { id: "ozet", label: "📊 Genel Bakış & Site Başlığı", badge: "" },
      { id: "yorumlar", label: "💬 Yorumlara Cevap Yaz", badge: unansweredCount ? String(unansweredCount) : "" },
      { id: "medya", label: "📸 Resim Yükleme Merkezi", badge: String(st.mediaLibrary.length) },
      { id: "forum", label: "🗣️ Forum Yönetimi", badge: String(st.forumTopics.length) },
      { id: "rezervasyonlar", label: "🚖 Rezervasyon & Kayıp Eşya", badge: pendingBookings ? String(pendingBookings) : "" },
      { id: "ayarlar", label: "⚙️ Site Başlığı, Araç & Tarife", badge: "" }
    ];

    let tabContent = "";
    if (tab === "ozet") tabContent = renderOverviewTab(app);
    else if (tab === "yorumlar") tabContent = renderReviewsTab(app);
    else if (tab === "medya") tabContent = renderMediaTab(app);
    else if (tab === "forum") tabContent = renderForumTab(app);
    else if (tab === "rezervasyonlar") tabContent = renderBookingsTab(app);
    else if (tab === "ayarlar") tabContent = renderSettingsTab(app);

    return `
      <section class="page-hero" style="padding:34px 0">
        <div class="container page-hero-inner">
          <div>
            <span class="eyebrow">Kullanıcı &amp; Şoför Kontrol Paneli</span>
            <h1>Hoş Geldiniz, ${U.escapeHtml(user.name)}</h1>
            <p>Site başlığını değiştirin, aracınızın fotoğraflarını yükleyin, yolcu yorumlarına anında cevap yazın ve tüm talepleri yönetin.</p>
          </div>
          <div class="flex-gap">
            <button type="button" class="btn btn-primary btn-sm" data-panel-switch="medya">📸 Resim Yükle</button>
            <button type="button" class="btn btn-outline btn-sm" style="color:#fff;border-color:rgba(255,255,255,0.35)" data-panel-switch="ayarlar">🏷️ Site Başlığı &amp; Araç</button>
            <button type="button" class="btn btn-outline btn-sm" style="color:#fff;border-color:rgba(255,255,255,0.35)" data-action="open-auth">👤 Hesap Değiştir</button>
          </div>
        </div>
      </section>

      <section class="section-sm">
        <div class="container">
          <div class="panel-layout">
            <aside class="card panel-sidebar">
              <div class="panel-user-card">
                ${user.avatar
                  ? `<img src="${U.escapeHtml(user.avatar)}" alt="${U.escapeHtml(user.name)}" class="panel-user-avatar" />`
                  : `<div class="avatar-circle" style="width:58px;height:58px;font-size:1.2rem">${U.initials(user.name)}</div>`}
                <div style="min-width:0">
                  <strong style="display:block;font-size:1rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${U.escapeHtml(user.name)}</strong>
                  <span class="badge badge-amber mt-1">${U.escapeHtml(user.roleLabel)}</span>
                  <div class="text-xs mt-1" style="color:#cbd5e1">Plaka: ${U.escapeHtml(st.vehicle.plate)}</div>
                </div>
              </div>
              <nav class="panel-nav" aria-label="Panel sekmeleri">
                ${tabs.map((t) => `
                  <button type="button" class="panel-tab-btn ${tab === t.id ? "active" : ""}" data-panel-switch="${t.id}">
                    <span>${t.label}</span>
                    ${t.badge ? `<span class="badge ${tab === t.id ? "badge-dark" : (t.id === "yorumlar" || t.id === "rezervasyonlar" ? "badge-danger" : "badge-muted")}">${t.badge}</span>` : ""}
                  </button>
                `).join("")}
              </nav>
            </aside>

            <div class="panel-content">
              ${tabContent}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  /* ---- Sekme 1: Genel Bakış + Hızlı Site Başlığı & Canlı Durum ---- */
  function renderOverviewTab(app) {
    const st = app.state;
    const s = st.siteSettings;
    const v = st.vehicle;
    const stats = global.SariYolPages.computeReviewStats(st.reviews);
    const unanswered = st.reviews.filter((r) => !r.replies || r.replies.length === 0);
    const pendingBookings = st.bookings.filter((b) => b.status === "Beklemede");

    return `
      <!-- Hızlı Site Başlığı & Canlı Müsaitlik Kartı -->
      <div class="card card-pad mb-2" style="border:2px solid var(--amber)">
        <div class="grid-2" style="align-items:center">
          <form id="quick-title-form" class="form-grid" style="gap:10px">
            <div>
              <span class="eyebrow" style="margin-bottom:6px">🏷️ Site Başlığını Anında Değiştir</span>
              <h3 style="font-size:1.15rem">Web Sitenizin Başlığı &amp; Sloganı</h3>
            </div>
            <div class="form-row-2">
              <div class="field">
                <label for="quick-brand-input">Site Başlığı</label>
                <input id="quick-brand-input" class="input" required value="${U.escapeHtml(s.brandName)}" placeholder="Örn: Ahmet Usta Taksi" />
              </div>
              <div class="field">
                <label for="quick-sub-input">Alt Başlık / Slogan</label>
                <input id="quick-sub-input" class="input" value="${U.escapeHtml(s.brandSubtitle || "")}" placeholder="Örn: 7/24 Özel Sarı Taksi" />
              </div>
            </div>
            <div>
              <button type="submit" class="btn btn-primary btn-sm">✓ Site Başlığını Kaydet ve Uygula</button>
            </div>
          </form>

          <div class="card" style="padding:16px;background:var(--surface-alt)">
            <strong class="text-sm">🚦 Aracımın Canlı Müsaitlik Durumu</strong>
            <p class="text-xs text-muted mt-1">Seçtiğiniz durum anında üst şeritte ve ana sayfada yolculara gösterilir.</p>
            <div class="flex-gap mt-2">
              <button type="button" class="btn btn-sm ${v.status === "Müsait" ? "btn-success" : "btn-outline"}" data-set-vstatus="Müsait">🟢 Müsait</button>
              <button type="button" class="btn btn-sm ${v.status === "Yolcuda" ? "btn-primary" : "btn-outline"}" data-set-vstatus="Yolcuda">🟡 Yolcuda</button>
              <button type="button" class="btn btn-sm ${v.status === "Mola / Kapalı" ? "btn-danger" : "btn-outline"}" data-set-vstatus="Mola / Kapalı">🔴 Mola / Kapalı</button>
            </div>
            <div class="text-xs text-muted mt-2">Araç: <strong>${U.escapeHtml(v.name)}</strong> (${U.escapeHtml(v.plate)})</div>
          </div>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="card kpi-card">
          <span class="kpi-label">Ortalama Puan</span>
          <span class="kpi-val">${stats.avg} ★</span>
          <span class="text-xs text-muted">${stats.count} toplam yorum</span>
        </div>
        <div class="card kpi-card" style="${unanswered.length ? "border-color:rgba(220,38,38,0.35)" : ""}">
          <span class="kpi-label">Cevap Bekleyen Yorum</span>
          <span class="kpi-val" style="color:${unanswered.length ? "var(--danger)" : "var(--success)"}">${unanswered.length}</span>
          <span class="text-xs text-muted">Hemen yanıtlayabilirsiniz</span>
        </div>
        <div class="card kpi-card">
          <span class="kpi-label">Yüklenen Görseller</span>
          <span class="kpi-val">${st.mediaLibrary.length}</span>
          <span class="text-xs text-muted">${st.gallery.length} galeri • ${(v.photos || []).length} araç foto</span>
        </div>
        <div class="card kpi-card">
          <span class="kpi-label">Bekleyen Rezervasyon</span>
          <span class="kpi-val">${pendingBookings.length}</span>
          <span class="text-xs text-muted">Toplam ${st.bookings.length} kayıt</span>
        </div>
      </div>

      <div class="card card-pad mb-2">
        <h3 class="mb-2">⚡ Hızlı Panel İşlemleri</h3>
        <div class="grid-4">
          <button type="button" class="btn btn-primary" data-panel-switch="medya">📸 Resim Yükle</button>
          <button type="button" class="btn btn-dark" data-panel-switch="yorumlar">💬 Yorum Cevapla (${unanswered.length})</button>
          <button type="button" class="btn btn-outline" data-panel-switch="forum">🗣️ Forumu Yönet</button>
          <button type="button" class="btn btn-outline" data-panel-switch="ayarlar">🚖 Araç &amp; Tarife Ayarı</button>
        </div>
      </div>

      <div class="grid-2">
        <div class="card card-pad">
          <div class="flex-between mb-2">
            <h4>⏳ Cevap Bekleyen Yorumlar</h4>
            <button type="button" class="btn btn-ghost btn-sm" data-panel-switch="yorumlar">Tümüne Git →</button>
          </div>
          ${unanswered.length ? `
            <div class="form-grid" style="gap:10px">
              ${unanswered.slice(0, 3).map((r) => `
                <div class="card" style="padding:12px 14px;background:var(--surface-alt)">
                  <div class="flex-between">
                    <strong>${U.escapeHtml(r.authorName)}</strong>
                    ${U.renderStars(r.rating)}
                  </div>
                  <div class="text-xs mt-1">${U.escapeHtml(r.title)}</div>
                  <button type="button" class="btn btn-primary btn-sm mt-1" data-panel-switch="yorumlar">Cevap Yaz →</button>
                </div>
              `).join("")}
            </div>
          ` : `<p class="text-sm text-muted">Harika! Tüm yolcu yorumlarına cevap verildi.</p>`}
        </div>

        <div class="card card-pad">
          <div class="flex-between mb-2">
            <h4>🚖 Son Rezervasyon Talepleri</h4>
            <button type="button" class="btn btn-ghost btn-sm" data-panel-switch="rezervasyonlar">Tümüne Git →</button>
          </div>
          ${st.bookings.length ? `
            <div class="form-grid" style="gap:10px">
              ${st.bookings.slice(0, 3).map((b) => `
                <div class="card" style="padding:12px 14px;background:var(--surface-alt)">
                  <div class="flex-between">
                    <strong>${U.escapeHtml(b.customerName)}</strong>
                    <span class="badge ${b.status === "Onaylandı" ? "badge-success" : b.status === "Beklemede" ? "badge-amber" : "badge-muted"}">${U.escapeHtml(b.status)}</span>
                  </div>
                  <div class="text-xs text-muted mt-1">${U.escapeHtml(b.from)} → ${U.escapeHtml(b.to)}</div>
                  <div class="text-xs text-muted">${U.escapeHtml(b.tripType || "Şehir İçi")} • ${U.escapeHtml(b.phone)}</div>
                </div>
              `).join("")}
            </div>
          ` : `<p class="text-sm text-muted">Henüz rezervasyon talebi bulunmuyor.</p>`}
        </div>
      </div>
    `;
  }

  /* ---- Sekme 2: Yorumlara Cevap Yazma Kutusu ---- */
  function renderReviewsTab(app) {
    const reviews = app.state.reviews;
    const unansweredCount = reviews.filter((r) => !r.replies || r.replies.length === 0).length;
    const answeredCount = reviews.length - unansweredCount;

    let list = reviews.slice();
    if (reviewInboxFilter === "unanswered") list = list.filter((r) => !r.replies || r.replies.length === 0);
    else if (reviewInboxFilter === "answered") list = list.filter((r) => r.replies && r.replies.length > 0);

    return `
      <div class="card card-pad mb-2">
        <div class="flex-between">
          <div>
            <h3>💬 Yorum Yönetimi &amp; Cevap Yazma Merkezi</h3>
            <p class="text-sm text-muted mt-1">Yolculardan gelen tüm değerlendirmelere hazır şablonlarla veya kendi sözlerinizle anında cevap yazın.</p>
          </div>
          <a href="#yorumlar" class="btn btn-outline btn-sm" data-route="yorumlar">Yorumlar Sayfasını Gör →</a>
        </div>
        <div class="filter-bar mt-2">
          <button type="button" class="pill-btn ${reviewInboxFilter === "unanswered" ? "active" : ""}" data-pinbox-filter="unanswered">⏳ Cevap Bekleyenler (${unansweredCount})</button>
          <button type="button" class="pill-btn ${reviewInboxFilter === "all" ? "active" : ""}" data-pinbox-filter="all">📋 Tüm Yorumlar (${reviews.length})</button>
          <button type="button" class="pill-btn ${reviewInboxFilter === "answered" ? "active" : ""}" data-pinbox-filter="answered">✅ Yanıtlananlar (${answeredCount})</button>
        </div>
      </div>

      <div class="form-grid" style="gap:16px">
        ${list.length ? list.map((rev) => `
          <div class="card card-pad">
            <div class="flex-between">
              <div class="author-row">
                <div class="avatar-circle">${U.initials(rev.authorName)}</div>
                <div>
                  <strong>${U.escapeHtml(rev.authorName)}</strong>
                  <div class="text-xs text-muted">${U.escapeHtml(rev.route || "Şehir İçi")} • ${U.escapeHtml(rev.tripType || "Şehir İçi")} • ${U.timeAgoTR(rev.createdAt)}</div>
                </div>
              </div>
              <div class="flex-gap">
                ${U.renderStars(rev.rating)}
                <button type="button" class="btn btn-danger btn-sm" data-panel-del-review="${rev.id}">Sil</button>
              </div>
            </div>

            <h4 class="mt-2">${U.escapeHtml(rev.title)}</h4>
            <p class="text-sm mt-1" style="white-space:pre-line">${U.escapeHtml(rev.comment)}</p>

            ${rev.photos && rev.photos.length ? `
              <div class="review-photos mt-1">
                ${rev.photos.map((src) => `
                  <img src="${U.escapeHtml(src)}" alt="Yorum görseli" class="review-photo-thumb"
                    data-lightbox-src="${U.escapeHtml(src)}" data-lightbox-title="${U.escapeHtml(rev.title)}" data-lightbox-desc="${U.escapeHtml(rev.authorName)}" data-lightbox-meta="Yorum" />
                `).join("")}
              </div>
            ` : ""}

            ${rev.replies && rev.replies.length ? `
              <div class="review-replies-list mt-2">
                ${rev.replies.map((rep) => `
                  <div class="review-reply-box ${rep.isOfficial ? "official" : ""}">
                    <div class="flex-between">
                      <strong>🚖 ${U.escapeHtml(rep.authorName)} <span class="badge badge-dark">${U.escapeHtml(rep.authorRole)}</span></strong>
                      <div class="flex-gap" style="gap:6px">
                        <span class="text-xs text-muted">${U.timeAgoTR(rep.createdAt)}</span>
                        <button type="button" class="btn btn-ghost btn-sm" style="color:var(--danger);padding:2px 8px" data-panel-del-reply="${rev.id}:${rep.id}">Yanıtı Sil</button>
                      </div>
                    </div>
                    <p class="text-sm mt-1" style="white-space:pre-line">${U.escapeHtml(rep.text)}</p>
                  </div>
                `).join("")}
              </div>
            ` : ""}

            <form class="inline-reply-form mt-2" data-panel-reply-form="${rev.id}">
              <label class="text-xs" style="font-weight:700">✍️ ${rev.replies && rev.replies.length ? "Ek Cevap Yaz:" : "Bu Yoruma Cevap Yaz:"}</label>
              <div class="quick-replies">
                ${D.QUICK_REPLY_TEMPLATES.map((t, idx) => `
                  <button type="button" class="quick-reply-chip" data-ptpl="${idx}">⚡ Şablon #${idx + 1}</button>
                `).join("")}
              </div>
              <textarea class="textarea" name="replyText" rows="2" required placeholder="Cevabınızı buraya yazın..."></textarea>
              <div>
                <button type="submit" class="btn btn-primary btn-sm">Cevabı Gönder ve Yayınla</button>
              </div>
            </form>
          </div>
        `).join("") : `
          <div class="card empty-state">
            <h3>Bu listede yorum yok 🎉</h3>
            <p>Tüm bekleyen yorumları yanıtladınız veya farklı bir filtre seçebilirsiniz.</p>
          </div>
        `}
      </div>
    `;
  }

  /* ---- Sekme 3: Resim Yükleme & Medya Merkezi (Tek Araç) ---- */
  function renderMediaTab(app) {
    const media = app.state.mediaLibrary;

    return `
      <div class="card card-pad mb-2">
        <h3>📸 Resim Yükleme Merkezi</h3>
        <p class="text-sm text-muted mt-1">Bilgisayarınızdan veya telefonunuzdan tekli ya da çoklu fotoğraf yükleyin; galerinize, aracınızın fotoğraf vitrinine veya profil fotoğrafınıza ekleyin.</p>

        <form id="panel-media-upload-form" class="form-grid mt-2">
          <div class="field">
            <label>Yüklenen Fotoğraf Nereye Eklensin?</label>
            <div class="filter-bar">
              <button type="button" class="pill-btn ${uploadTarget === "gallery" ? "active" : ""}" data-upload-target="gallery">🖼️ Galeriye Ekle</button>
              <button type="button" class="pill-btn ${uploadTarget === "vehicle" ? "active" : ""}" data-upload-target="vehicle">🚖 Aracımın Fotoğraflarına Ekle</button>
              <button type="button" class="pill-btn ${uploadTarget === "avatar" ? "active" : ""}" data-upload-target="avatar">👤 Profil Fotoğrafım Yap</button>
              <button type="button" class="pill-btn ${uploadTarget === "library" ? "active" : ""}" data-upload-target="library">🗂️ Sadece Arşive Kaydet</button>
            </div>
          </div>

          <div class="upload-dropzone" id="panel-dropzone">
            <div style="font-size:2.1rem">📤</div>
            <strong>Fotoğrafları buraya sürükleyip bırakın veya tıklayarak seçin</strong>
            <span class="text-xs text-muted">JPG, PNG, WebP desteklenir • Otomatik optimize edilerek güvenle kaydedilir</span>
            <input id="panel-file-input" type="file" accept="image/*" ${uploadTarget === "avatar" ? "" : "multiple"} hidden />
            <button type="button" class="btn btn-primary btn-sm mt-1" id="panel-browse-files-btn">Bilgisayardan Resim Seç</button>
          </div>

          ${stagedUploads.length ? `
            <div>
              <strong class="text-sm">Yüklenmeye Hazır Görseller (${stagedUploads.length} adet):</strong>
              <div class="upload-preview-grid">
                ${stagedUploads.map((item, idx) => `
                  <div class="upload-preview-item" style="width:110px;height:110px">
                    <img src="${item.dataUrl}" alt="${U.escapeHtml(item.name)}" />
                    <button type="button" class="upload-remove-btn" data-rm-staged="${idx}" title="Kaldır">×</button>
                  </div>
                `).join("")}
              </div>
            </div>
          ` : ""}

          ${uploadTarget !== "avatar" ? `
            <div class="form-row-2">
              <div class="field">
                <label for="pm-title">Görsel Başlığı</label>
                <input id="pm-title" class="input" required placeholder="${uploadTarget === "vehicle" ? "Örn: Aracımın Yeni Ön Görünümü" : "Örn: Beşiktaş Sahil Akşam Nöbeti"}" />
              </div>
              <div class="field">
                <label for="pm-cat">Kategori</label>
                <select id="pm-cat" class="select">
                  <option ${uploadTarget === "vehicle" ? "selected" : ""}>Aracım</option>
                  <option>İç Mekan</option>
                  <option>Şehir &amp; İstanbul</option>
                  <option>Şoför &amp; Durak</option>
                  <option>Yolcu Kareleri</option>
                </select>
              </div>
            </div>

            ${uploadTarget === "vehicle" ? `
              <label style="display:flex;align-items:center;gap:8px;font-size:0.88rem;font-weight:700;cursor:pointer">
                <input type="checkbox" id="pm-set-main-vehicle" checked />
                <span>İlk fotoğrafı aracımın ana kapak fotoğrafı yap (Ana sayfa ve Aracım sayfasında öne çıkar)</span>
              </label>
            ` : ""}

            <div class="field">
              <label for="pm-desc">Açıklama</label>
              <input id="pm-desc" class="input" placeholder="Fotoğraf hakkında kısa bilgi..." />
            </div>
          ` : ""}

          <div>
            <button type="submit" class="btn btn-primary btn-lg">
              ${uploadTarget === "avatar" ? "✅ Profil Fotoğrafımı Güncelle" : uploadTarget === "vehicle" ? "🚖 Aracımın Fotoğraflarına Ekle" : "📤 Fotoğrafları Yayınla"}
            </button>
          </div>
        </form>
      </div>

      <div class="card card-pad">
        <div class="flex-between mb-2">
          <h4>🗂️ Medya Kütüphanesi (${media.length} Görsel)</h4>
          <span class="text-xs text-muted">Herhangi bir görseli araç kapağı, galeri veya profil fotoğrafı yapabilirsiniz</span>
        </div>

        ${media.length ? `
          <div class="media-grid">
            ${media.map((m) => `
              <div class="card media-item">
                <img src="${U.escapeHtml(m.dataUrl)}" alt="${U.escapeHtml(m.title)}"
                  data-lightbox-src="${U.escapeHtml(m.dataUrl)}"
                  data-lightbox-title="${U.escapeHtml(m.title)}"
                  data-lightbox-desc="${U.escapeHtml('Yükleyen: ' + m.uploadedBy + ' • ~' + (m.sizeKB || 120) + ' KB')}"
                  data-lightbox-meta="${U.escapeHtml(m.target || 'Medya')}" />
                <div class="media-item-body">
                  <strong class="text-sm" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${U.escapeHtml(m.title)}</strong>
                  <div class="flex-between text-xs text-muted">
                    <span class="badge badge-muted">${U.escapeHtml(m.target || "Arşiv")}</span>
                    <span>~${m.sizeKB || 100} KB</span>
                  </div>
                  <div class="flex-gap" style="gap:5px">
                    <button type="button" class="btn btn-outline btn-sm" style="flex:1;padding:5px 7px;font-size:0.72rem" data-media-to-vehicle="${m.id}" title="Aracımın ana kapak fotoğrafı yap">🚖 Araç Kapağı</button>
                    <button type="button" class="btn btn-outline btn-sm" style="padding:5px 7px;font-size:0.72rem" data-media-to-gallery="${m.id}" title="Galeriye ekle">🖼️</button>
                    <button type="button" class="btn btn-outline btn-sm" style="padding:5px 7px;font-size:0.72rem" data-media-to-avatar="${m.id}" title="Profil fotoğrafı yap">👤</button>
                    <button type="button" class="btn btn-danger btn-sm" style="padding:5px 7px;font-size:0.72rem" data-media-del="${m.id}" title="Sil">🗑️</button>
                  </div>
                </div>
              </div>
            `).join("")}
          </div>
        ` : `<div class="empty-state"><p>Henüz yüklenen görsel yok.</p></div>`}
      </div>
    `;
  }

  /* ---- Sekme 4: Forum Yönetimi ---- */
  function renderForumTab(app) {
    const topics = app.state.forumTopics;
    return `
      <div class="card card-pad mb-2">
        <div class="flex-between">
          <div>
            <h3>🗣️ Forum Konuları Yönetimi</h3>
            <p class="text-sm text-muted mt-1">Forum başlıklarını sabitleyin, yanıtlayın veya gereksiz konuları kaldırın.</p>
          </div>
          <a href="#forum" class="btn btn-primary btn-sm" data-route="forum">➕ Yeni Konu Aç / Foruma Git</a>
        </div>
      </div>

      <div class="form-grid" style="gap:12px">
        ${topics.map((t) => `
          <div class="card card-pad" style="padding:18px 20px">
            <div class="flex-between">
              <div class="flex-gap" style="gap:7px">
                ${t.pinned ? `<span class="badge badge-dark">📌 Sabit</span>` : ""}
                <span class="badge badge-amber">${U.escapeHtml(global.SariYolPages.getCatName(t.category))}</span>
                <span class="text-xs text-muted">💬 ${(t.replies || []).length} yanıt • 👍 ${t.likes || 0}</span>
              </div>
              <div class="flex-gap" style="gap:6px">
                <button type="button" class="btn btn-outline btn-sm" data-panel-open-topic="${t.id}">Aç &amp; Cevapla</button>
                <button type="button" class="btn btn-ghost btn-sm" data-panel-pin-topic="${t.id}">${t.pinned ? "Sabiti Kaldır" : "📌 Sabitle"}</button>
                <button type="button" class="btn btn-danger btn-sm" data-panel-del-topic="${t.id}">Sil</button>
              </div>
            </div>
            <h4 class="mt-1">${U.escapeHtml(t.title)}</h4>
            <div class="text-xs text-muted mt-1">Yazar: ${U.escapeHtml(t.authorName)} • ${U.timeAgoTR(t.createdAt)}</div>
          </div>
        `).join("")}
      </div>
    `;
  }

  /* ---- Sekme 5: Rezervasyonlar & Kayıp Eşya ---- */
  function renderBookingsTab(app) {
    const bookings = app.state.bookings;
    const lostItems = app.state.lostItems;

    return `
      <div class="card card-pad mb-2">
        <h3 class="mb-2">🚖 Gelen Taksi Rezervasyonları (${bookings.length})</h3>
        ${bookings.length ? `
          <div class="form-grid" style="gap:12px">
            ${bookings.map((b) => `
              <div class="card" style="padding:16px;background:var(--surface-alt)">
                <div class="flex-between">
                  <div>
                    <strong>${U.escapeHtml(b.customerName)}</strong> • <span class="text-sm">${U.escapeHtml(b.phone)}</span>
                    <div class="text-sm mt-1">📍 <strong>${U.escapeHtml(b.from)}</strong> → <strong>${U.escapeHtml(b.to)}</strong></div>
                    <div class="text-xs text-muted mt-1">
                      ${U.escapeHtml(b.tripType || "Şehir İçi")} • ${b.passengers || 1} Yolcu • Tarih: ${U.escapeHtml(b.dateTime)}
                      ${b.estimatedPrice ? ` • Tahmini: <strong>${b.estimatedPrice} ₺</strong>` : ""}
                    </div>
                    ${b.notes ? `<div class="text-xs mt-1">📝 Not: ${U.escapeHtml(b.notes)}</div>` : ""}
                  </div>
                  <span class="badge ${b.status === "Onaylandı" ? "badge-success" : b.status === "Beklemede" ? "badge-amber" : b.status === "İptal Edildi" ? "badge-danger" : "badge-info"}">${U.escapeHtml(b.status)}</span>
                </div>
                <div class="flex-gap mt-2">
                  <button type="button" class="btn btn-success btn-sm" data-bk-status="${b.id}:Onaylandı">✓ Onayla</button>
                  <button type="button" class="btn btn-outline btn-sm" data-bk-status="${b.id}:Tamamlandı">🏁 Tamamlandı</button>
                  <button type="button" class="btn btn-danger btn-sm" data-bk-status="${b.id}:İptal Edildi">✕ İptal Et</button>
                  <button type="button" class="btn btn-ghost btn-sm" style="margin-left:auto;color:var(--danger)" data-bk-del="${b.id}">Sil</button>
                </div>
              </div>
            `).join("")}
          </div>
        ` : `<p class="text-sm text-muted">Henüz rezervasyon talebi yok.</p>`}
      </div>

      <div class="card card-pad">
        <h3 class="mb-2">🎒 Kayıp Eşya Bildirimleri (${lostItems.length})</h3>
        ${lostItems.length ? `
          <div class="form-grid" style="gap:10px">
            ${lostItems.map((l) => `
              <div class="card" style="padding:14px 16px;background:var(--surface-alt)">
                <div class="flex-between">
                  <strong>${U.escapeHtml(l.reporterName)} (${U.escapeHtml(l.phone)})</strong>
                  <span class="badge ${l.status.includes("Teslim Edildi") ? "badge-success" : "badge-amber"}">${U.escapeHtml(l.status)}</span>
                </div>
                <div class="text-sm mt-1">${U.escapeHtml(l.itemDesc)}</div>
                <div class="text-xs text-muted mt-1">Güzergah: ${U.escapeHtml(l.route)} • Tarih: ${U.escapeHtml(l.date)}</div>
                <div class="flex-gap mt-2">
                  <button type="button" class="btn btn-outline btn-sm" data-lost-status="${l.id}:Bulundu & Teslim Bekliyor">Bulundu İşaretle</button>
                  <button type="button" class="btn btn-success btn-sm" data-lost-status="${l.id}:Teslim Edildi">✓ Teslim Edildi</button>
                  <button type="button" class="btn btn-ghost btn-sm" style="color:var(--danger)" data-lost-del="${l.id}">Sil</button>
                </div>
              </div>
            `).join("")}
          </div>
        ` : `<p class="text-sm text-muted">Kayıp eşya bildirimi bulunmuyor.</p>`}
      </div>
    `;
  }

  /* ---- Sekme 6: Site Başlığı, Tek Araç Bilgileri, Profil & Tarife Ayarları ---- */
  function renderSettingsTab(app) {
    const user = app.getCurrentUser();
    const s = app.state.siteSettings;
    const v = app.state.vehicle;
    const t = s.tariffs;

    return `
      <div class="form-grid" style="gap:20px">
        <!-- 1. Site Başlığı & Marka -->
        <div class="card card-pad" style="border:2px solid var(--amber)">
          <span class="eyebrow">🏷️ Site Kimliği</span>
          <h3 class="mb-2">Site Başlığı &amp; Slogan Ayarları</h3>
          <p class="text-sm text-muted mb-2">Burada değiştirdiğiniz site başlığı anında üst menüye, tarayıcı sekmesine, ana sayfaya, foruma ve alt bilgiye uygulanır.</p>
          <form id="panel-brand-form" class="form-grid">
            <div class="form-row-2">
              <div class="field">
                <label for="br-name">Site Başlığı (Örn: Ahmet Usta Taksi, 34 TKS 1923)</label>
                <input id="br-name" class="input" required value="${U.escapeHtml(s.brandName)}" />
              </div>
              <div class="field">
                <label for="br-sub">Site Alt Başlığı / Slogan</label>
                <input id="br-sub" class="input" value="${U.escapeHtml(s.brandSubtitle || "")}" />
              </div>
            </div>
            <div class="field">
              <label for="br-bio">Ana Sayfa Tanıtım Yazısı</label>
              <textarea id="br-bio" class="textarea" rows="2">${U.escapeHtml(s.bio || "")}</textarea>
            </div>
            <div>
              <button type="submit" class="btn btn-primary">✓ Site Başlığını Kaydet</button>
            </div>
          </form>
        </div>

        <!-- 2. Tek Araç Bilgileri -->
        <div class="card card-pad">
          <h3 class="mb-2">🚖 Aracımın Bilgileri (Tek Araç)</h3>
          <form id="panel-vehicle-form" class="form-grid">
            <div class="form-row-2">
              <div class="field">
                <label for="vh-name">Araç Marka &amp; Model</label>
                <input id="vh-name" class="input" required value="${U.escapeHtml(v.name)}" />
              </div>
              <div class="field">
                <label for="vh-plate">Plaka</label>
                <input id="vh-plate" class="input" required value="${U.escapeHtml(v.plate)}" />
              </div>
            </div>
            <div class="form-row-3">
              <div class="field">
                <label for="vh-year">Model Yılı</label>
                <input id="vh-year" class="input" value="${U.escapeHtml(v.year)}" />
              </div>
              <div class="field">
                <label for="vh-fuel">Yakıt / Motor Tipi</label>
                <input id="vh-fuel" class="input" value="${U.escapeHtml(v.fuel)}" />
              </div>
              <div class="field">
                <label for="vh-status">Canlı Müsaitlik Durumu</label>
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
                <label for="vh-lug">Bagaj (Valiz) Kapasitesi</label>
                <input id="vh-lug" type="number" min="1" max="10" class="input" value="${v.luggage}" />
              </div>
            </div>
            <div class="field">
              <label for="vh-features">Araç Özellikleri (Virgülle ayırın)</label>
              <input id="vh-features" class="input" value="${U.escapeHtml((v.features || []).join(", "))}" />
            </div>
            <div class="field">
              <label for="vh-desc">Araç Açıklaması</label>
              <textarea id="vh-desc" class="textarea" rows="3">${U.escapeHtml(v.description || "")}</textarea>
            </div>
            <div class="flex-gap">
              <button type="submit" class="btn btn-primary">Araç Bilgilerini Kaydet</button>
              <button type="button" class="btn btn-outline" data-panel-switch="medya">📸 Araç Fotoğrafı Yükle</button>
            </div>
          </form>
        </div>

        <!-- 3. Şoför Profili -->
        <div class="card card-pad">
          <h3 class="mb-2">👤 Şoför &amp; Kullanıcı Profilim</h3>
          <form id="panel-profile-form" class="form-grid">
            <div class="form-row-2">
              <div class="field">
                <label for="prof-name">Ad Soyad</label>
                <input id="prof-name" class="input" required value="${U.escapeHtml(user.name)}" />
              </div>
              <div class="field">
                <label for="prof-phone">Telefon</label>
                <input id="prof-phone" class="input" value="${U.escapeHtml(user.phone || "")}" />
              </div>
            </div>
            <div class="field">
              <label for="prof-bio">Hakkımda / Kısa Tanıtım</label>
              <textarea id="prof-bio" class="textarea" rows="2">${U.escapeHtml(user.bio || "")}</textarea>
            </div>
            <div class="flex-gap">
              <button type="submit" class="btn btn-primary">Profili Kaydet</button>
              <button type="button" class="btn btn-outline" data-panel-switch="medya">📸 Profil Fotoğrafı Yükle</button>
            </div>
          </form>
        </div>

        <!-- 4. İletişim & Tek Araç Tarife Ayarları -->
        <div class="card card-pad">
          <h3 class="mb-2">📍 Durak İletişim &amp; Taksimetre Tarife Ayarları</h3>
          <form id="panel-site-form" class="form-grid">
            <div class="form-row-2">
              <div class="field">
                <label for="st-phone">7/24 Telefon Numarası</label>
                <input id="st-phone" class="input" value="${U.escapeHtml(s.phone)}" />
              </div>
              <div class="field">
                <label for="st-exp">Tecrübe (Yıl)</label>
                <input id="st-exp" type="number" min="1" max="60" class="input" value="${s.experienceYears}" />
              </div>
            </div>
            <div class="form-row-2">
              <div class="field">
                <label for="st-station">Durak Adı</label>
                <input id="st-station" class="input" value="${U.escapeHtml(s.station)}" />
              </div>
              <div class="field">
                <label for="st-email">İletişim E-Posta</label>
                <input id="st-email" class="input" value="${U.escapeHtml(s.email)}" />
              </div>
            </div>
            <div class="field">
              <label for="st-address">Durak / Bölge Adresi</label>
              <input id="st-address" class="input" value="${U.escapeHtml(s.address)}" />
            </div>

            <div class="divider"></div>
            <h4>Taksimetre Ücret Parametreleri (₺)</h4>
            <div class="form-row-2">
              <div class="field">
                <label for="tf-open">Açılış Ücreti (₺)</label>
                <input id="tf-open" type="number" step="0.5" class="input" value="${t.opening}" />
              </div>
              <div class="field">
                <label for="tf-km">KM Başına (₺)</label>
                <input id="tf-km" type="number" step="0.5" class="input" value="${t.perKm}" />
              </div>
              <div class="field">
                <label for="tf-min">Kısa Mesafe / İndi-Bindi (₺)</label>
                <input id="tf-min" type="number" step="1" class="input" value="${t.minFare}" />
              </div>
              <div class="field">
                <label for="tf-wait">Bekleme / Dakika (₺)</label>
                <input id="tf-wait" type="number" step="0.5" class="input" value="${t.waitPerMin}" />
              </div>
            </div>

            <div>
              <button type="submit" class="btn btn-primary">İletişim &amp; Tarife Ayarlarını Kaydet</button>
            </div>
          </form>
        </div>

        <!-- 5. Yedekleme -->
        <div class="card card-pad">
          <h3 class="mb-2">💾 Veri Yedekleme &amp; Sıfırlama</h3>
          <p class="text-sm text-muted mb-2">Site başlığınız, araç bilgileriniz, yüklediğiniz tüm resimler, yorumlar ve forum konuları tarayıcınızda saklanır. Tek tıkla JSON yedeği alabilirsiniz.</p>
          <div class="flex-gap">
            <button type="button" class="btn btn-outline" id="btn-export-json">⬇️ Yedeği İndir (.json)</button>
            <label class="btn btn-outline" style="cursor:pointer">
              ⬆️ Yedek Yükle (.json)
              <input id="input-import-json" type="file" accept=".json,application/json" hidden />
            </label>
            <button type="button" class="btn btn-danger" id="btn-reset-demo">🔄 Varsayılan Verilere Sıfırla</button>
          </div>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     PANEL EVENT BINDINGS
     ------------------------------------------------------------------------ */
  function bindPanel(app) {
    document.querySelectorAll("[data-panel-switch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        app.activePanelTab = btn.dataset.panelSwitch;
        if (window.location.hash !== "#panel/" + app.activePanelTab) {
          history.replaceState(null, "", "#panel/" + app.activePanelTab);
        }
        app.render();
      });
    });

    // Genel Bakış: Hızlı Site Başlığı Değiştirme
    const quickTitleForm = document.getElementById("quick-title-form");
    if (quickTitleForm) {
      quickTitleForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const newName = document.getElementById("quick-brand-input").value.trim();
        const newSub = document.getElementById("quick-sub-input").value.trim();
        if (!newName) return;
        app.state.siteSettings.brandName = newName;
        app.state.siteSettings.brandSubtitle = newSub;
        await app.persist();
        app.toast("Site başlığı güncellendi: " + newName, "success");
        app.render();
      });
    }

    // Genel Bakış: Canlı Müsaitlik Durumu Değiştir
    document.querySelectorAll("[data-set-vstatus]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        app.state.vehicle.status = btn.dataset.setVstatus;
        await app.persist();
        app.toast("Araç durumu güncellendi: " + app.state.vehicle.status, "success");
        app.render();
      });
    });

    // Yorum kutusu filtreleri
    document.querySelectorAll("[data-pinbox-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        reviewInboxFilter = btn.dataset.pinboxFilter;
        app.render();
      });
    });

    document.querySelectorAll("[data-ptpl]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const form = btn.closest("form");
        const ta = form && form.querySelector("textarea[name='replyText']");
        if (ta) {
          ta.value = D.QUICK_REPLY_TEMPLATES[Number(btn.dataset.ptpl)] || "";
          ta.focus();
        }
      });
    });

    document.querySelectorAll("[data-panel-reply-form]").forEach((form) => {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const revId = form.dataset.panelReplyForm;
        const text = form.querySelector("textarea[name='replyText']").value.trim();
        if (!text) return;
        const rev = app.state.reviews.find((r) => r.id === revId);
        if (!rev) return;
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
        app.toast("Yoruma cevabınız başarıyla yayınlandı!", "success");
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

    // Medya Merkezi: Hedef Seçimi
    document.querySelectorAll("[data-upload-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        uploadTarget = btn.dataset.uploadTarget;
        app.render();
      });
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
        try {
          const processed = await U.processImageFile(f);
          stagedUploads.push(processed);
        } catch (err) {
          app.toast(err.message, "error");
        }
      }
      app.render();
    }

    if (browseBtn && fileInput) {
      browseBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        fileInput.click();
      });
    }
    if (dropzone && fileInput) {
      dropzone.addEventListener("click", () => fileInput.click());
      dropzone.addEventListener("dragover", (e) => { e.preventDefault(); dropzone.classList.add("dragover"); });
      dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
      dropzone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropzone.classList.remove("dragover");
        handleFiles(e.dataTransfer.files);
      });
      fileInput.addEventListener("change", () => handleFiles(fileInput.files));
    }

    document.querySelectorAll("[data-rm-staged]").forEach((btn) => {
      btn.addEventListener("click", () => {
        stagedUploads.splice(Number(btn.dataset.rmStaged), 1);
        app.render();
      });
    });

    // Medya Yükleme Gönderimi
    const mediaForm = document.getElementById("panel-media-upload-form");
    if (mediaForm) {
      mediaForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!stagedUploads.length) {
          app.toast("Lütfen önce bilgisayarınızdan en az bir resim seçin.", "error");
          return;
        }
        const user = app.getCurrentUser();
        const now = new Date().toISOString();

        if (uploadTarget === "avatar") {
          const pic = stagedUploads[0];
          user.avatar = pic.dataUrl;
          app.state.mediaLibrary.unshift({
            id: U.uid("med"),
            title: user.name + " Profil Fotoğrafı",
            category: "Şoför & Durak",
            target: "Profil",
            dataUrl: pic.dataUrl,
            sizeKB: pic.sizeKB,
            uploadedBy: user.name,
            createdAt: now
          });
          stagedUploads = [];
          await app.persist();
          app.toast("Profil fotoğrafınız güncellendi!", "success");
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
            app.state.vehicle.photos.unshift(pic.dataUrl);
            app.state.mediaLibrary.unshift({
              id: U.uid("med"),
              title: itemTitle,
              category: "Aracım",
              target: "Araç Fotoğrafı",
              dataUrl: pic.dataUrl,
              sizeKB: pic.sizeKB,
              uploadedBy: user.name,
              createdAt: now
            });
            app.state.gallery.unshift({
              id: U.uid("gal"),
              title: itemTitle,
              category: "Aracım",
              description: desc || app.state.vehicle.name,
              image: pic.dataUrl,
              uploaderName: user.name,
              likes: 1,
              createdAt: now
            });
          });
          if (setMain && stagedUploads[0]) {
            app.state.vehicle.mainImage = stagedUploads[0].dataUrl;
          }
          const cnt = stagedUploads.length;
          stagedUploads = [];
          await app.persist();
          app.toast(`${cnt} fotoğraf aracınızın vitrinine ve galeriye eklendi!`, "success");
          app.render();
          return;
        }

        stagedUploads.forEach((pic, idx) => {
          const itemTitle = stagedUploads.length > 1 ? `${title} (${idx + 1})` : title;
          app.state.mediaLibrary.unshift({
            id: U.uid("med"),
            title: itemTitle,
            category: cat,
            target: uploadTarget === "gallery" ? "Galeri" : "Arşiv",
            dataUrl: pic.dataUrl,
            sizeKB: pic.sizeKB,
            uploadedBy: user.name,
            createdAt: now
          });
          if (uploadTarget === "gallery") {
            app.state.gallery.unshift({
              id: U.uid("gal"),
              title: itemTitle,
              category: cat,
              description: desc || "Kullanıcı panelinden yüklendi.",
              image: pic.dataUrl,
              uploaderName: user.name,
              likes: 1,
              createdAt: now
            });
          }
        });

        const uploadedCount = stagedUploads.length;
        stagedUploads = [];
        await app.persist();
        app.toast(`${uploadedCount} görsel başarıyla ${uploadTarget === "gallery" ? "galeriye yayınlandı" : "arşive kaydedildi"}!`, "success");
        app.render();
      });
    }

    // Medya Kütüphanesi Butonları
    document.querySelectorAll("[data-media-to-vehicle]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const m = app.state.mediaLibrary.find((x) => x.id === btn.dataset.mediaToVehicle);
        if (!m) return;
        app.state.vehicle.mainImage = m.dataUrl;
        app.state.vehicle.photos = app.state.vehicle.photos || [];
        if (!app.state.vehicle.photos.includes(m.dataUrl)) {
          app.state.vehicle.photos.unshift(m.dataUrl);
        }
        await app.persist();
        app.toast("Görsel aracınızın ana kapak fotoğrafı yapıldı!", "success");
      });
    });

    document.querySelectorAll("[data-media-to-gallery]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const m = app.state.mediaLibrary.find((x) => x.id === btn.dataset.mediaToGallery);
        if (!m) return;
        app.state.gallery.unshift({
          id: U.uid("gal"),
          title: m.title,
          category: m.category || "Aracım",
          description: "Medya kütüphanesinden galeriye aktarıldı.",
          image: m.dataUrl,
          uploaderName: app.getCurrentUser().name,
          likes: 1,
          createdAt: new Date().toISOString()
        });
        await app.persist();
        app.toast("Görsel Galeri sayfasına eklendi!", "success");
      });
    });

    document.querySelectorAll("[data-media-to-avatar]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const m = app.state.mediaLibrary.find((x) => x.id === btn.dataset.mediaToAvatar);
        if (!m) return;
        app.getCurrentUser().avatar = m.dataUrl;
        await app.persist();
        app.toast("Profil fotoğrafınız güncellendi!", "success");
        app.render();
      });
    });

    document.querySelectorAll("[data-media-del]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        app.state.mediaLibrary = app.state.mediaLibrary.filter((x) => x.id !== btn.dataset.mediaDel);
        await app.persist();
        app.toast("Görsel kütüphaneden kaldırıldı.", "success");
        app.render();
      });
    });

    // Forum yönetimi
    document.querySelectorAll("[data-panel-open-topic]").forEach((btn) => {
      btn.addEventListener("click", () => {
        app.activeForumTopicId = btn.dataset.panelOpenTopic;
        app.navigate("forum");
      });
    });

    document.querySelectorAll("[data-panel-pin-topic]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const t = app.state.forumTopics.find((x) => x.id === btn.dataset.panelPinTopic);
        if (t) {
          t.pinned = !t.pinned;
          await app.persist();
          app.toast(t.pinned ? "Konu sabitlendi." : "Sabitleme kaldırıldı.", "success");
          app.render();
        }
      });
    });

    document.querySelectorAll("[data-panel-del-topic]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        app.state.forumTopics = app.state.forumTopics.filter((x) => x.id !== btn.dataset.panelDelTopic);
        await app.persist();
        app.toast("Forum konusu silindi.", "success");
        app.render();
      });
    });

    // Rezervasyonlar
    document.querySelectorAll("[data-bk-status]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const [id, status] = btn.dataset.bkStatus.split(":");
        const bk = app.state.bookings.find((x) => x.id === id);
        if (bk) {
          bk.status = status;
          await app.persist();
          app.toast("Rezervasyon durumu: " + status, "success");
          app.render();
        }
      });
    });

    document.querySelectorAll("[data-bk-del]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        app.state.bookings = app.state.bookings.filter((x) => x.id !== btn.dataset.bkDel);
        await app.persist();
        app.toast("Rezervasyon kaydı silindi.", "success");
        app.render();
      });
    });

    // Kayıp eşya
    document.querySelectorAll("[data-lost-status]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const [id, status] = btn.dataset.lostStatus.split(":");
        const item = app.state.lostItems.find((x) => x.id === id);
        if (item) {
          item.status = status;
          await app.persist();
          app.toast("Kayıp eşya durumu güncellendi.", "success");
          app.render();
        }
      });
    });

    document.querySelectorAll("[data-lost-del]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        app.state.lostItems = app.state.lostItems.filter((x) => x.id !== btn.dataset.lostDel);
        await app.persist();
        app.toast("Kayıt silindi.", "success");
        app.render();
      });
    });

    // 1. Site Başlığı & Marka Formu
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
        app.toast("Site başlığı ve slogan güncellendi: " + name, "success");
        app.render();
      });
    }

    // 2. Tek Araç Bilgileri Formu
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

        // Site ve şoför plakasını senkronize et
        app.state.siteSettings.plate = v.plate;
        const owner = app.state.users.find((u) => u.role === "admin");
        if (owner) {
          owner.plate = v.plate;
          owner.vehicle = v.name;
        }
        await app.persist();
        app.toast("Araç bilgileriniz kaydedildi!", "success");
        app.render();
      });
    }

    // 3. Profil Formu
    const profForm = document.getElementById("panel-profile-form");
    if (profForm) {
      profForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const user = app.getCurrentUser();
        user.name = document.getElementById("prof-name").value.trim() || user.name;
        user.phone = document.getElementById("prof-phone").value.trim();
        user.bio = document.getElementById("prof-bio").value.trim();
        await app.persist();
        app.toast("Profil bilgileriniz kaydedildi!", "success");
        app.render();
      });
    }

    // 4. Durak İletişim & Tarife Formu
    const siteForm = document.getElementById("panel-site-form");
    if (siteForm) {
      siteForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const s = app.state.siteSettings;
        s.phone = document.getElementById("st-phone").value.trim() || s.phone;
        s.experienceYears = Number(document.getElementById("st-exp").value) || s.experienceYears;
        s.station = document.getElementById("st-station").value.trim() || s.station;
        s.email = document.getElementById("st-email").value.trim() || s.email;
        s.address = document.getElementById("st-address").value.trim() || s.address;
        s.tariffs.opening = Number(document.getElementById("tf-open").value) || s.tariffs.opening;
        s.tariffs.perKm = Number(document.getElementById("tf-km").value) || s.tariffs.perKm;
        s.tariffs.minFare = Number(document.getElementById("tf-min").value) || s.tariffs.minFare;
        s.tariffs.waitPerMin = Number(document.getElementById("tf-wait").value) || s.tariffs.waitPerMin;
        await app.persist();
        app.toast("İletişim ve taksimetre tarife ayarları güncellendi!", "success");
        app.render();
      });
    }

    // 5. Yedekleme
    const exportBtn = document.getElementById("btn-export-json");
    if (exportBtn) {
      exportBtn.addEventListener("click", () => {
        const stamp = new Date().toISOString().slice(0, 10);
        const slug = (app.state.siteSettings.brandName || "taksi-sitesi").toLowerCase().replace(/[^a-z0-9]+/g, "-");
        U.exportJson(app.state, `${slug}-yedek-${stamp}.json`);
        app.toast("Site yedeği (.json) indirildi!", "success");
      });
    }

    const importInput = document.getElementById("input-import-json");
    if (importInput) {
      importInput.addEventListener("change", async () => {
        if (!importInput.files || !importInput.files[0]) return;
        try {
          const imported = await U.importJsonFile(importInput.files[0]);
          app.state = imported;
          await app.persist();
          app.toast("Yedek başarıyla geri yüklendi!", "success");
          app.render();
        } catch (err) {
          app.toast(err.message, "error");
        }
      });
    }

    const resetBtn = document.getElementById("btn-reset-demo");
    if (resetBtn) {
      resetBtn.addEventListener("click", async () => {
        if (!window.confirm("Tüm veriler başlangıç demo verilerine sıfırlansın mı?")) return;
        await U.clearState();
        app.state = D.createDefaultState();
        await app.persist();
        app.toast("Demo verileri sıfırlandı.", "success");
        app.render();
      });
    }
  }

  global.SariYolPanel = {
    renderPanel,
    bindPanel
  };
})(window);

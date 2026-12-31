/* ==========================================================================
   Tek Araçlı Kişisel Taksi — Ana Sayfa, Aracım & Hizmetler, Ücret Hesapla, Galeri, Rehber, İletişim
   ========================================================================== */

(function (global) {
  const U = global.SariYolUtils;
  const D = global.SariYolData;

  function computeReviewStats(reviews) {
    const count = reviews.length;
    if (!count) {
      return { avg: 0, count: 0, dist: [0, 0, 0, 0, 0], subs: { cleanliness: 0, safety: 0, punctuality: 0, courtesy: 0 } };
    }
    let sum = 0, c = 0, s = 0, p = 0, co = 0;
    const dist = [0, 0, 0, 0, 0];
    reviews.forEach((r) => {
      const val = Math.min(5, Math.max(1, Number(r.rating) || 5));
      sum += val;
      dist[val - 1]++;
      const sr = r.subRatings || {};
      c += Number(sr.cleanliness || val);
      s += Number(sr.safety || val);
      p += Number(sr.punctuality || val);
      co += Number(sr.courtesy || val);
    });
    return {
      avg: (sum / count).toFixed(1),
      count,
      dist,
      subs: {
        cleanliness: (c / count).toFixed(1),
        safety: (s / count).toFixed(1),
        punctuality: (p / count).toFixed(1),
        courtesy: (co / count).toFixed(1)
      }
    };
  }

  function getStatusBadgeClass(status) {
    if (status === "Müsait") return "badge-success";
    if (status === "Yolcuda") return "badge-amber";
    return "badge-danger";
  }

  /* ------------------------------------------------------------------------
     1. ANA SAYFA
     ------------------------------------------------------------------------ */
  function renderHome(app) {
    const st = app.state;
    const s = st.siteSettings;
    const v = st.vehicle;
    const owner = st.users.find((u) => u.role === "admin") || st.users[0];
    const stats = computeReviewStats(st.reviews);
    const featuredReviews = st.reviews.slice(0, 3);
    const featuredTopics = st.forumTopics.slice(0, 3);
    const featuredGallery = st.gallery.slice(0, 6);

    return `
      <!-- HERO -->
      <section class="hero">
        <div class="hero-bg"></div>
        <div class="hero-overlay"></div>
        <div class="container hero-grid">
          <div>
            <div class="hero-badge">
              <span class="pulse-dot"></span>
              ${U.escapeHtml(v.status)} • Plaka: ${U.escapeHtml(v.plate)} • Tek Araç Özel Hizmet
            </div>
            <h1>${U.escapeHtml(s.brandName)} — <span>Güvenli &amp; Konforlu</span> Yolculuk</h1>
            <p class="hero-lead">
              ${U.escapeHtml(s.bio)}
            </p>
            <div class="hero-cta-row">
              <a href="#ucret-hesapla" class="btn btn-primary btn-lg" data-route="ucret-hesapla">🧮 Ücret Hesapla</a>
              <a href="#aracim" class="btn btn-outline btn-lg" style="color:#fff;border-color:rgba(255,255,255,0.35)" data-route="aracim">🚖 Aracımı İncele</a>
              <a href="#yorumlar" class="btn btn-outline btn-lg" style="color:#fff;border-color:rgba(255,255,255,0.35)" data-route="yorumlar">⭐ Yorumlar (${st.reviews.length})</a>
            </div>
            <div class="hero-metrics">
              <div class="hero-metric">
                <strong>${stats.avg} ★</strong>
                <span>${stats.count} Yolcu Değerlendirmesi</span>
              </div>
              <div class="hero-metric">
                <strong>${s.experienceYears}+ Yıl</strong>
                <span>Direksiyon Tecrübesi</span>
              </div>
              <div class="hero-metric">
                <strong>${U.escapeHtml(v.plate)}</strong>
                <span>${U.escapeHtml(v.year)} Model Hibrit</span>
              </div>
            </div>
          </div>

          <!-- Hızlı Taksi Çağır Kartı (Tek Araç) -->
          <div class="hero-booking-card">
            <div class="hero-booking-head">
              <div>
                <h3>🚖 Hemen Taksi Çağır</h3>
                <p class="text-xs text-muted">${U.escapeHtml(v.name)} • ${U.escapeHtml(v.plate)}</p>
              </div>
              <span class="badge ${getStatusBadgeClass(v.status)}">${U.escapeHtml(v.status)}</span>
            </div>
            <form id="hero-booking-form" class="form-grid">
              <div class="field">
                <label for="hb-from">Alınacak Adres (Nereden)</label>
                <input id="hb-from" class="input" required placeholder="Örn: Beşiktaş Meydan, Barbaros Blv." />
              </div>
              <div class="field">
                <label for="hb-to">Gidilecek Adres (Nereye)</label>
                <input id="hb-to" class="input" required placeholder="Örn: İstanbul Havalimanı (İGA)" />
              </div>
              <div class="form-row-2">
                <div class="field">
                  <label for="hb-triptype">Yolculuk Türü</label>
                  <select id="hb-triptype" class="select">
                    <option>Şehir İçi</option>
                    <option>Havalimanı Transfer</option>
                    <option>Şehirler Arası</option>
                    <option>Gece Yolculuğu</option>
                  </select>
                </div>
                <div class="field">
                  <label for="hb-pax">Yolcu Sayısı (Maks ${v.passengers})</label>
                  <input id="hb-pax" type="number" min="1" max="${v.passengers}" value="1" class="input" />
                </div>
              </div>
              <div class="form-row-2">
                <div class="field">
                  <label for="hb-name">Ad Soyad</label>
                  <input id="hb-name" class="input" required placeholder="Adınız Soyadınız" value="${U.escapeHtml(app.getCurrentUser().role === 'member' ? app.getCurrentUser().name : '')}" />
                </div>
                <div class="field">
                  <label for="hb-phone">Telefon</label>
                  <input id="hb-phone" class="input" required placeholder="05XX XXX XX XX" />
                </div>
              </div>
              <button type="submit" class="btn btn-primary btn-lg btn-block">Aracımı Hemen Çağır →</button>
            </form>
          </div>
        </div>
      </section>
      <div class="taxi-checkered-bar"></div>

      <!-- TEK ARAÇ & ŞOFÖR TANITIM VİTRİNİ -->
      <section class="section">
        <div class="container">
          <div class="section-header">
            <div>
              <span class="eyebrow">Tek Araç • Tek Şoför Güvencesi</span>
              <h2 class="section-title">Aracım ve Şoförünüzle Tanışın</h2>
              <p class="section-sub">Her yolculukta aynı temizlik, aynı güler yüz ve doğrudan muhatap olacağınız kişisel taksi hizmeti.</p>
            </div>
            <a href="#aracim" class="btn btn-outline" data-route="aracim">Tüm Araç Detayları &amp; Fotoğraflar →</a>
          </div>

          <div class="card" style="overflow:hidden">
            <div class="grid-2" style="gap:0">
              <div style="position:relative;min-height:310px;background:#111622;cursor:pointer" data-lightbox-src="${U.escapeHtml(v.mainImage)}" data-lightbox-title="${U.escapeHtml(v.name)}" data-lightbox-desc="${U.escapeHtml(v.description)}" data-lightbox-meta="${U.escapeHtml(v.plate)}">
                <img src="${U.escapeHtml(v.mainImage)}" alt="${U.escapeHtml(v.name)}" style="width:100%;height:100%;object-fit:cover" />
                <span class="badge ${getStatusBadgeClass(v.status)} fleet-status-float">${U.escapeHtml(v.status)}</span>
                <span class="badge badge-dark fleet-badge-float">${U.escapeHtml(v.plate)}</span>
              </div>
              <div class="card-pad" style="display:flex;flex-direction:column;justify-content:space-between;gap:16px">
                <div>
                  <div class="author-row mb-2">
                    <img src="${U.escapeHtml(owner.avatar || 'assets/images/driver-avatar.jpg')}" alt="${U.escapeHtml(owner.name)}" class="panel-user-avatar" style="width:52px;height:52px" />
                    <div>
                      <strong style="font-size:1.05rem">${U.escapeHtml(owner.name)}</strong>
                      <div class="text-xs text-muted">${U.escapeHtml(s.station)} • ${s.experienceYears} Yıl Deneyim</div>
                    </div>
                  </div>
                  <h3 style="font-size:1.4rem">${U.escapeHtml(v.name)}</h3>
                  <p class="text-sm text-muted mt-1">${U.escapeHtml(v.description)}</p>
                  <div class="feature-chips mt-2">
                    ${(v.features || []).slice(0, 6).map((f) => `<span class="feature-chip">✓ ${U.escapeHtml(f)}</span>`).join("")}
                  </div>
                </div>
                <div class="flex-between" style="padding-top:12px;border-top:1px solid var(--border)">
                  <div class="text-xs text-muted">
                    👥 Maks. <strong>${v.passengers} Yolcu</strong> • 🧳 <strong>${v.luggage} Valiz</strong> • ⛽ <strong>${U.escapeHtml(v.fuel)}</strong>
                  </div>
                  <div class="flex-gap">
                    <a href="tel:+${U.escapeHtml(s.whatsapp)}" class="btn btn-dark btn-sm">📞 Ara</a>
                    <a href="#aracim" class="btn btn-primary btn-sm" data-route="aracim">Detaylar</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- SON YOLCU YORUMLARI -->
      <section class="section section-alt">
        <div class="container">
          <div class="section-header">
            <div>
              <span class="eyebrow">Yolcu Memnuniyeti • ${stats.avg} / 5.0 ★</span>
              <h2 class="section-title">Yolcularım Ne Diyor?</h2>
              <p class="section-sub">Gerçek yolculuk değerlendirmeleri, fotoğraflı yorumlar ve doğrudan şoför yanıtları.</p>
            </div>
            <div class="flex-gap">
              <a href="#yorumlar" class="btn btn-primary" data-route="yorumlar">Yorum Yaz / Tümünü Gör</a>
              <a href="#panel/yorumlar" class="btn btn-outline" data-route="panel" data-panel-tab="yorumlar">Panelden Cevapla</a>
            </div>
          </div>

          <div class="grid-3">
            ${featuredReviews.map((rev) => `
              <article class="card card-hover review-card">
                <div class="review-head">
                  <div class="author-row">
                    <div class="avatar-circle">${U.initials(rev.authorName)}</div>
                    <div>
                      <strong>${U.escapeHtml(rev.authorName)}</strong>
                      <div class="text-xs text-muted">${U.escapeHtml(rev.route || "Şehir İçi")} • ${U.timeAgoTR(rev.createdAt)}</div>
                    </div>
                  </div>
                  ${U.renderStars(rev.rating)}
                </div>
                <h4>${U.escapeHtml(rev.title)}</h4>
                <p class="text-sm text-muted">${U.escapeHtml(rev.comment.slice(0, 165))}${rev.comment.length > 165 ? "..." : ""}</p>
                ${rev.replies && rev.replies.length ? `
                  <div class="review-reply-box official text-xs">
                    <strong>🚖 ${U.escapeHtml(rev.replies[0].authorName)} yanıtladı:</strong>
                    <div class="mt-1">${U.escapeHtml(rev.replies[0].text.slice(0, 110))}${rev.replies[0].text.length > 110 ? "..." : ""}</div>
                  </div>
                ` : `<span class="badge badge-danger" style="width:fit-content">Cevap Bekliyor</span>`}
              </article>
            `).join("")}
          </div>
        </div>
      </section>

      <!-- FORUM & GALERİ ÖNİZLEME -->
      <section class="section">
        <div class="container">
          <div class="grid-2">
            <div>
              <div class="flex-between mb-2">
                <div>
                  <span class="eyebrow">Topluluk Forumu</span>
                  <h2 class="section-title" style="font-size:1.6rem">Son Forum Tartışmaları</h2>
                </div>
                <a href="#forum" class="btn btn-outline btn-sm" data-route="forum">Foruma Git →</a>
              </div>
              <div class="form-grid" style="gap:12px">
                ${featuredTopics.map((t) => `
                  <div class="card card-hover card-pad" style="padding:16px 18px;cursor:pointer" data-open-topic="${t.id}">
                    <div class="flex-between">
                      <span class="badge badge-amber">${U.escapeHtml(getCatName(t.category))}</span>
                      <span class="text-xs text-muted">💬 ${t.replies.length} yanıt • 👍 ${t.likes}</span>
                    </div>
                    <h4 class="mt-1" style="font-size:1rem">${U.escapeHtml(t.title)}</h4>
                    <div class="text-xs text-muted mt-1">${U.escapeHtml(t.authorName)} • ${U.timeAgoTR(t.createdAt)}</div>
                  </div>
                `).join("")}
              </div>
            </div>

            <div>
              <div class="flex-between mb-2">
                <div>
                  <span class="eyebrow">Galeri</span>
                  <h2 class="section-title" style="font-size:1.6rem">Aracımdan &amp; Yollardan Kareler</h2>
                </div>
                <a href="#galeri" class="btn btn-outline btn-sm" data-route="galeri">Tüm Galeri →</a>
              </div>
              <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px">
                ${featuredGallery.slice(0, 4).map((g) => `
                  <div class="card card-hover" style="overflow:hidden;cursor:pointer" data-lightbox-src="${U.escapeHtml(g.image)}" data-lightbox-title="${U.escapeHtml(g.title)}" data-lightbox-desc="${U.escapeHtml(g.description)}" data-lightbox-meta="${U.escapeHtml(g.category)}">
                    <img src="${U.escapeHtml(g.image)}" alt="${U.escapeHtml(g.title)}" style="width:100%;aspect-ratio:16/10;object-fit:cover" />
                  </div>
                `).join("")}
              </div>
              <div class="card card-pad mt-2" style="background:linear-gradient(135deg,#111622,#1e2738);color:#fff;padding:18px 20px">
                <div class="flex-between">
                  <div>
                    <h4 style="color:#fff">⚙️ Site Başlığı &amp; Fotoğraf Yönetimi</h4>
                    <p class="text-xs" style="color:#cbd5e1;margin-top:4px">Kullanıcı panelinden site başlığını değiştirin, aracınızın fotoğraflarını yükleyin ve yorumlara cevap yazın.</p>
                  </div>
                  <a href="#panel" class="btn btn-primary btn-sm" data-route="panel">Panele Git</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function bindHome(app) {
    const form = document.getElementById("hero-booking-form");
    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const booking = {
          id: U.uid("bk"),
          customerName: document.getElementById("hb-name").value.trim(),
          phone: document.getElementById("hb-phone").value.trim(),
          from: document.getElementById("hb-from").value.trim(),
          to: document.getElementById("hb-to").value.trim(),
          tripType: document.getElementById("hb-triptype").value,
          dateTime: new Date().toLocaleString("tr-TR"),
          passengers: Number(document.getElementById("hb-pax").value) || 1,
          notes: "Ana sayfa hızlı çağrı formu",
          estimatedPrice: 0,
          status: "Beklemede",
          createdAt: new Date().toISOString()
        };
        app.state.bookings.unshift(booking);
        await app.persist();
        form.reset();
        app.toast("Taksi çağrınız alındı! Kullanıcı Paneli → Rezervasyonlar sekmesinden takip edebilirsiniz.", "success");
      });
    }

    document.querySelectorAll("[data-open-topic]").forEach((el) => {
      el.addEventListener("click", () => {
        app.activeForumTopicId = el.dataset.openTopic;
        app.navigate("forum");
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. ARACIM & HİZMETLER (TEK ARAÇ VİTRİNİ)
     ------------------------------------------------------------------------ */
  function renderServices(app) {
    const st = app.state;
    const s = st.siteSettings;
    const v = st.vehicle;
    const owner = st.users.find((u) => u.role === "admin") || st.users[0];
    const photos = (v.photos && v.photos.length) ? v.photos : [v.mainImage];

    const services = [
      { icon: "🚖", title: "7/24 Şehir İçi Taksi", desc: "Günün her saati taksimetre güvenceli, klimalı ve tertemiz tek aracımla en kısa rotadan ulaşım." },
      { icon: "✈️", title: "Havalimanı Karşılama & Transfer", desc: "İstanbul Havalimanı (İGA) ve Sabiha Gökçen (SAW) için uçuş takip sistemi, kapıda karşılama ve valiz yardımı." },
      { icon: "🛣️", title: "Şehirler Arası Özel Yolculuk", desc: "Çevre illere ve tatil bölgelerine konforlu, molalı ve güvenli özel taksi yolculuğu." },
      { icon: "💳", title: "Temassız POS & Fiş", desc: "Araç içinde temassız kredi/banka kartı ödemesi ve kurumsal giderleriniz için anında fiş." },
      { icon: "👶", title: "Çocuk Koltuklu Aile Yolculuğu", desc: "Önceden haber verdiğinizde minik yolcular için güvenli çocuk koltuğu hazır şekilde geliyorum." },
      { icon: "🐾", title: "Evcil Hayvan Dostu", desc: "Taşıma çantalı kedi ve köpek dostlarınızla veteriner veya şehir içi yolculuklarda ek ücret olmadan ulaşım." }
    ];

    return `
      <section class="page-hero">
        <div class="container page-hero-inner">
          <div>
            <span class="eyebrow">Tek Araç • Özel Taksi Hizmeti</span>
            <h1>Aracım &amp; Sunduğum Hizmetler</h1>
            <p>${U.escapeHtml(v.name)} (${U.escapeHtml(v.plate)}) aracımın tüm donanım özellikleri, güncel fotoğrafları ve sunduğum yolculuk hizmetleri.</p>
          </div>
          <div class="flex-gap">
            <button type="button" class="btn btn-primary" data-action="open-quick-booking">🚖 Hemen Taksi Çağır</button>
            <a href="#panel/medya" class="btn btn-outline" style="color:#fff;border-color:rgba(255,255,255,0.35)" data-route="panel" data-panel-tab="medya">📸 Araç Fotoğrafı Yükle</a>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <!-- Tek Araç Detay Vitrini -->
          <div class="card card-pad">
            <div class="grid-2" style="align-items:start">
              <!-- Sol: Ana Fotoğraf + Küçük Araç Fotoğrafları -->
              <div>
                <div style="position:relative;border-radius:16px;overflow:hidden;aspect-ratio:16/10;background:#111622;cursor:pointer"
                  data-lightbox-src="${U.escapeHtml(v.mainImage)}"
                  data-lightbox-title="${U.escapeHtml(v.name)}"
                  data-lightbox-desc="${U.escapeHtml(v.description)}"
                  data-lightbox-meta="${U.escapeHtml(v.plate)}">
                  <img src="${U.escapeHtml(v.mainImage)}" alt="${U.escapeHtml(v.name)}" style="width:100%;height:100%;object-fit:cover" />
                  <span class="badge ${getStatusBadgeClass(v.status)} fleet-status-float">${U.escapeHtml(v.status)}</span>
                </div>

                <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(105px,1fr));gap:10px;margin-top:12px">
                  ${photos.map((src, i) => `
                    <div class="card card-hover" style="overflow:hidden;aspect-ratio:16/10;cursor:pointer;border:${src === v.mainImage ? "2px solid var(--amber)" : "1px solid var(--border)"}"
                      data-lightbox-src="${U.escapeHtml(src)}"
                      data-lightbox-title="${U.escapeHtml(v.name)} — Fotoğraf ${i + 1}"
                      data-lightbox-desc="${U.escapeHtml(v.plate)}"
                      data-lightbox-meta="Araç Galerisi">
                      <img src="${U.escapeHtml(src)}" alt="Araç fotoğrafı ${i + 1}" style="width:100%;height:100%;object-fit:cover" />
                    </div>
                  `).join("")}
                </div>
              </div>

              <!-- Sağ: Araç Teknik & Şoför Bilgileri -->
              <div class="form-grid" style="gap:16px">
                <div class="flex-between">
                  <span class="badge badge-amber">Kişisel Özel Taksi</span>
                  <span class="fleet-plate">${U.escapeHtml(v.plate)}</span>
                </div>
                <h2 style="font-size:1.8rem">${U.escapeHtml(v.name)}</h2>
                <p class="text-sm text-muted">${U.escapeHtml(v.description)}</p>

                <div class="form-row-2">
                  <div class="card" style="padding:12px 14px;background:var(--surface-alt)">
                    <div class="text-xs text-muted">MODEL YILI</div>
                    <strong>${U.escapeHtml(v.year)}</strong>
                  </div>
                  <div class="card" style="padding:12px 14px;background:var(--surface-alt)">
                    <div class="text-xs text-muted">YAKIT / MOTOR</div>
                    <strong>${U.escapeHtml(v.fuel)}</strong>
                  </div>
                  <div class="card" style="padding:12px 14px;background:var(--surface-alt)">
                    <div class="text-xs text-muted">YOLCU KAPASİTESİ</div>
                    <strong>${v.passengers} Yolcu</strong>
                  </div>
                  <div class="card" style="padding:12px 14px;background:var(--surface-alt)">
                    <div class="text-xs text-muted">BAGAJ KAPASİTESİ</div>
                    <strong>${v.luggage} Büyük Valiz</strong>
                  </div>
                </div>

                <div>
                  <strong class="text-sm">Araç Donanım &amp; İmkanları</strong>
                  <div class="feature-chips mt-1">
                    ${(v.features || []).map((f) => `<span class="feature-chip">✓ ${U.escapeHtml(f)}</span>`).join("")}
                  </div>
                </div>

                <div class="card" style="padding:14px 16px;background:var(--amber-soft);border-color:var(--amber-border)">
                  <div class="author-row">
                    <img src="${U.escapeHtml(owner.avatar || 'assets/images/driver-avatar.jpg')}" alt="${U.escapeHtml(owner.name)}" class="panel-user-avatar" style="width:48px;height:48px" />
                    <div>
                      <strong>${U.escapeHtml(owner.name)}</strong> <span class="badge badge-dark">${s.experienceYears} Yıl Deneyim</span>
                      <div class="text-xs text-muted mt-1">${U.escapeHtml(owner.bio || s.station)}</div>
                    </div>
                  </div>
                </div>

                <div class="flex-gap">
                  <button type="button" class="btn btn-primary btn-lg" data-action="open-quick-booking">🚖 Bu Aracı Çağır</button>
                  <a href="#ucret-hesapla" class="btn btn-outline btn-lg" data-route="ucret-hesapla">🧮 Ücret Hesapla</a>
                  <a href="#panel/ayarlar" class="btn btn-ghost btn-sm" data-route="panel" data-panel-tab="ayarlar">⚙️ Bilgileri Düzenle</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="section section-alt">
        <div class="container">
          <div class="section-header">
            <div>
              <span class="eyebrow">Hizmet Standartlarım</span>
              <h2 class="section-title">Neden ${U.escapeHtml(s.brandName)}?</h2>
            </div>
          </div>
          <div class="grid-3">
            ${services.map((srv) => `
              <div class="card card-hover service-card">
                <div class="service-icon">${srv.icon}</div>
                <h3>${srv.title}</h3>
                <p>${srv.desc}</p>
              </div>
            `).join("")}
          </div>
        </div>
      </section>
    `;
  }

  function bindServices() {
    // Global click delegation handles lightbox, route links, and quick booking
  }

  /* ------------------------------------------------------------------------
     3. ÜCRET HESAPLAMA & TARİFE (TEK ARAÇ TAKSİMETRE)
     ------------------------------------------------------------------------ */
  let calcState = {
    from: "Beşiktaş Meydan",
    to: "İstanbul Havalimanı (İGA)",
    km: 38,
    waitMin: 10,
    tolls: ["yss"]
  };

  function calculateFare(tariffs, cs) {
    const opening = Number(tariffs.opening);
    const distanceCost = Number(cs.km) * Number(tariffs.perKm);
    const waitCost = Number(cs.waitMin) * Number(tariffs.waitPerMin);
    const minFare = Number(tariffs.minFare);

    const rawRide = opening + distanceCost + waitCost;
    const appliedMin = rawRide < minFare;
    const rideSubtotal = Math.max(rawRide, minFare);

    let tollTotal = 0;
    const selectedTolls = [];
    D.TOLL_OPTIONS.forEach((t) => {
      if (cs.tolls.includes(t.id)) {
        tollTotal += t.price;
        selectedTolls.push(t);
      }
    });

    const total = Math.round(rideSubtotal + tollTotal);
    return { opening, distanceCost, waitCost, minFare, appliedMin, tollTotal, selectedTolls, total };
  }

  function renderCalculator(app) {
    const s = app.state.siteSettings;
    const v = app.state.vehicle;
    const tariffs = s.tariffs;
    const res = calculateFare(tariffs, calcState);

    return `
      <section class="page-hero">
        <div class="container page-hero-inner">
          <div>
            <span class="eyebrow">Şeffaf Taksimetre Simülatörü</span>
            <h1>Taksi Ücreti Hesaplama &amp; Güncel Tarife</h1>
            <p>${U.escapeHtml(v.name)} (${U.escapeHtml(v.plate)}) için mesafe, bekleme süresi ve geçiş ücretlerine göre tahmini yolculuk tutarınızı anında hesaplayın.</p>
          </div>
          <a href="#panel/ayarlar" class="btn btn-outline" style="color:#fff;border-color:rgba(255,255,255,0.35)" data-route="panel" data-panel-tab="ayarlar">⚙️ Tarifeyi Panelden Güncelle</a>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="calc-layout">
            <div class="card card-pad">
              <h3 class="mb-2">Popüler Güzergahlar (Tek Tıkla Doldur)</h3>
              <div class="preset-routes">
                ${D.PRESET_ROUTES.map((r, idx) => `
                  <button type="button" class="preset-btn" data-preset-idx="${idx}">${U.escapeHtml(r.label)} (${r.km} km)</button>
                `).join("")}
              </div>

              <div class="divider"></div>

              <div class="form-grid">
                <div class="form-row-2">
                  <div class="field">
                    <label for="calc-from">Başlangıç Noktası</label>
                    <input id="calc-from" class="input" value="${U.escapeHtml(calcState.from)}" />
                  </div>
                  <div class="field">
                    <label for="calc-to">Varış Noktası</label>
                    <input id="calc-to" class="input" value="${U.escapeHtml(calcState.to)}" />
                  </div>
                </div>

                <div class="field">
                  <label for="calc-km-range">Tahmini Mesafe (Kilometre)</label>
                  <div class="range-wrap">
                    <input id="calc-km-range" type="range" min="1" max="150" step="1" value="${calcState.km}" />
                    <span class="range-val" id="calc-km-val">${calcState.km} km</span>
                  </div>
                </div>

                <div class="field">
                  <label for="calc-wait-range">Tahmini Trafik / Bekleme Süresi (Dakika)</label>
                  <div class="range-wrap">
                    <input id="calc-wait-range" type="range" min="0" max="90" step="1" value="${calcState.waitMin}" />
                    <span class="range-val" id="calc-wait-val">${calcState.waitMin} dk</span>
                  </div>
                </div>

                <div class="field">
                  <label>Köprü / Tünel / Otoyol Geçişleri (İsteğe Bağlı)</label>
                  <div class="form-row-2">
                    ${D.TOLL_OPTIONS.map((t) => `
                      <label class="card" style="padding:10px 13px;display:flex;align-items:center;gap:9px;cursor:pointer;font-weight:600;font-size:0.84rem">
                        <input type="checkbox" data-calc-toll="${t.id}" ${calcState.tolls.includes(t.id) ? "checked" : ""} />
                        <span>${U.escapeHtml(t.label)} <strong style="color:var(--amber-hover)">(+${t.price} ₺)</strong></span>
                      </label>
                    `).join("")}
                  </div>
                </div>
              </div>
            </div>

            <!-- Canlı Taksimetre Fişi -->
            <div class="receipt-card" id="calc-receipt">
              ${renderReceiptInner(v, res)}
            </div>
          </div>

          <!-- Resmi Tek Araç Tarife Tablosu -->
          <div class="card mt-3" style="overflow:hidden">
            <div class="card-pad" style="padding-bottom:14px">
              <h3>Güncel Taksimetre Tarife Tablosu (2026)</h3>
              <p class="text-sm text-muted">Tarife tutarlarını Kullanıcı Paneli → Profil &amp; Ayarlar bölümünden dilediğiniz zaman güncelleyebilirsiniz.</p>
            </div>
            <div style="overflow-x:auto">
              <table class="tariff-table">
                <thead>
                  <tr>
                    <th>Tarife Kalemi</th>
                    <th>🟡 ${U.escapeHtml(v.color || "Sarı Taksi")} (${U.escapeHtml(v.plate)})</th>
                    <th>Açıklama</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Taksimetre Açılış</strong></td>
                    <td><strong>${tariffs.opening} ₺</strong></td>
                    <td class="text-muted">Yolculuk başlangıcında açılan standart tutar</td>
                  </tr>
                  <tr>
                    <td><strong>Kilometre Başına Ücret</strong></td>
                    <td><strong>${tariffs.perKm} ₺ / km</strong></td>
                    <td class="text-muted">Gidilen her 1 km mesafe için taksimetre artışı</td>
                  </tr>
                  <tr>
                    <td><strong>Kısa Mesafe (İndi-Bindi)</strong></td>
                    <td><strong>${tariffs.minFare} ₺</strong></td>
                    <td class="text-muted">Kısa mesafeli yolculuklar için taban tutar</td>
                  </tr>
                  <tr>
                    <td><strong>Bekleme Ücreti (Dakika)</strong></td>
                    <td><strong>${tariffs.waitPerMin} ₺ / dk</strong></td>
                    <td class="text-muted">Yoğun trafik veya talep edilen duraklamalarda</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderReceiptInner(v, res) {
    return `
      <div class="flex-between">
        <span class="badge badge-amber">TAKSİMETRE ÖZETİ</span>
        <span class="text-xs" style="color:#94a3b8">${U.escapeHtml(v.plate)}</span>
      </div>
      <h3 class="mt-2" style="color:#fff">${U.escapeHtml(calcState.from || "Başlangıç")} → ${U.escapeHtml(calcState.to || "Varış")}</h3>

      <div class="receipt-total-box">
        <div>
          <div class="text-xs" style="color:#cbd5e1">TAHMİNİ TOPLAM TUTAR</div>
          <div class="text-xs" style="color:#94a3b8">${calcState.km} km • ~${Math.max(5, Math.round(calcState.km * 1.6 + calcState.waitMin))} dk sürüş</div>
        </div>
        <div class="receipt-total-price">${res.total.toLocaleString("tr-TR")} ₺</div>
      </div>

      <div class="receipt-lines">
        <div class="receipt-line"><span>Taksimetre Açılış Ücreti</span><strong>${Math.round(res.opening)} ₺</strong></div>
        <div class="receipt-line"><span>Mesafe Ücreti (${calcState.km} km)</span><strong>${Math.round(res.distanceCost)} ₺</strong></div>
        <div class="receipt-line"><span>Bekleme / Yoğun Trafik (${calcState.waitMin} dk)</span><strong>${Math.round(res.waitCost)} ₺</strong></div>
        ${res.appliedMin ? `<div class="receipt-line" style="color:var(--amber)"><span>İndi-Bindi (Kısa Mesafe) Uygulandı</span><strong>${Math.round(res.minFare)} ₺</strong></div>` : ""}
        ${res.selectedTolls.map((t) => `
          <div class="receipt-line"><span>${U.escapeHtml(t.label)}</span><strong>+${t.price} ₺</strong></div>
        `).join("")}
      </div>

      <button type="button" class="btn btn-primary btn-lg btn-block" id="calc-book-btn">🚖 Bu Güzergahla Taksi Çağır</button>
      <p class="text-xs mt-2" style="color:#94a3b8;text-align:center">
        * Hesaplama güncel tarife parametrelerine göre tahmini bilgi amaçlıdır. Resmi ödeme taksimetre tutarına göre yapılır.
      </p>
    `;
  }

  function bindCalculator(app) {
    document.querySelectorAll("[data-preset-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = D.PRESET_ROUTES[Number(btn.dataset.presetIdx)];
        calcState.from = p.from;
        calcState.to = p.to;
        calcState.km = p.km;
        calcState.waitMin = p.waitMin;
        calcState.tolls = p.tolls.slice();
        app.render();
      });
    });

    const fromEl = document.getElementById("calc-from");
    const toEl = document.getElementById("calc-to");
    const kmEl = document.getElementById("calc-km-range");
    const waitEl = document.getElementById("calc-wait-range");

    const bindBookBtn = () => {
      const bBtn = document.getElementById("calc-book-btn");
      if (bBtn) {
        bBtn.addEventListener("click", () => {
          const res = calculateFare(app.state.siteSettings.tariffs, calcState);
          app.openQuickBookingModal({
            from: calcState.from,
            to: calcState.to,
            estimatedPrice: res.total
          });
        });
      }
    };

    const updateReceipt = () => {
      const res = calculateFare(app.state.siteSettings.tariffs, calcState);
      const kmVal = document.getElementById("calc-km-val");
      const waitVal = document.getElementById("calc-wait-val");
      if (kmVal) kmVal.textContent = calcState.km + " km";
      if (waitVal) waitVal.textContent = calcState.waitMin + " dk";

      const receipt = document.getElementById("calc-receipt");
      if (receipt) {
        receipt.innerHTML = renderReceiptInner(app.state.vehicle, res);
        bindBookBtn();
      }
    };

    if (fromEl) fromEl.addEventListener("input", () => { calcState.from = fromEl.value; updateReceipt(); });
    if (toEl) toEl.addEventListener("input", () => { calcState.to = toEl.value; updateReceipt(); });
    if (kmEl) kmEl.addEventListener("input", () => { calcState.km = Number(kmEl.value); updateReceipt(); });
    if (waitEl) waitEl.addEventListener("input", () => { calcState.waitMin = Number(waitEl.value); updateReceipt(); });

    document.querySelectorAll("[data-calc-toll]").forEach((chk) => {
      chk.addEventListener("change", () => {
        const id = chk.dataset.calcToll;
        if (chk.checked && !calcState.tolls.includes(id)) calcState.tolls.push(id);
        if (!chk.checked) calcState.tolls = calcState.tolls.filter((x) => x !== id);
        updateReceipt();
      });
    });

    bindBookBtn();
  }

  /* ------------------------------------------------------------------------
     4. GALERİ SAYFASI
     ------------------------------------------------------------------------ */
  let galleryCat = "Tümü";
  let showGalleryUpload = false;
  let galleryPendingImage = null;

  function renderGallery(app) {
    const categories = ["Tümü", "Aracım", "İç Mekan", "Şehir & İstanbul", "Şoför & Durak", "Yolcu Kareleri"];
    const items = app.state.gallery.filter((g) => galleryCat === "Tümü" || g.category === galleryCat);

    return `
      <section class="page-hero">
        <div class="container page-hero-inner">
          <div>
            <span class="eyebrow">Fotoğraf Galerisi</span>
            <h1>Aracım, Şehir &amp; Yolculuk Kareleri</h1>
            <p>${U.escapeHtml(app.state.vehicle.name)} aracımın fotoğrafları, şehir manzaraları ve yolculuk anıları.</p>
          </div>
          <div class="flex-gap">
            <button type="button" class="btn btn-primary" id="toggle-gallery-upload-btn">📸 Hızlı Fotoğraf Yükle</button>
            <a href="#panel/medya" class="btn btn-outline" style="color:#fff;border-color:rgba(255,255,255,0.35)" data-route="panel" data-panel-tab="medya">Medya Merkezi (Panel)</a>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          ${showGalleryUpload ? `
            <div class="card card-pad mb-2" style="border:2px solid var(--amber)">
              <div class="flex-between mb-2">
                <h3>📸 Galeriye Yeni Fotoğraf Ekle</h3>
                <button type="button" class="btn btn-ghost btn-sm" id="close-gallery-upload">Kapat ×</button>
              </div>
              <form id="quick-gallery-upload-form" class="form-grid">
                <div class="form-row-2">
                  <div class="field">
                    <label for="qg-title">Fotoğraf Başlığı</label>
                    <input id="qg-title" class="input" required placeholder="Örn: Boğaz Köprüsü Gece Manzarası" />
                  </div>
                  <div class="field">
                    <label for="qg-cat">Kategori</label>
                    <select id="qg-cat" class="select">
                      <option>Aracım</option>
                      <option>İç Mekan</option>
                      <option>Şehir &amp; İstanbul</option>
                      <option>Şoför &amp; Durak</option>
                      <option>Yolcu Kareleri</option>
                    </select>
                  </div>
                </div>
                <div class="field">
                  <label for="qg-desc">Açıklama</label>
                  <input id="qg-desc" class="input" placeholder="Bu kare hakkında kısa bir not..." />
                </div>
                <div class="field">
                  <label>Fotoğraf Seç (Bilgisayarınızdan)</label>
                  <input id="qg-file" type="file" accept="image/*" class="input" />
                  ${galleryPendingImage ? `
                    <div class="upload-preview-grid">
                      <div class="upload-preview-item">
                        <img src="${galleryPendingImage.dataUrl}" alt="Önizleme" />
                      </div>
                    </div>
                  ` : ""}
                </div>
                <div>
                  <button type="submit" class="btn btn-primary">Galeriye Yayınla</button>
                </div>
              </form>
            </div>
          ` : ""}

          <div class="filter-bar mb-2">
            ${categories.map((c) => `
              <button type="button" class="pill-btn ${galleryCat === c ? 'active' : ''}" data-gal-cat="${U.escapeHtml(c)}">${U.escapeHtml(c)}</button>
            `).join("")}
          </div>

          ${items.length ? `
            <div class="gallery-grid">
              ${items.map((g) => `
                <article class="card card-hover gallery-card">
                  <div class="gallery-thumb" data-lightbox-src="${U.escapeHtml(g.image)}" data-lightbox-title="${U.escapeHtml(g.title)}" data-lightbox-desc="${U.escapeHtml(g.description)}" data-lightbox-meta="${U.escapeHtml(g.category + ' • ' + g.uploaderName)}">
                    <img src="${U.escapeHtml(g.image)}" alt="${U.escapeHtml(g.title)}" />
                  </div>
                  <div class="gallery-info">
                    <div class="flex-between">
                      <span class="badge badge-amber">${U.escapeHtml(g.category)}</span>
                      <button type="button" class="btn btn-ghost btn-sm" data-like-gallery="${g.id}">❤️ ${g.likes || 0}</button>
                    </div>
                    <h4 style="font-size:1rem">${U.escapeHtml(g.title)}</h4>
                    <p class="text-xs text-muted">${U.escapeHtml(g.description || "")}</p>
                    <div class="text-xs text-muted mt-1">📷 ${U.escapeHtml(g.uploaderName)} • ${U.timeAgoTR(g.createdAt)}</div>
                  </div>
                </article>
              `).join("")}
            </div>
          ` : `<div class="card empty-state"><h3>Bu kategoride henüz fotoğraf yok</h3><p>Yukarıdaki "Hızlı Fotoğraf Yükle" butonundan ilk fotoğrafı siz ekleyin!</p></div>`}
        </div>
      </section>
    `;
  }

  function bindGallery(app) {
    const toggleBtn = document.getElementById("toggle-gallery-upload-btn");
    if (toggleBtn) toggleBtn.addEventListener("click", () => { showGalleryUpload = !showGalleryUpload; app.render(); });
    const closeBtn = document.getElementById("close-gallery-upload");
    if (closeBtn) closeBtn.addEventListener("click", () => { showGalleryUpload = false; galleryPendingImage = null; app.render(); });

    document.querySelectorAll("[data-gal-cat]").forEach((btn) => {
      btn.addEventListener("click", () => { galleryCat = btn.dataset.galCat; app.render(); });
    });

    document.querySelectorAll("[data-like-gallery]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const item = app.state.gallery.find((g) => g.id === btn.dataset.likeGallery);
        if (item) {
          item.likes = (item.likes || 0) + 1;
          await app.persist();
          app.render();
        }
      });
    });

    const fileInput = document.getElementById("qg-file");
    if (fileInput) {
      fileInput.addEventListener("change", async () => {
        if (!fileInput.files || !fileInput.files[0]) return;
        try {
          galleryPendingImage = await U.processImageFile(fileInput.files[0]);
          app.render();
        } catch (err) {
          app.toast(err.message, "error");
        }
      });
    }

    const form = document.getElementById("quick-gallery-upload-form");
    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!galleryPendingImage) {
          app.toast("Lütfen önce bir fotoğraf seçin.", "error");
          return;
        }
        const user = app.getCurrentUser();
        const title = document.getElementById("qg-title").value.trim();
        const category = document.getElementById("qg-cat").value;
        const description = document.getElementById("qg-desc").value.trim();
        const now = new Date().toISOString();

        app.state.gallery.unshift({
          id: U.uid("gal"),
          title,
          category,
          description,
          image: galleryPendingImage.dataUrl,
          uploaderName: user.name,
          likes: 1,
          createdAt: now
        });

        app.state.mediaLibrary.unshift({
          id: U.uid("med"),
          title,
          category,
          target: "Galeri",
          dataUrl: galleryPendingImage.dataUrl,
          sizeKB: galleryPendingImage.sizeKB,
          uploadedBy: user.name,
          createdAt: now
        });

        galleryPendingImage = null;
        showGalleryUpload = false;
        await app.persist();
        app.toast("Fotoğraf galeriye ve medya kütüphanesine eklendi!", "success");
        app.render();
      });
    }
  }

  /* ------------------------------------------------------------------------
     5. REHBER, SSS & KAYIP EŞYA
     ------------------------------------------------------------------------ */
  function renderGuide(app) {
    const s = app.state.siteSettings;
    const faqs = [
      { q: "Taksimetre açılışında ve kısa mesafede (indi-bindi) ücret nasıl hesaplanır?", a: "Araca bindiğiniz anda taksimetre resmi açılış ücreti ile başlar. Yolculuk sonunda taksimetrede yazan tutar kısa mesafe (indi-bindi) taban ücretinin altındaysa indi-bindi ücreti, üzerindeyse taksimetrede görünen tutar ödenir." },
      { q: "Kredi kartı veya temassız ödeme geçerli mi?", a: "Evet, aracımda temassız POS cihazı bulunmaktadır. Kredi kartı, banka kartı ve mobil ödeme ile güvenle ödeme yapabilirsiniz." },
      { q: "Havalimanı transferinde uçağım rötar yaparsa ek bekleme ücreti çıkar mı?", a: "Rezervasyon sırasında uçuş kodunuzu paylaştığınızda iniş saatinizi canlı takip ediyorum ve uçağınızın gerçek iniş saatine göre konum alıyorum." },
      { q: "Valiz veya bagaj için ekstra ücret ödenir mi?", a: "Hayır. Aracımın bagaj kapasitesine sığan standart yolcu valizleri için herhangi bir ek bagaj ücreti alınmaz." },
      { q: "Takside eşya unutursam ne yapmalıyım?", a: "Hemen aşağıdaki Kayıp Eşya Bildirim Formunu doldurabilir veya doğrudan " + s.phone + " numaralı hattımdan bana ulaşabilirsiniz. Her yolculuk sonrası arka koltuğu kontrol ediyorum." },
      { q: "Evcil hayvanımla yolculuk yapabilir miyim?", a: "Taşıma çantasında veya uygun koruyucu örtü ile seyahat eden kedi ve köpek dostlarımızı aracımda memnuniyetle ağırlıyorum." }
    ];

    const stations = [
      { name: s.station, area: "Ana Durak", hours: "7/24 Aktif", note: s.address },
      { name: "İstanbul Havalimanı (İGA)", area: "Havalimanı", hours: "Önceden Rezervasyon", note: "Gelen Yolcu 9. ve 13. Kapı buluşma" },
      { name: "Sabiha Gökçen (SAW)", area: "Havalimanı", hours: "Önceden Rezervasyon", note: "İç & Dış Hatlar çıkış peronu" },
      { name: "Şehirler Arası Çıkış", area: "Özel Transfer", hours: "Planlı Yolculuk", note: "Tüm illere tek araç güvenli özel yolculuk" }
    ];

    return `
      <section class="page-hero">
        <div class="container page-hero-inner">
          <div>
            <span class="eyebrow">Yolcu Rehberi &amp; Bilgi Merkezi</span>
            <h1>Taksi Rehberi, SSS &amp; Kayıp Eşya</h1>
            <p>Güvenli taksi yolculuğu için bilmeniz gereken tüm kurallar, sık sorulan sorular ve kayıp eşya bildirim sistemi.</p>
          </div>
          <a href="#forum" class="btn btn-primary" data-route="forum">💬 Forumda Soru Sor</a>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="grid-2">
            <div>
              <span class="eyebrow">Sıkça Sorulan Sorular</span>
              <h2 class="section-title mb-2" style="font-size:1.7rem">Merak Edilenler</h2>
              <div class="faq-list">
                ${faqs.map((f, idx) => `
                  <div class="card faq-item ${idx === 0 ? 'open' : ''}">
                    <button type="button" class="faq-q">
                      <span>${U.escapeHtml(f.q)}</span>
                      <span class="faq-chevron">⌄</span>
                    </button>
                    <div class="faq-a">${U.escapeHtml(f.a)}</div>
                  </div>
                `).join("")}
              </div>
            </div>

            <div class="form-grid" style="gap:20px;align-content:start">
              <div class="card card-pad">
                <span class="eyebrow">Hızlı Bildirim</span>
                <h3 class="mb-2">🎒 Kayıp Eşya Bildirimi Oluştur</h3>
                <p class="text-sm text-muted mb-2">Araçta unuttuğunuz eşyayı bildirin; kaydınız hem şoför paneline düşsün hem de isterseniz forumda yayınlansın.</p>
                <form id="lost-item-form" class="form-grid">
                  <div class="form-row-2">
                    <div class="field">
                      <label for="li-name">Ad Soyad</label>
                      <input id="li-name" class="input" required placeholder="Adınız Soyadınız" />
                    </div>
                    <div class="field">
                      <label for="li-phone">Telefon</label>
                      <input id="li-phone" class="input" required placeholder="05XX XXX XX XX" />
                    </div>
                  </div>
                  <div class="form-row-2">
                    <div class="field">
                      <label for="li-route">Güzergah</label>
                      <input id="li-route" class="input" required placeholder="Örn: Beşiktaş → Levent" />
                    </div>
                    <div class="field">
                      <label for="li-date">Tarih</label>
                      <input id="li-date" type="date" class="input" value="${new Date().toISOString().slice(0, 10)}" />
                    </div>
                  </div>
                  <div class="field">
                    <label for="li-desc">Unutulan Eşya Açıklaması</label>
                    <textarea id="li-desc" class="textarea" required placeholder="Renk, marka ve ayırt edici detayları yazın..."></textarea>
                  </div>
                  <label style="display:flex;align-items:center;gap:8px;font-size:0.86rem;font-weight:600;cursor:pointer">
                    <input type="checkbox" id="li-post-forum" checked />
                    <span>Aynı zamanda Forum → Kayıp Eşya İlanları bölümünde yayınla</span>
                  </label>
                  <button type="submit" class="btn btn-primary">Kayıp Eşya Bildirimi Gönder</button>
                </form>
              </div>

              <div class="card card-pad" style="background:var(--amber-soft);border-color:var(--amber-border)">
                <h3>🛡️ Güvenli Yolculuk Kontrol Listesi</h3>
                <ul class="mt-1 text-sm" style="padding-left:18px;display:grid;gap:6px">
                  <li>Araca binerken plaka numarasını (${U.escapeHtml(s.plate)}) ve taksimetre açılışını kontrol edin.</li>
                  <li>Arka koltukta dahi emniyet kemerinizi mutlaka takın.</li>
                  <li>Köprü/tünel geçişi ve güzergah tercihinizi yolculuk başında paylaşın.</li>
                  <li>İnerken telefon, cüzdan ve çantanız için koltuğa son bir göz atın.</li>
                </ul>
              </div>
            </div>
          </div>

          <div class="mt-3">
            <span class="eyebrow">Hizmet Noktaları</span>
            <h2 class="section-title mb-2" style="font-size:1.7rem">Durak &amp; Buluşma Noktalarım</h2>
            <div class="grid-4">
              ${stations.map((stItem) => `
                <div class="card card-pad">
                  <span class="badge badge-amber">${U.escapeHtml(stItem.area)}</span>
                  <h4 class="mt-1">${U.escapeHtml(stItem.name)}</h4>
                  <p class="text-xs text-muted mt-1">${U.escapeHtml(stItem.note)}</p>
                  <div class="text-xs mt-2" style="color:var(--success);font-weight:700">● ${U.escapeHtml(stItem.hours)}</div>
                </div>
              `).join("")}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function bindGuide(app) {
    document.querySelectorAll(".faq-q").forEach((btn) => {
      btn.addEventListener("click", () => {
        btn.closest(".faq-item").classList.toggle("open");
      });
    });

    const form = document.getElementById("lost-item-form");
    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = document.getElementById("li-name").value.trim();
        const phone = document.getElementById("li-phone").value.trim();
        const route = document.getElementById("li-route").value.trim();
        const date = document.getElementById("li-date").value;
        const itemDesc = document.getElementById("li-desc").value.trim();
        const postForum = document.getElementById("li-post-forum").checked;
        const now = new Date().toISOString();

        app.state.lostItems.unshift({
          id: U.uid("lst"),
          reporterName: name,
          phone,
          route,
          date,
          itemDesc,
          status: "İnceleniyor",
          createdAt: now
        });

        if (postForum) {
          app.state.forumTopics.unshift({
            id: U.uid("top"),
            category: "kayip",
            title: "[KAYIP EŞYA] " + route + " güzergahında unutulan eşya",
            content: "Güzergah: " + route + "\nTarih: " + date + "\nAçıklama: " + itemDesc + "\nİletişim: " + name + " (" + phone + ")",
            authorId: app.getCurrentUser().id,
            authorName: name,
            authorRole: "Yolcu Bildirimi",
            pinned: false,
            tags: ["Kayıp Eşya", "Bildirim"],
            photos: [],
            likes: 1,
            views: 1,
            createdAt: now,
            replies: []
          });
        }

        await app.persist();
        form.reset();
        app.toast("Kayıp eşya bildiriminiz kaydedildi!" + (postForum ? " Forumda da yayınlandı." : ""), "success");
      });
    }
  }

  /* ------------------------------------------------------------------------
     6. İLETİŞİM & ONLİNE REZERVASYON
     ------------------------------------------------------------------------ */
  function renderContact(app) {
    const s = app.state.siteSettings;
    const v = app.state.vehicle;
    return `
      <section class="page-hero">
        <div class="container page-hero-inner">
          <div>
            <span class="eyebrow">7/24 İletişim &amp; Rezervasyon</span>
            <h1>Bana Ulaşın &amp; Planlı Yolculuk Oluşturun</h1>
            <p>${U.escapeHtml(v.name)} (${U.escapeHtml(v.plate)}) ile havalimanı transferi, erken saat uçuşu veya şehirler arası yolculuk için hemen rezervasyon yapın.</p>
          </div>
          <a href="tel:+${U.escapeHtml(s.whatsapp)}" class="btn btn-primary btn-lg">📞 ${U.escapeHtml(s.phone)}</a>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="grid-2">
            <div class="card card-pad">
              <h2 style="font-size:1.55rem" class="mb-2">📅 Online Taksi Rezervasyonu</h2>
              <form id="contact-booking-form" class="form-grid">
                <div class="form-row-2">
                  <div class="field">
                    <label for="cb-name">Ad Soyad</label>
                    <input id="cb-name" class="input" required placeholder="Adınız Soyadınız" />
                  </div>
                  <div class="field">
                    <label for="cb-phone">Telefon Numarası</label>
                    <input id="cb-phone" class="input" required placeholder="05XX XXX XX XX" />
                  </div>
                </div>
                <div class="form-row-2">
                  <div class="field">
                    <label for="cb-from">Alınacak Adres</label>
                    <input id="cb-from" class="input" required placeholder="Semt, Cadde, Kapı No" />
                  </div>
                  <div class="field">
                    <label for="cb-to">Gidilecek Adres</label>
                    <input id="cb-to" class="input" required placeholder="Havalimanı, Otel, Adres" />
                  </div>
                </div>
                <div class="form-row-3">
                  <div class="field">
                    <label for="cb-triptype">Yolculuk Türü</label>
                    <select id="cb-triptype" class="select">
                      <option>Şehir İçi</option>
                      <option>Havalimanı Transfer</option>
                      <option>Şehirler Arası</option>
                      <option>Gece Yolculuğu</option>
                    </select>
                  </div>
                  <div class="field">
                    <label for="cb-date">Tarih &amp; Saat</label>
                    <input id="cb-date" type="datetime-local" class="input" required />
                  </div>
                  <div class="field">
                    <label for="cb-pax">Yolcu Sayısı (Maks ${v.passengers})</label>
                    <input id="cb-pax" type="number" min="1" max="${v.passengers}" value="1" class="input" />
                  </div>
                </div>
                <div class="field">
                  <label for="cb-notes">Özel Notlar (Valiz, Çocuk Koltuğu, Uçuş Kodu vb.)</label>
                  <textarea id="cb-notes" class="textarea" placeholder="Varsa uçuş kodunuzu veya özel isteklerinizi yazabilirsiniz..."></textarea>
                </div>
                <button type="submit" class="btn btn-primary btn-lg">Rezervasyon Talebini Gönder</button>
              </form>
            </div>

            <div class="form-grid" style="gap:18px;align-content:start">
              <div class="card card-pad">
                <h3>📍 Şoför &amp; Araç İletişim Bilgileri</h3>
                <div class="divider"></div>
                <div class="form-grid" style="gap:12px">
                  <div>
                    <div class="text-xs text-muted">7/24 DOĞRUDAN HAT</div>
                    <strong style="font-size:1.15rem">${U.escapeHtml(s.phone)}</strong>
                  </div>
                  <div>
                    <div class="text-xs text-muted">ARAÇ &amp; PLAKA</div>
                    <strong>${U.escapeHtml(v.name)} — <span class="fleet-plate">${U.escapeHtml(v.plate)}</span></strong>
                  </div>
                  <div>
                    <div class="text-xs text-muted">E-POSTA</div>
                    <strong>${U.escapeHtml(s.email)}</strong>
                  </div>
                  <div>
                    <div class="text-xs text-muted">DURAK &amp; ADRES</div>
                    <p class="text-sm">${U.escapeHtml(s.address)}</p>
                  </div>
                </div>
              </div>

              <div class="card card-pad" style="background:linear-gradient(135deg,#111622,#1e2738);color:#fff">
                <h3 style="color:#fff">⚡ Hızlı Eylem Kısayolları</h3>
                <p class="text-sm mt-1" style="color:#cbd5e1">Yolculuk sonrası deneyiminizi paylaşın veya topluluk forumumuzda soru sorun.</p>
                <div class="flex-gap mt-2">
                  <a href="#yorumlar" class="btn btn-primary btn-sm" data-route="yorumlar">⭐ Yorum Yaz</a>
                  <a href="#forum" class="btn btn-outline btn-sm" style="color:#fff;border-color:rgba(255,255,255,0.35)" data-route="forum">💬 Foruma Git</a>
                  <a href="#panel/rezervasyonlar" class="btn btn-outline btn-sm" style="color:#fff;border-color:rgba(255,255,255,0.35)" data-route="panel" data-panel-tab="rezervasyonlar">📋 Rezervasyonları Yönet</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function bindContact(app) {
    const form = document.getElementById("contact-booking-form");
    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        app.state.bookings.unshift({
          id: U.uid("bk"),
          customerName: document.getElementById("cb-name").value.trim(),
          phone: document.getElementById("cb-phone").value.trim(),
          from: document.getElementById("cb-from").value.trim(),
          to: document.getElementById("cb-to").value.trim(),
          tripType: document.getElementById("cb-triptype").value,
          dateTime: document.getElementById("cb-date").value.replace("T", " "),
          passengers: Number(document.getElementById("cb-pax").value) || 1,
          notes: document.getElementById("cb-notes").value.trim(),
          estimatedPrice: 0,
          status: "Beklemede",
          createdAt: new Date().toISOString()
        });
        await app.persist();
        form.reset();
        app.toast("Rezervasyonunuz başarıyla oluşturuldu! Panelden anlık yönetebilirsiniz.", "success");
      });
    }
  }

  function getCatName(catId) {
    const found = D.FORUM_CATEGORIES.find((c) => c.id === catId);
    return found ? found.name : "Genel";
  }

  global.SariYolPages = {
    computeReviewStats,
    getStatusBadgeClass,
    renderHome,
    bindHome,
    renderServices,
    bindServices,
    renderCalculator,
    bindCalculator,
    renderGallery,
    bindGallery,
    renderGuide,
    bindGuide,
    renderContact,
    bindContact,
    getCatName
  };
})(window);

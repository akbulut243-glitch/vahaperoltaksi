/* ==========================================================================
   Vahap Erol Taksi — Ana Sayfa, Aracım, Ücret Hesapla, Galeri, Rehber, İletişim
   ========================================================================== */

(function (global) {
  const U = global.SariYolUtils;
  const D = global.SariYolData;
  const I = global.SariYolIcons;

  function computeReviewStats(reviews) {
    const count = reviews.length;
    if (!count) {
      return { avg: "0.0", count: 0, dist: [0, 0, 0, 0, 0], subs: { cleanliness: "0.0", safety: "0.0", punctuality: "0.0", courtesy: "0.0" } };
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

  function statusTagClass(status) {
    if (status === "Müsait") return "tag-green";
    if (status === "Yolcuda") return "tag-ochre";
    return "tag-red";
  }

  function statusDotColor(status) {
    if (status === "Müsait") return "#22c55e";
    if (status === "Yolcuda") return "#e5a900";
    return "#ef4444";
  }

  /* ------------------------------------------------------------------------
     1. ANA SAYFA (Tam Genişlik Editoryal Kapak + Yatay Çağrı Çubuğu)
     ------------------------------------------------------------------------ */
  function renderHome(app) {
    const st = app.state;
    const s = st.siteSettings;
    const v = st.vehicle;
    const owner = st.users.find((u) => u.role === "admin") || st.users[0];
    const stats = computeReviewStats(st.reviews);
    const featuredReviews = st.reviews.slice(0, 3);
    const featuredTopics = st.forumTopics.slice(0, 3);
    const featuredGallery = st.gallery.slice(0, 4);

    return `
      <!-- TAM GENİŞLİK EDİTORYAL KAPAK -->
      <section class="hero-editorial">
        <div class="hero-editorial-bg"></div>
        <div class="hero-editorial-scrim"></div>
        <div class="container hero-editorial-inner">
          <div class="hero-top-row">
            <div class="hero-headline-col">
              <div class="hero-meta-line">
                ${I.trPlate(v.plate, false)}
                <span class="hero-status-chip">
                  <span class="status-dot" style="background:${statusDotColor(v.status)}"></span>
                  ${U.escapeHtml(v.status)} — ${U.escapeHtml(s.station)}
                </span>
              </div>
              <h1>${U.escapeHtml(s.brandName)}.<br /><span>Doğrudan, tek araçla</span> ulaşım.</h1>
              <p class="hero-editorial-lead">${U.escapeHtml(s.bio)}</p>
            </div>

            <div class="hero-stats-rail">
              <div class="hero-stat">
                <strong>${stats.avg} / 5</strong>
                <span>${stats.count} değerlendirme</span>
              </div>
              <div class="hero-stat">
                <strong>${s.experienceYears} yıl</strong>
                <span>Elazığ tecrübesi</span>
              </div>
              <div class="hero-stat">
                <strong>7/24</strong>
                <span>Doğrudan şoför hattı</span>
              </div>
            </div>
          </div>

          <!-- Yatay Hızlı Taksi Çağır Çubuğu -->
          <form id="hero-booking-form" class="booking-dock">
            <div class="booking-dock-grid">
              <div class="dock-field">
                <label for="hb-from">Alınacak Konum</label>
                <input id="hb-from" required placeholder="Örn: Gazi Caddesi / Çaydaçıra" />
              </div>
              <div class="dock-field">
                <label for="hb-to">Gidilecek Adres</label>
                <input id="hb-to" required placeholder="Örn: Elazığ Havalimanı (EZS)" />
              </div>
              <div class="dock-field">
                <label for="hb-name">Ad Soyad</label>
                <input id="hb-name" required placeholder="Adınız" value="${U.escapeHtml(app.getCurrentUser().role === 'member' ? app.getCurrentUser().name : '')}" />
              </div>
              <div class="dock-field">
                <label for="hb-phone">Telefon</label>
                <input id="hb-phone" required placeholder="05XX XXX XX XX" />
              </div>
              <button type="submit" class="btn btn-primary dock-submit">
                ${I.icon("car", 16)} Taksi Çağır
              </button>
            </div>
          </form>
        </div>
      </section>

      <!-- ARACIM & ŞOFÖR TANITIM (ASİMETRİK 55/45) -->
      <section class="section">
        <div class="container">
          <div class="section-head">
            <div>
              <span class="kicker">Araç &amp; Sürücü</span>
              <h2>Her yolculukta aynı araç, aynı standart</h2>
            </div>
            <a href="#aracim" class="btn btn-outline" data-route="aracim">
              Tüm araç detayları ${I.icon("arrowRight", 15)}
            </a>
          </div>

          <div class="split-55-45">
            <div>
              <div class="vehicle-stage" data-lightbox-src="${U.escapeHtml(v.mainImage)}" data-lightbox-title="${U.escapeHtml(v.name)}" data-lightbox-desc="${U.escapeHtml(v.description)}" data-lightbox-meta="${U.escapeHtml(v.plate)}">
                <img src="${U.escapeHtml(v.mainImage)}" alt="${U.escapeHtml(v.name)}" />
              </div>
              <div class="vehicle-thumbs">
                ${(v.photos || [v.mainImage]).slice(0, 4).map((src, idx) => `
                  <div class="vehicle-thumb ${src === v.mainImage ? "active" : ""}" data-lightbox-src="${U.escapeHtml(src)}" data-lightbox-title="${U.escapeHtml(v.name)} (${idx + 1})" data-lightbox-desc="${U.escapeHtml(v.plate)}" data-lightbox-meta="Araç Fotoğrafı">
                    <img src="${U.escapeHtml(src)}" alt="Araç ${idx + 1}" />
                  </div>
                `).join("")}
              </div>
            </div>

            <div>
              <div class="author-row mb-2">
                <img src="${U.escapeHtml(owner.avatar || "assets/images/driver-avatar.jpg")}" alt="${U.escapeHtml(owner.name)}" class="studio-avatar" />
                <div>
                  <strong>${U.escapeHtml(owner.name)}</strong>
                  <div class="text-xs muted">${U.escapeHtml(s.station)}</div>
                </div>
              </div>

              <h3 style="font-size:1.55rem">${U.escapeHtml(v.name)}</h3>
              <p class="muted mt-1">${U.escapeHtml(v.description)}</p>

              <dl class="spec-list mt-2">
                <div class="spec-row"><dt>Plaka</dt><dd class="mono">${U.escapeHtml(v.plate)}</dd></div>
                <div class="spec-row"><dt>Model &amp; Motor</dt><dd>${U.escapeHtml(v.year)} • ${U.escapeHtml(v.fuel)}</dd></div>
                <div class="spec-row"><dt>Kapasite</dt><dd>${v.passengers} Yolcu / ${v.luggage} Valiz</dd></div>
                <div class="spec-row"><dt>Ödeme</dt><dd>Nakit, Temassız POS, Fiş</dd></div>
                <div class="spec-row"><dt>Anlık Durum</dt><dd><span class="tag-pill ${statusTagClass(v.status)}">${U.escapeHtml(v.status)}</span></dd></div>
              </dl>

              <div class="flex-row mt-2">
                <a href="tel:+${U.normalizeWhatsAppTR(s.phone)}" class="btn btn-ink">${I.icon("phone", 15)} ${U.escapeHtml(s.phone)}</a>
                <a href="${U.whatsappUrl(s.phone, "Merhaba, taksi çağırmak istiyorum.")}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">${I.icon("whatsapp", 15)} WhatsApp'tan Ara</a>
                <a href="#ucret-hesapla" class="btn btn-outline" data-route="ucret-hesapla">${I.icon("calc", 15)} Ücret Hesapla</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- HİZMET MATRİSİ (İNCE ÇİZGİLİ MİMARİ GRID) -->
      <section class="section section-surface">
        <div class="container">
          <div class="section-head">
            <div>
              <span class="kicker">Hizmet Alanları</span>
              <h2>Şehir içinden havalimanına eksiksiz düzen</h2>
            </div>
            <a href="#ucret-hesapla" class="btn btn-outline" data-route="ucret-hesapla">
              Taksimetre hesaplayıcı ${I.icon("arrowRight", 15)}
            </a>
          </div>

          <div class="service-matrix">
            <div class="service-cell">
              <div class="service-cell-head"><span class="service-num">01</span>${I.icon("car", 18)}</div>
              <h3>Elazığ Şehir İçi</h3>
              <p>Gazi Caddesi, Çaydaçıra, Abdullahpaşa, Ataşehir ve tüm mahallelere taksimetre esaslı ulaşım.</p>
            </div>
            <div class="service-cell">
              <div class="service-cell-head"><span class="service-num">02</span>${I.icon("plane", 18)}</div>
              <h3>Elazığ Havalimanı (EZS)</h3>
              <p>İniş ve kalkış uçuş saatlerinizi takip ederek terminal kapısında zamanında karşılama.</p>
            </div>
            <div class="service-cell">
              <div class="service-cell-head"><span class="service-num">03</span>${I.icon("route", 18)}</div>
              <h3>Harput, Hazar &amp; Çevre İller</h3>
              <p>Harput, Hazar Gölü, Keban, Malatya, Bingöl, Tunceli ve Diyarbakır için planlı özel yolculuk.</p>
            </div>
            <div class="service-cell">
              <div class="service-cell-head"><span class="service-num">04</span>${I.icon("card", 18)}</div>
              <h3>Temassız POS &amp; Fiş</h3>
              <p>Araç içinde temassız kart ödemesi ve kurumsal harcamalarınız için anında resmi fiş.</p>
            </div>
            <div class="service-cell">
              <div class="service-cell-head"><span class="service-num">05</span>${I.icon("shield", 18)}</div>
              <h3>Çocuk Koltuğu &amp; Aile</h3>
              <p>Önceden ilettiğinizde bagajda hazır çocuk koltuğu ile güvenli aile yolculuğu.</p>
            </div>
            <div class="service-cell">
              <div class="service-cell-head"><span class="service-num">06</span>${I.icon("heart", 18)}</div>
              <h3>Evcil Hayvan Dostu</h3>
              <p>Taşıma çantalı kedi ve köpek dostlarınızla veteriner veya şehir içi ulaşımında ek ücret yok.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- EDİTORYAL YOLCU DEĞERLENDİRMELERİ -->
      <section class="section">
        <div class="container">
          <div class="section-head">
            <div>
              <span class="kicker">Yolcu Değerlendirmeleri — ${stats.avg} / 5.0</span>
              <h2>Yolculuk sonrası bırakılan notlar</h2>
            </div>
            <div class="flex-row">
              <a href="#yorumlar" class="btn btn-ink" data-route="yorumlar">Yorum Yaz / Tümü (${st.reviews.length})</a>
              ${app.isPanelAuthenticated() ? `<a href="#panel/yorumlar" class="btn btn-outline" data-route="panel" data-panel-tab="yorumlar">Yanıtla</a>` : ""}
            </div>
          </div>

          <div class="quote-strip">
            ${featuredReviews.map((rev) => `
              <article class="quote-col">
                <div class="flex-between">
                  ${U.renderStars(rev.rating, 5, 14)}
                  <span class="mono text-xs muted">${U.timeAgoTR(rev.createdAt)}</span>
                </div>
                <h4 style="font-size:1.05rem">${U.escapeHtml(rev.title)}</h4>
                <p class="quote-body">“${U.escapeHtml(rev.comment.slice(0, 175))}${rev.comment.length > 175 ? "..." : ""}”</p>
                <div class="flex-between" style="padding-top:10px;border-top:1px solid var(--line)">
                  <div>
                    <strong class="text-sm">${U.escapeHtml(rev.authorName)}</strong>
                    <div class="text-xs muted">${U.escapeHtml(rev.route || "Şehir İçi")}</div>
                  </div>
                  ${rev.replies && rev.replies.length
                    ? `<span class="tag-pill tag-green">Yanıtlandı</span>`
                    : `<span class="tag-pill tag-red">Bekliyor</span>`}
                </div>
              </article>
            `).join("")}
          </div>
        </div>
      </section>

      <!-- FORUM & GALERİ İKİLİ BÖLÜM -->
      <section class="section section-surface">
        <div class="container">
          <div class="split-2">
            <div>
              <div class="flex-between mb-2">
                <div>
                  <span class="kicker">Topluluk Forumu</span>
                  <h2 style="font-size:1.65rem">Güncel başlıklar</h2>
                </div>
                <a href="#forum" class="btn btn-outline btn-sm" data-route="forum">Tüm forum ${I.icon("arrowRight", 14)}</a>
              </div>
              <div class="thread-list">
                ${featuredTopics.map((t) => `
                  <div class="thread-row" style="grid-template-columns:1fr auto" data-open-topic="${t.id}">
                    <div>
                      <span class="tag-pill tag-ochre" style="margin-bottom:6px">${U.escapeHtml(getCatName(t.category))}</span>
                      <h4 class="thread-title">${U.escapeHtml(t.title)}</h4>
                      <div class="thread-meta">
                        <span>${U.escapeHtml(t.authorName)}</span>
                        <span>·</span>
                        <span>${U.timeAgoTR(t.createdAt)}</span>
                      </div>
                    </div>
                    <div class="mono text-xs muted">${(t.replies || []).length} yanıt</div>
                  </div>
                `).join("")}
              </div>
            </div>

            <div>
              <div class="flex-between mb-2">
                <div>
                  <span class="kicker">Fotoğraf Arşivi</span>
                  <h2 style="font-size:1.65rem">Aracımdan kareler</h2>
                </div>
                <a href="#galeri" class="btn btn-outline btn-sm" data-route="galeri">Galeriye git ${I.icon("arrowRight", 14)}</a>
              </div>
              <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px">
                ${featuredGallery.map((g) => `
                  <div class="gallery-figure" style="cursor:pointer" data-lightbox-src="${U.escapeHtml(g.image)}" data-lightbox-title="${U.escapeHtml(g.title)}" data-lightbox-desc="${U.escapeHtml(g.description)}" data-lightbox-meta="${U.escapeHtml(g.category)}">
                    <div class="gallery-img-box"><img src="${U.escapeHtml(g.image)}" alt="${U.escapeHtml(g.title)}" /></div>
                  </div>
                `).join("")}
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
        app.state.bookings.unshift({
          id: U.uid("bk"),
          customerName: document.getElementById("hb-name").value.trim(),
          phone: document.getElementById("hb-phone").value.trim(),
          from: document.getElementById("hb-from").value.trim(),
          to: document.getElementById("hb-to").value.trim(),
          tripType: "Şehir İçi",
          dateTime: new Date().toLocaleString("tr-TR"),
          passengers: 1,
          notes: "Ana sayfa hızlı çağrı",
          estimatedPrice: 0,
          status: "Beklemede",
          createdAt: new Date().toISOString()
        });
        await app.persist();
        form.reset();
        app.toast("Çağrı kaydınız oluşturuldu. Kullanıcı Paneli üzerinden takip edebilirsiniz.", "success");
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
     2. ARACIM & HİZMETLER
     ------------------------------------------------------------------------ */
  let selectedVehiclePhoto = null;

  function renderServices(app) {
    const st = app.state;
    const s = st.siteSettings;
    const v = st.vehicle;
    const owner = st.users.find((u) => u.role === "admin") || st.users[0];
    const photos = (v.photos && v.photos.length) ? v.photos : [v.mainImage];
    const activeImg = (selectedVehiclePhoto && photos.includes(selectedVehiclePhoto)) ? selectedVehiclePhoto : v.mainImage;

    return `
      <section class="page-head">
        <div class="container page-head-inner">
          <div>
            <span class="kicker">Tek Araç • Özel Hizmet</span>
            <h1>${U.escapeHtml(v.name)}</h1>
            <p>Doğrudan şoförüyle iletişime geçeceğiniz, bakımlı ve sigara içilmeyen tek araç hizmet detayları.</p>
          </div>
          <div class="flex-row">
            <button type="button" class="btn btn-primary" data-action="open-quick-booking">${I.icon("car", 15)} Aracı Çağır</button>
            ${app.isPanelAuthenticated() ? `<a href="#panel/medya" class="btn btn-outline" data-route="panel" data-panel-tab="medya">${I.icon("upload", 15)} Araç Fotoğrafı Ekle</a>` : ""}
          </div>
        </div>
      </section>

      <section class="section-tight">
        <div class="container">
          <div class="split-55-45">
            <div>
              <div class="vehicle-stage" data-lightbox-src="${U.escapeHtml(activeImg)}" data-lightbox-title="${U.escapeHtml(v.name)}" data-lightbox-desc="${U.escapeHtml(v.description)}" data-lightbox-meta="${U.escapeHtml(v.plate)}">
                <img src="${U.escapeHtml(activeImg)}" alt="${U.escapeHtml(v.name)}" />
              </div>
              <div class="vehicle-thumbs">
                ${photos.map((src, i) => `
                  <button type="button" class="vehicle-thumb ${src === activeImg ? "active" : ""}" style="padding:0" data-pick-vphoto="${U.escapeHtml(src)}" aria-label="Araç fotoğrafı ${i + 1}">
                    <img src="${U.escapeHtml(src)}" alt="Araç ${i + 1}" />
                  </button>
                `).join("")}
              </div>
            </div>

            <div class="panel panel-pad">
              <div class="flex-between mb-2">
                ${I.trPlate(v.plate, false)}
                <span class="tag-pill ${statusTagClass(v.status)}">${U.escapeHtml(v.status)}</span>
              </div>

              <p class="muted text-sm">${U.escapeHtml(v.description)}</p>

              <dl class="spec-list mt-2">
                <div class="spec-row"><dt>Araç</dt><dd>${U.escapeHtml(v.name)}</dd></div>
                <div class="spec-row"><dt>Model Yılı</dt><dd class="mono">${U.escapeHtml(v.year)}</dd></div>
                <div class="spec-row"><dt>Motor / Yakıt</dt><dd>${U.escapeHtml(v.fuel)}</dd></div>
                <div class="spec-row"><dt>Yolcu Kapasitesi</dt><dd>${v.passengers} kişi</dd></div>
                <div class="spec-row"><dt>Bagaj Kapasitesi</dt><dd>${v.luggage} büyük valiz</dd></div>
                <div class="spec-row"><dt>Sürücü</dt><dd>${U.escapeHtml(owner.name)} (${s.experienceYears} yıl)</dd></div>
              </dl>

              <div class="mt-2">
                <div class="text-xs muted" style="font-weight:600;margin-bottom:8px">DONANIM &amp; ÖZELLİKLER</div>
                <div class="flex-row" style="gap:6px">
                  ${(v.features || []).map((f) => `<span class="tag-pill">${I.icon("check", 12)} ${U.escapeHtml(f)}</span>`).join("")}
                </div>
              </div>

              <div class="divider"></div>
              <div class="flex-row">
                <button type="button" class="btn btn-ink" data-action="open-quick-booking">Rezervasyon Yap</button>
                <a href="${U.whatsappUrl(s.phone, "Merhaba, taksi müsaitlik durumunu öğrenebilir miyim?")}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">${I.icon("whatsapp", 15)} WhatsApp'tan Ara</a>
                ${app.isPanelAuthenticated() ? `<a href="#panel/ayarlar" class="btn btn-outline" data-route="panel" data-panel-tab="ayarlar">${I.icon("edit", 14)} Bilgileri Düzenle</a>` : ""}
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function bindServices(app) {
    document.querySelectorAll("[data-pick-vphoto]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedVehiclePhoto = btn.dataset.pickVphoto;
        app.render();
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. ÜCRET HESAPLAMA & TAKSİMETRE
     ------------------------------------------------------------------------ */
  let calcState = {
    from: "Gazi Caddesi / İzzetpaşa",
    to: "Elazığ Havalimanı (EZS)",
    km: 12,
    waitMin: 4
  };
  let showAddPresetInline = false;

  function calculateFare(tariffs, cs) {
    const opening = Number(tariffs.opening);
    const distanceCost = Number(cs.km) * Number(tariffs.perKm);
    const waitCost = Number(cs.waitMin) * Number(tariffs.waitPerMin);
    const minFare = Number(tariffs.minFare);

    const rawRide = opening + distanceCost + waitCost;
    const appliedMin = rawRide < minFare;
    const rideSubtotal = Math.max(rawRide, minFare);

    return {
      opening,
      distanceCost,
      waitCost,
      minFare,
      appliedMin,
      total: Math.round(rideSubtotal)
    };
  }

  function renderMeterBody(v, res) {
    return `
      <div class="flex-between">
        <span class="mono text-xs" style="color:var(--ochre);letter-spacing:0.08em">TAKSİMETRE ÖZETİ</span>
        <span class="mono text-xs" style="color:#9a978f">${U.escapeHtml(v.plate)}</span>
      </div>
      <h3 class="mt-2" style="color:#faf9f5;font-size:1.15rem">${U.escapeHtml(calcState.from || "Başlangıç")} → ${U.escapeHtml(calcState.to || "Varış")}</h3>

      <div class="meter-screen">
        <div>
          <div class="mono text-xs" style="color:#9a978f">TAHMİNİ TUTAR</div>
          <div class="mono text-xs" style="color:#b7b4aa;margin-top:2px">${calcState.km} km · ~${Math.max(5, Math.round(calcState.km * 1.6 + calcState.waitMin))} dk</div>
        </div>
        <div class="meter-digits">${res.total.toLocaleString("tr-TR")} ₺</div>
      </div>

      <div class="meter-lines">
        <div class="meter-line"><span>Açılış ücreti</span><strong>${Math.round(res.opening)} ₺</strong></div>
        <div class="meter-line"><span>Mesafe (${calcState.km} km)</span><strong>${Math.round(res.distanceCost)} ₺</strong></div>
        <div class="meter-line"><span>Bekleme / trafik (${calcState.waitMin} dk)</span><strong>${Math.round(res.waitCost)} ₺</strong></div>
        ${res.appliedMin ? `<div class="meter-line" style="color:var(--ochre)"><span>İndi-bindi taban ücreti</span><strong>${Math.round(res.minFare)} ₺</strong></div>` : ""}
      </div>

      <button type="button" class="btn btn-primary btn-lg btn-block" id="calc-book-btn">
        ${I.icon("car", 16)} Bu güzergahla rezervasyon oluştur
      </button>
      <p class="text-xs mt-2" style="color:#8f8c83;text-align:center">
        Tahmini hesaplamadır; ödeme yolculuk sonundaki resmi taksimetre tutarına göre yapılır.
      </p>
    `;
  }

  function renderCalculator(app) {
    const tariffs = app.state.siteSettings.tariffs;
    const v = app.state.vehicle;
    const routes = app.state.presetRoutes || [];
    const isAdmin = app.isPanelAuthenticated();
    const res = calculateFare(tariffs, calcState);

    return `
      <section class="page-head">
        <div class="container page-head-inner">
          <div>
            <span class="kicker">Şeffaf Ücretlendirme</span>
            <h1>Taksimetre &amp; Ücret Hesaplama</h1>
            <p>Mesafe ve olası bekleme süresini seçerek Elazığ içi ve çevre güzergahların tahmini taksimetre tutarını görün.</p>
          </div>
          ${isAdmin ? `<a href="#panel/ayarlar" class="btn btn-outline" data-route="panel" data-panel-tab="ayarlar">${I.icon("sliders", 15)} Tarife &amp; Güzergah Ayarları</a>` : ""}
        </div>
      </section>

      <section class="section-tight">
        <div class="container">
          <div class="calc-layout">
            <div class="panel panel-pad">
              <div class="flex-between" style="margin-bottom:10px">
                <div class="text-xs muted" style="font-weight:600">SIK KULLANILAN GÜZERGAHLAR (${routes.length})</div>
                ${isAdmin ? `
                  <button type="button" class="btn btn-outline btn-sm" id="toggle-add-route-btn">
                    ${I.icon("plus", 13)} ${showAddPresetInline ? "Formu Kapat" : "Güzergah Ekle"}
                  </button>
                ` : ""}
              </div>

              ${isAdmin && showAddPresetInline ? `
                <form id="inline-add-route-form" class="panel-subtle form-stack mb-2" style="padding:14px;gap:10px">
                  <div class="form-row-2">
                    <div class="field"><label for="ir-from">Başlangıç</label><input id="ir-from" class="input" required placeholder="Örn: Gazi Caddesi" /></div>
                    <div class="field"><label for="ir-to">Varış</label><input id="ir-to" class="input" required placeholder="Örn: Elazığ Havalimanı" /></div>
                  </div>
                  <div class="form-row-2">
                    <div class="field"><label for="ir-km">Mesafe (km)</label><input id="ir-km" type="number" min="1" max="500" value="10" required class="input mono" /></div>
                    <div class="field"><label for="ir-wait">Tahmini Bekleme (dk)</label><input id="ir-wait" type="number" min="0" max="90" value="4" required class="input mono" /></div>
                  </div>
                  <div class="flex-row">
                    <button type="submit" class="btn btn-primary btn-sm">Güzergahı Kaydet</button>
                    <button type="button" class="btn btn-ghost btn-sm" id="cancel-add-route-btn">Vazgeç</button>
                  </div>
                </form>
              ` : ""}

              <div class="preset-strip">
                ${routes.length ? routes.map((r, idx) => `
                  <span class="preset-pill-wrap">
                    <button type="button" class="preset-pill" data-preset-idx="${idx}">${U.escapeHtml(r.label)} <span class="mono muted">(${r.km} km)</span></button>
                    ${isAdmin ? `<button type="button" class="preset-del-btn" data-del-preset="${U.escapeHtml(r.id)}" title="Bu güzergahı sil" aria-label="Güzergahı sil">×</button>` : ""}
                  </span>
                `).join("") : `<span class="text-xs muted">Kayıtlı güzergah yok.</span>`}
              </div>

              <div class="divider"></div>

              <div class="form-stack">
                <div class="form-row-2">
                  <div class="field">
                    <label for="calc-from">Başlangıç</label>
                    <input id="calc-from" class="input" value="${U.escapeHtml(calcState.from)}" />
                  </div>
                  <div class="field">
                    <label for="calc-to">Varış</label>
                    <input id="calc-to" class="input" value="${U.escapeHtml(calcState.to)}" />
                  </div>
                </div>

                <div class="field">
                  <label for="calc-km-range">Tahmini Mesafe</label>
                  <div class="range-row">
                    <input id="calc-km-range" type="range" min="1" max="150" step="1" value="${calcState.km}" />
                    <span class="range-readout" id="calc-km-val">${calcState.km} km</span>
                  </div>
                </div>

                <div class="field">
                  <label for="calc-wait-range">Trafik / Bekleme Süresi</label>
                  <div class="range-row">
                    <input id="calc-wait-range" type="range" min="0" max="90" step="1" value="${calcState.waitMin}" />
                    <span class="range-readout" id="calc-wait-val">${calcState.waitMin} dk</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="taximeter-card" id="calc-receipt">
              ${renderMeterBody(v, res)}
            </div>
          </div>

          <div class="panel mt-3" style="overflow:hidden">
            <div style="overflow-x:auto">
              <table class="clean-table">
                <thead>
                  <tr>
                    <th>Tarife Kalemi</th>
                    <th>Güncel Tutar</th>
                    <th>Uygulama</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td><strong>Taksimetre açılış</strong></td><td class="mono"><strong>${tariffs.opening} ₺</strong></td><td class="muted">Yolculuk başlangıcında sabit açılış</td></tr>
                  <tr><td><strong>Kilometre başı</strong></td><td class="mono"><strong>${tariffs.perKm} ₺ / km</strong></td><td class="muted">Kat edilen her kilometre için</td></tr>
                  <tr><td><strong>Kısa mesafe (indi-bindi)</strong></td><td class="mono"><strong>${tariffs.minFare} ₺</strong></td><td class="muted">Minimum yolculuk taban ücreti</td></tr>
                  <tr><td><strong>Bekleme süresi</strong></td><td class="mono"><strong>${tariffs.waitPerMin} ₺ / dk</strong></td><td class="muted">Yoğun trafik ve talebe özel bekleme</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function bindCalculator(app) {
    const routes = app.state.presetRoutes || [];

    document.querySelectorAll("[data-preset-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = routes[Number(btn.dataset.presetIdx)];
        if (!p) return;
        calcState.from = p.from;
        calcState.to = p.to;
        calcState.km = p.km;
        calcState.waitMin = p.waitMin || 0;
        app.render();
      });
    });

    const toggleAddBtn = document.getElementById("toggle-add-route-btn");
    if (toggleAddBtn) toggleAddBtn.addEventListener("click", () => { showAddPresetInline = !showAddPresetInline; app.render(); });
    const cancelAddBtn = document.getElementById("cancel-add-route-btn");
    if (cancelAddBtn) cancelAddBtn.addEventListener("click", () => { showAddPresetInline = false; app.render(); });

    const inlineForm = document.getElementById("inline-add-route-form");
    if (inlineForm) {
      inlineForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const from = document.getElementById("ir-from").value.trim();
        const to = document.getElementById("ir-to").value.trim();
        const km = Math.max(1, Number(document.getElementById("ir-km").value) || 1);
        const waitMin = Math.max(0, Number(document.getElementById("ir-wait").value) || 0);
        app.state.presetRoutes = app.state.presetRoutes || [];
        app.state.presetRoutes.push({
          id: U.uid("rt"),
          label: `${from} – ${to}`,
          from,
          to,
          km,
          waitMin
        });
        showAddPresetInline = false;
        await app.persist();
        app.toast("Yeni güzergah eklendi.", "success");
        app.render();
      });
    }

    document.querySelectorAll("[data-del-preset]").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        e.stopPropagation();
        const id = btn.dataset.delPreset;
        app.state.presetRoutes = (app.state.presetRoutes || []).filter((r) => r.id !== id);
        await app.persist();
        app.toast("Güzergah silindi.", "success");
        app.render();
      });
    });

    const fromEl = document.getElementById("calc-from");
    const toEl = document.getElementById("calc-to");
    const kmEl = document.getElementById("calc-km-range");
    const waitEl = document.getElementById("calc-wait-range");

    const bindBookBtn = () => {
      const b = document.getElementById("calc-book-btn");
      if (b) {
        b.addEventListener("click", () => {
          const res = calculateFare(app.state.siteSettings.tariffs, calcState);
          app.openQuickBookingModal({ from: calcState.from, to: calcState.to, estimatedPrice: res.total });
        });
      }
    };

    const syncMeter = () => {
      const res = calculateFare(app.state.siteSettings.tariffs, calcState);
      const kv = document.getElementById("calc-km-val");
      const wv = document.getElementById("calc-wait-val");
      if (kv) kv.textContent = calcState.km + " km";
      if (wv) wv.textContent = calcState.waitMin + " dk";
      const box = document.getElementById("calc-receipt");
      if (box) {
        box.innerHTML = renderMeterBody(app.state.vehicle, res);
        bindBookBtn();
      }
    };

    if (fromEl) fromEl.addEventListener("input", () => { calcState.from = fromEl.value; syncMeter(); });
    if (toEl) toEl.addEventListener("input", () => { calcState.to = toEl.value; syncMeter(); });
    if (kmEl) kmEl.addEventListener("input", () => { calcState.km = Number(kmEl.value); syncMeter(); });
    if (waitEl) waitEl.addEventListener("input", () => { calcState.waitMin = Number(waitEl.value); syncMeter(); });

    bindBookBtn();
  }

  /* ------------------------------------------------------------------------
     4. GALERİ
     ------------------------------------------------------------------------ */
  let galleryCat = "Tümü";
  let showGalleryUpload = false;
  let galleryPendingImage = null;

  function renderGallery(app) {
    const categories = ["Tümü", "Aracım", "İç Mekan", "Elazığ", "Durak", "Yolcu Kareleri"];
    const items = app.state.gallery.filter((g) => galleryCat === "Tümü" || g.category === galleryCat);

    return `
      <section class="page-head">
        <div class="container page-head-inner">
          <div>
            <span class="kicker">Fotoğraf Arşivi</span>
            <h1>Galeri</h1>
            <p>${U.escapeHtml(app.state.vehicle.name)} aracımın fotoğrafları, kabin detayları ve Elazığ'dan kareler.</p>
          </div>
          <div class="flex-row">
            ${app.isPanelAuthenticated() ? `
              <button type="button" class="btn btn-ink" id="toggle-gallery-upload-btn">${I.icon("upload", 15)} Fotoğraf Yükle</button>
              <a href="#panel/medya" class="btn btn-outline" data-route="panel" data-panel-tab="medya">Medya Merkezi</a>
            ` : `
              <a href="#panel/medya" class="btn btn-outline" data-route="panel" data-panel-tab="medya">${I.icon("lock", 14)} Fotoğraf Yüklemek İçin Giriş</a>
            `}
          </div>
        </div>
      </section>

      <section class="section-tight">
        <div class="container">
          ${showGalleryUpload ? `
            <div class="panel panel-pad mb-2">
              <div class="flex-between mb-2">
                <h3>Galeriye Fotoğraf Ekle</h3>
                <button type="button" class="btn btn-ghost btn-sm" id="close-gallery-upload">Kapat</button>
              </div>
              <form id="quick-gallery-upload-form" class="form-stack">
                <div class="form-row-2">
                  <div class="field">
                    <label for="qg-title">Başlık</label>
                    <input id="qg-title" class="input" required placeholder="Örn: Sabah vardiyası öncesi" />
                  </div>
                  <div class="field">
                    <label for="qg-cat">Kategori</label>
                    <select id="qg-cat" class="select">
                      <option>Aracım</option>
                      <option>İç Mekan</option>
                      <option>Elazığ</option>
                      <option>Durak</option>
                      <option>Yolcu Kareleri</option>
                    </select>
                  </div>
                </div>
                <div class="field">
                  <label for="qg-desc">Kısa not</label>
                  <input id="qg-desc" class="input" placeholder="İsteğe bağlı açıklama" />
                </div>
                <div class="field">
                  <label for="qg-file">Görsel dosyası</label>
                  <input id="qg-file" type="file" accept="image/*" class="input" />
                  ${galleryPendingImage ? `<div class="preview-strip"><div class="preview-thumb"><img src="${galleryPendingImage.dataUrl}" alt="Önizleme" /></div></div>` : ""}
                </div>
                <div><button type="submit" class="btn btn-primary">Yayınla</button></div>
              </form>
            </div>
          ` : ""}

          <div class="tab-strip mb-2">
            ${categories.map((c) => `
              <button type="button" class="tab-chip ${galleryCat === c ? "active" : ""}" data-gal-cat="${U.escapeHtml(c)}">${U.escapeHtml(c)}</button>
            `).join("")}
          </div>

          ${items.length ? `
            <div class="gallery-masonry">
              ${items.map((g) => `
                <figure class="gallery-figure" style="margin:0">
                  <div class="gallery-img-box" data-lightbox-src="${U.escapeHtml(g.image)}" data-lightbox-title="${U.escapeHtml(g.title)}" data-lightbox-desc="${U.escapeHtml(g.description)}" data-lightbox-meta="${U.escapeHtml(g.category + ' · ' + g.uploaderName)}">
                    <img src="${U.escapeHtml(g.image)}" alt="${U.escapeHtml(g.title)}" />
                  </div>
                  <figcaption class="gallery-cap">
                    <div class="flex-between">
                      <span class="tag-pill">${U.escapeHtml(g.category)}</span>
                      <button type="button" class="btn btn-ghost btn-sm" data-like-gallery="${g.id}">
                        ${I.icon("heart", 14)} <span class="mono">${g.likes || 0}</span>
                      </button>
                    </div>
                    <strong class="text-sm">${U.escapeHtml(g.title)}</strong>
                    <span class="text-xs muted">${U.escapeHtml(g.description || "")}</span>
                    <span class="text-xs muted">${U.escapeHtml(g.uploaderName)} · ${U.timeAgoTR(g.createdAt)}</span>
                  </figcaption>
                </figure>
              `).join("")}
            </div>
          ` : `<div class="panel empty-box"><h3>Bu kategoride fotoğraf yok</h3><p class="mt-1">Yukarıdan ilk fotoğrafı ekleyebilirsiniz.</p></div>`}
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
          app.toast("Lütfen önce bir görsel seçin.", "error");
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
        app.toast("Fotoğraf galeriye eklendi.", "success");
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
      { q: "Taksimetre açılışında ve kısa mesafede ücret nasıl uygulanır?", a: "Yolculuk resmi açılış ücreti ile başlar. Varışta taksimetre tutarı kısa mesafe (indi-bindi) tabanının altındaysa taban ücret, üzerindeyse taksimetrede yazan tutar ödenir." },
      { q: "Kredi kartı veya temassız ödeme geçerli mi?", a: "Evet, araçta temassız POS cihazı mevcuttur. Nakit, banka kartı ve kredi kartı ile ödeme yapabilirsiniz." },
      { q: "Havalimanı transferinde uçuş rötar yaparsa ne oluyor?", a: "Rezervasyon sırasında uçuş kodunuzu paylaştığınızda iniş saatinizi canlı takip ediyorum; uçağın gerçek inişine göre çıkış kapısında bekliyorum." },
      { q: "Valiz için ekstra ücret alınıyor mu?", a: "Hayır. Bagaja sığan standart yolcu valizleri için herhangi bir ek ücret talep edilmez." },
      { q: "Araçta eşya unutursam nasıl ulaşabilirim?", a: "Aşağıdaki kayıp eşya formunu doldurabilir veya doğrudan " + s.phone + " numaralı telefonumdan arayabilirsiniz. Her yolculuk sonrası arka koltuğu kontrol ediyorum." },
      { q: "Evcil hayvanla yolculuk yapılabilir mi?", a: "Taşıma kutusu veya koruyucu örtü ile seyahat eden kedi ve köpekler için hiçbir ek ücret olmadan hizmet veriyorum." }
    ];

    return `
      <section class="page-head">
        <div class="container page-head-inner">
          <div>
            <span class="kicker">Yolcu Rehberi</span>
            <h1>Sık Sorulan Sorular &amp; Kayıp Eşya</h1>
            <p>Taksimetre işleyişi, ödeme seçenekleri, durak bilgileri ve unutulan eşya bildirim formu.</p>
          </div>
          <a href="#forum" class="btn btn-outline" data-route="forum">${I.icon("messages", 15)} Forumda Sor</a>
        </div>
      </section>

      <section class="section-tight">
        <div class="container">
          <div class="split-2">
            <div>
              <h2 style="font-size:1.45rem" class="mb-2">Sık Sorulan Sorular</h2>
              <div class="faq-stack">
                ${faqs.map((f, idx) => `
                  <div class="faq-row ${idx === 0 ? "open" : ""}">
                    <button type="button" class="faq-btn">
                      <span>${U.escapeHtml(f.q)}</span>
                      <span class="faq-ic">${I.icon("chevronDown", 17)}</span>
                    </button>
                    <div class="faq-ans">${U.escapeHtml(f.a)}</div>
                  </div>
                `).join("")}
              </div>
            </div>

            <div class="panel panel-pad">
              <span class="kicker">Bildirim</span>
              <h3 style="font-size:1.35rem">Kayıp Eşya Bildirimi</h3>
              <p class="text-sm muted mt-1 mb-2">Araçta unuttuğunuz eşyanın detayını bırakın; kaydınız hem bana hem de dilerseniz forum panosuna iletilir.</p>
              <form id="lost-item-form" class="form-stack">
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
                    <input id="li-route" class="input" required placeholder="Örn: Gazi Caddesi – Çaydaçıra" />
                  </div>
                  <div class="field">
                    <label for="li-date">Tarih</label>
                    <input id="li-date" type="date" class="input" value="${new Date().toISOString().slice(0, 10)}" />
                  </div>
                </div>
                <div class="field">
                  <label for="li-desc">Eşya Detayı</label>
                  <textarea id="li-desc" class="textarea" required placeholder="Renk, marka veya ayırt edici bilgi..."></textarea>
                </div>
                <label class="flex-row text-sm" style="cursor:pointer">
                  <input type="checkbox" id="li-post-forum" checked />
                  <span>Forum kayıp eşya bölümünde de yayınla</span>
                </label>
                <button type="submit" class="btn btn-ink">Bildirimi Gönder</button>
              </form>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function bindGuide(app) {
    document.querySelectorAll(".faq-btn").forEach((btn) => {
      btn.addEventListener("click", () => btn.closest(".faq-row").classList.toggle("open"));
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
            title: "Kayıp Eşya: " + route + " hattında unutulan eşya",
            content: "Güzergah: " + route + "\nTarih: " + date + "\nAçıklama: " + itemDesc + "\nİletişim: " + name + " (" + phone + ")",
            authorId: app.getCurrentUser().id,
            authorName: name,
            authorRole: "Yolcu Bildirimi",
            pinned: false,
            tags: ["Kayıp Eşya"],
            photos: [],
            likes: 1,
            views: 1,
            createdAt: now,
            replies: []
          });
        }

        await app.persist();
        form.reset();
        app.toast("Kayıp eşya bildiriminiz kaydedildi.", "success");
      });
    }
  }

  /* ------------------------------------------------------------------------
     6. İLETİŞİM & REZERVASYON
     ------------------------------------------------------------------------ */
  function renderContact(app) {
    const s = app.state.siteSettings;
    const v = app.state.vehicle;
    return `
      <section class="page-head">
        <div class="container page-head-inner">
          <div>
            <span class="kicker">İletişim &amp; Planlı Yolculuk</span>
            <h1>Doğrudan İletişim &amp; Rezervasyon</h1>
            <p>Erken saat havalimanı transferi veya planlı şehir içi yolculuklarınız için rezervasyon bırakabilirsiniz.</p>
          </div>
          <div class="flex-row">
            <a href="tel:+${U.normalizeWhatsAppTR(s.phone)}" class="btn btn-primary btn-lg">${I.icon("phone", 16)} ${U.escapeHtml(s.phone)}</a>
            <a href="${U.whatsappUrl(s.phone, "Merhaba, taksi için ulaşmak istiyorum.")}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-lg">${I.icon("whatsapp", 16)} WhatsApp'tan Ara</a>
          </div>
        </div>
      </section>

      <section class="section-tight">
        <div class="container">
          <div class="split-55-45">
            <div class="panel panel-pad">
              <h2 style="font-size:1.45rem" class="mb-2">Online Rezervasyon Formu</h2>
              <form id="contact-booking-form" class="form-stack">
                <div class="form-row-2">
                  <div class="field">
                    <label for="cb-name">Ad Soyad</label>
                    <input id="cb-name" class="input" required placeholder="Adınız Soyadınız" />
                  </div>
                  <div class="field">
                    <label for="cb-phone">Telefon</label>
                    <input id="cb-phone" class="input" required placeholder="05XX XXX XX XX" />
                  </div>
                </div>
                <div class="form-row-2">
                  <div class="field">
                    <label for="cb-from">Alınacak Adres</label>
                    <input id="cb-from" class="input" required placeholder="Semt, cadde, bina" />
                  </div>
                  <div class="field">
                    <label for="cb-to">Gidilecek Adres</label>
                    <input id="cb-to" class="input" required placeholder="Havalimanı, otel veya adres" />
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
                    <label for="cb-pax">Yolcu (Maks ${v.passengers})</label>
                    <input id="cb-pax" type="number" min="1" max="${v.passengers}" value="1" class="input" />
                  </div>
                </div>
                <div class="field">
                  <label for="cb-notes">Özel Notlar</label>
                  <textarea id="cb-notes" class="textarea" placeholder="Valiz sayısı, çocuk koltuğu veya uçuş kodu..."></textarea>
                </div>
                <button type="submit" class="btn btn-ink btn-lg">Rezervasyon Talebi Gönder</button>
              </form>
            </div>

            <div class="panel panel-pad">
              <div class="flex-between mb-2">
                <h3>İletişim Bilgileri</h3>
                ${I.trPlate(v.plate, true)}
              </div>
              <dl class="spec-list">
                <div class="spec-row"><dt>Telefon</dt><dd class="mono"><a href="tel:+${U.normalizeWhatsAppTR(s.phone)}">${U.escapeHtml(s.phone)}</a></dd></div>
                <div class="spec-row"><dt>WhatsApp</dt><dd><a href="${U.whatsappUrl(s.phone, "Merhaba, taksi için yazıyorum.")}" target="_blank" rel="noopener noreferrer" style="color:#168049;font-weight:700">WhatsApp ile Ara / Yaz →</a></dd></div>
                <div class="spec-row"><dt>E-Posta</dt><dd>${U.escapeHtml(s.email)}</dd></div>
                <div class="spec-row"><dt>Durak</dt><dd>${U.escapeHtml(s.station)}</dd></div>
                <div class="spec-row"><dt>Adres</dt><dd>${U.escapeHtml(s.address)}</dd></div>
                <div class="spec-row"><dt>Araç</dt><dd>${U.escapeHtml(v.name)}</dd></div>
                <div class="spec-row"><dt>Çalışma</dt><dd>7/24 (Randevulu &amp; Anlık)</dd></div>
              </dl>
              <div class="flex-row mt-2">
                <a href="#yorumlar" class="btn btn-outline btn-sm" data-route="yorumlar">Yorum Yaz</a>
                <a href="#forum" class="btn btn-outline btn-sm" data-route="forum">Foruma Katıl</a>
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
        app.toast("Rezervasyonunuz kaydedildi.", "success");
      });
    }
  }

  function getCatName(catId) {
    const found = D.FORUM_CATEGORIES.find((c) => c.id === catId);
    return found ? found.name : "Genel";
  }

  global.SariYolPages = {
    computeReviewStats,
    statusTagClass,
    statusDotColor,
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

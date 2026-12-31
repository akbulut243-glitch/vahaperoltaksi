/* ==========================================================================
   SarıYol Taksi — Yorumlar, Değerlendirmeler, Fotoğraflı İnceleme & Cevap Yazma
   ========================================================================== */

(function (global) {
  const U = global.SariYolUtils;
  const D = global.SariYolData;

  let filterMode = "tumu"; // tumu, 5, 4, low, photos, unanswered
  let sortMode = "newest"; // newest, highest, helpful
  let openReplyReviewId = null;

  // Yeni yorum formu geçici durumu
  let formState = {
    rating: 5,
    cleanliness: 5,
    safety: 5,
    punctuality: 5,
    courtesy: 5,
    photos: []
  };

  function renderStarPicker(name, value, small) {
    let html = `<div class="star-picker ${small ? "star-picker-sm" : ""}" data-star-picker="${name}">`;
    for (let i = 1; i <= 5; i++) {
      html += `<button type="button" class="star-pick-btn ${i <= value ? "filled" : ""}" data-star-val="${i}" aria-label="${i} yıldız">★</button>`;
    }
    html += `</div>`;
    return html;
  }

  function getFilteredReviews(reviews) {
    let list = reviews.slice();
    if (filterMode === "5") list = list.filter((r) => Number(r.rating) === 5);
    else if (filterMode === "4") list = list.filter((r) => Number(r.rating) === 4);
    else if (filterMode === "low") list = list.filter((r) => Number(r.rating) <= 3);
    else if (filterMode === "photos") list = list.filter((r) => r.photos && r.photos.length > 0);
    else if (filterMode === "unanswered") list = list.filter((r) => !r.replies || r.replies.length === 0);

    if (sortMode === "highest") {
      list.sort((a, b) => b.rating - a.rating || new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortMode === "helpful") {
      list.sort((a, b) => (b.helpfulCount || 0) - (a.helpfulCount || 0));
    } else {
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return list;
  }

  function renderReviews(app) {
    const reviews = app.state.reviews;
    const stats = global.SariYolPages.computeReviewStats(reviews);
    const filtered = getFilteredReviews(reviews);
    const unansweredCount = reviews.filter((r) => !r.replies || r.replies.length === 0).length;
    const user = app.getCurrentUser();
    const isStaff = user.role === "admin" || user.role === "driver";

    return `
      <section class="page-hero">
        <div class="container page-hero-inner">
          <div>
            <span class="eyebrow">Yolcu Değerlendirmeleri &amp; Puanlama</span>
            <h1>Yorumlar, Puanlar &amp; Şoför Yanıtları</h1>
            <p>Gerçek yolculuk deneyimlerini inceleyin, yıldızlı ve fotoğraflı değerlendirmenizi paylaşın veya gelen yorumlara doğrudan yanıt yazın.</p>
          </div>
          <div class="flex-gap">
            <a href="#yorum-yaz-karti" class="btn btn-primary" id="scroll-to-review-form">✍️ Yeni Yorum Yaz</a>
            <a href="#panel/yorumlar" class="btn btn-outline" style="color:#fff;border-color:rgba(255,255,255,0.35)" data-route="panel" data-panel-tab="yorumlar">📥 Panel Yorum Kutusu (${unansweredCount} Bekleyen)</a>
          </div>
        </div>
      </section>

      <section class="section-sm">
        <div class="container">
          <!-- Özet Puan Panosu -->
          <div class="card card-pad mb-2">
            <div class="rating-summary-grid">
              <div class="big-score-box">
                <div class="big-score-num">${stats.avg}</div>
                <div class="mt-1">${U.renderStars(Math.round(Number(stats.avg)))}</div>
                <div class="text-xs mt-1" style="color:#cbd5e1">${stats.count} Değerlendirme</div>
              </div>

              <div class="rating-bars">
                ${[5, 4, 3, 2, 1].map((star) => {
                  const cnt = stats.dist[star - 1] || 0;
                  const pct = stats.count ? Math.round((cnt / stats.count) * 100) : 0;
                  return `
                    <div class="rating-bar-row">
                      <span>${star} Yıldız</span>
                      <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
                      <span style="text-align:right">${cnt}</span>
                    </div>
                  `;
                }).join("")}
              </div>

              <div class="sub-ratings-list">
                <div class="sub-rating-row"><span>✨ Araç Temizliği</span><strong>${stats.subs.cleanliness} / 5</strong></div>
                <div class="sub-rating-row"><span>🛡️ Sürüş Güvenliği</span><strong>${stats.subs.safety} / 5</strong></div>
                <div class="sub-rating-row"><span>⏱️ Dakiklik &amp; Hız</span><strong>${stats.subs.punctuality} / 5</strong></div>
                <div class="sub-rating-row"><span>😊 Nezaket &amp; İletişim</span><strong>${stats.subs.courtesy} / 5</strong></div>
              </div>
            </div>
          </div>

          <div class="reviews-layout mt-3">
            <!-- Sol: Filtreler + Yorum Listesi -->
            <div>
              <div class="flex-between mb-2">
                <div class="filter-bar">
                  <button type="button" class="pill-btn ${filterMode === "tumu" ? "active" : ""}" data-rev-filter="tumu">Tümü (${reviews.length})</button>
                  <button type="button" class="pill-btn ${filterMode === "5" ? "active" : ""}" data-rev-filter="5">5 ★</button>
                  <button type="button" class="pill-btn ${filterMode === "4" ? "active" : ""}" data-rev-filter="4">4 ★</button>
                  <button type="button" class="pill-btn ${filterMode === "photos" ? "active" : ""}" data-rev-filter="photos">📷 Fotoğraflı</button>
                  <button type="button" class="pill-btn ${filterMode === "unanswered" ? "active" : ""}" data-rev-filter="unanswered">⏳ Cevap Bekleyen (${unansweredCount})</button>
                </div>

                <select id="rev-sort-select" class="select" style="width:auto;padding:8px 12px;font-size:0.84rem">
                  <option value="newest" ${sortMode === "newest" ? "selected" : ""}>En Yeni</option>
                  <option value="highest" ${sortMode === "highest" ? "selected" : ""}>En Yüksek Puan</option>
                  <option value="helpful" ${sortMode === "helpful" ? "selected" : ""}>En Faydalı</option>
                </select>
              </div>

              <div class="form-grid" style="gap:16px">
                ${filtered.length ? filtered.map((rev) => renderReviewCard(rev, user, isStaff)).join("") : `
                  <div class="card empty-state">
                    <h3>Bu filtreye uygun yorum bulunamadı</h3>
                    <p>Filtreyi temizleyebilir veya sağ taraftan yeni bir değerlendirme ekleyebilirsiniz.</p>
                  </div>
                `}
              </div>
            </div>

            <!-- Sağ: Yeni Yorum & Değerlendirme Formu -->
            <aside class="card card-pad" id="yorum-yaz-karti" style="position:sticky;top:90px">
              <span class="eyebrow">Deneyimini Paylaş</span>
              <h3 style="font-size:1.35rem" class="mb-2">Yeni Yorum &amp; Değerlendirme</h3>
              <form id="new-review-form" class="form-grid">
                <div class="field">
                  <label>Genel Puanınız (${formState.rating} / 5)</label>
                  ${renderStarPicker("rating", formState.rating, false)}
                </div>

                <div class="card" style="padding:12px 14px;background:var(--surface-alt);display:grid;gap:8px">
                  <div class="flex-between text-xs"><strong>Araç Temizliği</strong>${renderStarPicker("cleanliness", formState.cleanliness, true)}</div>
                  <div class="flex-between text-xs"><strong>Sürüş Güvenliği</strong>${renderStarPicker("safety", formState.safety, true)}</div>
                  <div class="flex-between text-xs"><strong>Dakiklik</strong>${renderStarPicker("punctuality", formState.punctuality, true)}</div>
                  <div class="flex-between text-xs"><strong>Nezaket &amp; İletişim</strong>${renderStarPicker("courtesy", formState.courtesy, true)}</div>
                </div>

                <div class="field">
                  <label for="rev-author">Adınız Soyadınız</label>
                  <input id="rev-author" class="input" required value="${U.escapeHtml(user.name)}" placeholder="Adınız Soyadınız" />
                </div>

                <div class="form-row-2">
                  <div class="field">
                    <label for="rev-route">Güzergah</label>
                    <input id="rev-route" class="input" placeholder="Örn: Beşiktaş → İGA" />
                  </div>
                  <div class="field">
                    <label for="rev-triptype">Yolculuk Türü</label>
                    <select id="rev-triptype" class="select">
                      <option>Şehir İçi</option>
                      <option>Havalimanı Transfer</option>
                      <option>Şehirler Arası</option>
                      <option>Gece Yolculuğu</option>
                    </select>
                  </div>
                </div>

                <div class="field">
                  <label for="rev-title">Yorum Başlığı</label>
                  <input id="rev-title" class="input" required placeholder="Örn: Çok temiz araç ve güler yüzlü şoför" />
                </div>

                <div class="field">
                  <label for="rev-comment">Detaylı Değerlendirmeniz</label>
                  <textarea id="rev-comment" class="textarea" required placeholder="Yolculuk deneyiminizi anlatın..."></textarea>
                </div>

                <div class="field">
                  <label for="rev-photo-input">📸 Fotoğraf Ekle (İsteğe Bağlı, Çoklu Seçilebilir)</label>
                  <input id="rev-photo-input" type="file" accept="image/*" multiple class="input" />
                  ${formState.photos.length ? `
                    <div class="upload-preview-grid">
                      ${formState.photos.map((p, idx) => `
                        <div class="upload-preview-item">
                          <img src="${p.dataUrl}" alt="Önizleme" />
                          <button type="button" class="upload-remove-btn" data-remove-rev-photo="${idx}" title="Kaldır">×</button>
                        </div>
                      `).join("")}
                    </div>
                  ` : ""}
                </div>

                <button type="submit" class="btn btn-primary btn-lg btn-block">Değerlendirmeyi Yayınla</button>
              </form>
            </aside>
          </div>
        </div>
      </section>
    `;
  }

  function renderReviewCard(rev, user, isStaff) {
    const isReplyOpen = openReplyReviewId === rev.id;
    const replies = rev.replies || [];
    const sr = rev.subRatings || {};

    return `
      <article class="card review-card" id="review-${rev.id}">
        <div class="review-head">
          <div class="author-row">
            <div class="avatar-circle">${U.initials(rev.authorName)}</div>
            <div>
              <div class="flex-gap" style="gap:7px">
                <strong>${U.escapeHtml(rev.authorName)}</strong>
                <span class="badge badge-muted">${U.escapeHtml(rev.tripType || rev.vehicleType || "Şehir İçi")}</span>
                ${replies.length === 0 ? `<span class="badge badge-danger">Cevap Bekliyor</span>` : `<span class="badge badge-success">Yanıtlandı</span>`}
              </div>
              <div class="text-xs text-muted">${U.escapeHtml(rev.route || "Şehir İçi Yolculuk")} • ${U.timeAgoTR(rev.createdAt)}</div>
            </div>
          </div>
          <div style="text-align:right">
            ${U.renderStars(rev.rating)}
            <div class="text-xs text-muted">${rev.rating}.0 / 5.0</div>
          </div>
        </div>

        <div>
          <h4 style="font-size:1.08rem">${U.escapeHtml(rev.title)}</h4>
          <p class="text-sm mt-1" style="white-space:pre-line">${U.escapeHtml(rev.comment)}</p>
        </div>

        <div class="feature-chips">
          <span class="feature-chip">✨ Temizlik: ${sr.cleanliness || rev.rating}/5</span>
          <span class="feature-chip">🛡️ Güvenlik: ${sr.safety || rev.rating}/5</span>
          <span class="feature-chip">⏱️ Dakiklik: ${sr.punctuality || rev.rating}/5</span>
          <span class="feature-chip">😊 İletişim: ${sr.courtesy || rev.rating}/5</span>
        </div>

        ${rev.photos && rev.photos.length ? `
          <div class="review-photos">
            ${rev.photos.map((src, i) => `
              <img src="${U.escapeHtml(src)}" alt="Yorum fotoğrafı ${i + 1}" class="review-photo-thumb"
                data-lightbox-src="${U.escapeHtml(src)}"
                data-lightbox-title="${U.escapeHtml(rev.title)}"
                data-lightbox-desc="${U.escapeHtml(rev.authorName + ' tarafından yüklendi')}"
                data-lightbox-meta="${U.escapeHtml(rev.route || 'Yorum Fotoğrafı')}" />
            `).join("")}
          </div>
        ` : ""}

        ${replies.length ? `
          <div class="review-replies-list">
            ${replies.map((rep) => `
              <div class="review-reply-box ${rep.isOfficial ? "official" : ""}">
                <div class="flex-between">
                  <div class="flex-gap" style="gap:6px">
                    <strong>${rep.isOfficial ? "🚖 " : "💬 "}${U.escapeHtml(rep.authorName)}</strong>
                    <span class="badge ${rep.isOfficial ? "badge-dark" : "badge-muted"}">${U.escapeHtml(rep.authorRole || "Üye")}</span>
                  </div>
                  <div class="flex-gap" style="gap:6px">
                    <span class="text-xs text-muted">${U.timeAgoTR(rep.createdAt)}</span>
                    ${(isStaff || rep.authorId === user.id) ? `
                      <button type="button" class="btn btn-ghost btn-sm" style="padding:2px 7px;color:var(--danger)" data-delete-rev-reply="${rev.id}:${rep.id}" title="Cevabı sil">Sil</button>
                    ` : ""}
                  </div>
                </div>
                <p class="text-sm mt-1" style="white-space:pre-line">${U.escapeHtml(rep.text)}</p>
              </div>
            `).join("")}
          </div>
        ` : ""}

        <div class="review-actions">
          <div class="flex-gap">
            <button type="button" class="btn btn-ghost btn-sm" data-helpful-rev="${rev.id}">👍 Faydalı (${rev.helpfulCount || 0})</button>
            <button type="button" class="btn ${isReplyOpen ? "btn-primary" : "btn-outline"} btn-sm" data-toggle-reply="${rev.id}">
              💬 ${isReplyOpen ? "Cevap Kutusunu Kapat" : "Cevap Yaz"}
            </button>
          </div>
          ${isStaff ? `
            <button type="button" class="btn btn-ghost btn-sm" style="color:var(--danger)" data-delete-review="${rev.id}">🗑️ Yorumu Sil</button>
          ` : ""}
        </div>

        ${isReplyOpen ? `
          <form class="inline-reply-form" data-reply-form="${rev.id}">
            <div class="flex-between">
              <strong class="text-sm">${U.escapeHtml(user.name)} (${U.escapeHtml(user.roleLabel)}) olarak cevap yazıyorsunuz:</strong>
            </div>
            ${isStaff ? `
              <div class="quick-replies">
                ${D.QUICK_REPLY_TEMPLATES.map((tpl, idx) => `
                  <button type="button" class="quick-reply-chip" data-quick-tpl="${idx}">⚡ Hazır Cevap #${idx + 1}</button>
                `).join("")}
              </div>
            ` : ""}
            <textarea class="textarea" name="replyText" rows="3" required placeholder="Bu yoruma nazik ve açıklayıcı cevabınızı yazın..."></textarea>
            <div class="flex-gap">
              <button type="submit" class="btn btn-primary btn-sm">Cevabı Yayınla</button>
              <button type="button" class="btn btn-ghost btn-sm" data-cancel-reply>Vazgeç</button>
            </div>
          </form>
        ` : ""}
      </article>
    `;
  }

  function bindReviews(app) {
    const scrollBtn = document.getElementById("scroll-to-review-form");
    if (scrollBtn) {
      scrollBtn.addEventListener("click", (e) => {
        e.preventDefault();
        const target = document.getElementById("yorum-yaz-karti");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    document.querySelectorAll("[data-rev-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        filterMode = btn.dataset.revFilter;
        app.render();
      });
    });

    const sortSel = document.getElementById("rev-sort-select");
    if (sortSel) {
      sortSel.addEventListener("change", () => {
        sortMode = sortSel.value;
        app.render();
      });
    }

    // Yıldız seçiciler
    document.querySelectorAll("[data-star-picker]").forEach((picker) => {
      const key = picker.dataset.starPicker;
      picker.querySelectorAll("[data-star-val]").forEach((btn) => {
        btn.addEventListener("click", () => {
          formState[key] = Number(btn.dataset.starVal);
          picker.querySelectorAll("[data-star-val]").forEach((b) => {
            b.classList.toggle("filled", Number(b.dataset.starVal) <= formState[key]);
          });
          if (key === "rating") {
            const label = picker.previousElementSibling;
            if (label) label.textContent = `Genel Puanınız (${formState.rating} / 5)`;
          }
        });
      });
    });

    // Fotoğraf yükleme (Yeni yorum)
    const photoInput = document.getElementById("rev-photo-input");
    if (photoInput) {
      photoInput.addEventListener("change", async () => {
        const files = Array.from(photoInput.files || []).slice(0, 4);
        for (const f of files) {
          try {
            const processed = await U.processImageFile(f);
            formState.photos.push(processed);
          } catch (err) {
            app.toast(err.message, "error");
          }
        }
        app.render();
      });
    }

    document.querySelectorAll("[data-remove-rev-photo]").forEach((btn) => {
      btn.addEventListener("click", () => {
        formState.photos.splice(Number(btn.dataset.removeRevPhoto), 1);
        app.render();
      });
    });

    // Yeni yorum gönderme
    const newForm = document.getElementById("new-review-form");
    if (newForm) {
      newForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const user = app.getCurrentUser();
        const authorName = document.getElementById("rev-author").value.trim() || user.name;
        const route = document.getElementById("rev-route").value.trim() || "Şehir İçi Yolculuk";
        const tripType = document.getElementById("rev-triptype").value;
        const title = document.getElementById("rev-title").value.trim();
        const comment = document.getElementById("rev-comment").value.trim();
        const now = new Date().toISOString();

        const uploadedUrls = formState.photos.map((p) => p.dataUrl);
        formState.photos.forEach((p) => {
          app.state.mediaLibrary.unshift({
            id: U.uid("med"),
            title: title + " (Yorum Fotoğrafı)",
            category: "Yolcu Kareleri",
            target: "Yorum",
            dataUrl: p.dataUrl,
            sizeKB: p.sizeKB,
            uploadedBy: authorName,
            createdAt: now
          });
        });

        app.state.reviews.unshift({
          id: U.uid("rev"),
          authorId: user.id,
          authorName,
          rating: formState.rating,
          subRatings: {
            cleanliness: formState.cleanliness,
            safety: formState.safety,
            punctuality: formState.punctuality,
            courtesy: formState.courtesy
          },
          route,
          tripType,
          title,
          comment,
          photos: uploadedUrls,
          helpfulCount: 0,
          createdAt: now,
          replies: []
        });

        formState = { rating: 5, cleanliness: 5, safety: 5, punctuality: 5, courtesy: 5, photos: [] };
        await app.persist();
        app.toast("Değerlendirmeniz başarıyla yayınlandı! Teşekkür ederiz.", "success");
        app.render();
      });
    }

    // Faydalı buldum
    document.querySelectorAll("[data-helpful-rev]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const rev = app.state.reviews.find((r) => r.id === btn.dataset.helpfulRev);
        if (rev) {
          rev.helpfulCount = (rev.helpfulCount || 0) + 1;
          await app.persist();
          app.render();
        }
      });
    });

    // Cevap kutusunu aç/kapa
    document.querySelectorAll("[data-toggle-reply]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.toggleReply;
        openReplyReviewId = openReplyReviewId === id ? null : id;
        app.render();
      });
    });

    document.querySelectorAll("[data-cancel-reply]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openReplyReviewId = null;
        app.render();
      });
    });

    // Hazır cevap şablonu ekle
    document.querySelectorAll("[data-quick-tpl]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const form = btn.closest("form");
        const ta = form && form.querySelector("textarea[name='replyText']");
        if (ta) {
          ta.value = D.QUICK_REPLY_TEMPLATES[Number(btn.dataset.quickTpl)] || "";
          ta.focus();
        }
      });
    });

    // Yorum cevabı gönder
    document.querySelectorAll("[data-reply-form]").forEach((form) => {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const revId = form.dataset.replyForm;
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
        openReplyReviewId = null;
        await app.persist();
        app.toast("Yoruma cevabınız yayınlandı!", "success");
        app.render();
      });
    });

    // Cevap sil
    document.querySelectorAll("[data-delete-rev-reply]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const [revId, repId] = btn.dataset.deleteRevReply.split(":");
        const rev = app.state.reviews.find((r) => r.id === revId);
        if (!rev) return;
        rev.replies = (rev.replies || []).filter((r) => r.id !== repId);
        await app.persist();
        app.toast("Cevap silindi.", "success");
        app.render();
      });
    });

    // Yorum sil (admin)
    document.querySelectorAll("[data-delete-review]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.deleteReview;
        app.state.reviews = app.state.reviews.filter((r) => r.id !== id);
        await app.persist();
        app.toast("Yorum kaldırıldı.", "success");
        app.render();
      });
    });
  }

  global.SariYolReviews = {
    renderReviews,
    bindReviews
  };
})(window);

/* ==========================================================================
   Vahap Erol Taksi — Yolcu Yorumları, Değerlendirmeler & Cevap Yazma (Editoryal)
   ========================================================================== */

(function (global) {
  const U = global.SariYolUtils;
  const D = global.SariYolData;
  const I = global.SariYolIcons;

  let filterMode = "tumu";
  let sortMode = "newest";
  let openReplyReviewId = null;

  let formState = {
    rating: 5,
    cleanliness: 5,
    safety: 5,
    punctuality: 5,
    courtesy: 5,
    photos: []
  };

  function renderStarPicker(name, value, size) {
    const sz = size || 22;
    let html = `<div class="star-picker" data-star-picker="${name}">`;
    for (let i = 1; i <= 5; i++) {
      html += `<button type="button" class="star-pick-btn ${i <= value ? "filled" : ""}" data-star-val="${i}" aria-label="${i} yıldız">${I.starSolid(i <= value, sz)}</button>`;
    }
    html += `</div>`;
    return html;
  }

  function getFilteredReviews(reviews) {
    let list = reviews.slice();
    if (filterMode === "5") list = list.filter((r) => Number(r.rating) === 5);
    else if (filterMode === "4") list = list.filter((r) => Number(r.rating) === 4);
    else if (filterMode === "photos") list = list.filter((r) => r.photos && r.photos.length > 0);
    else if (filterMode === "unanswered") list = list.filter((r) => !r.replies || r.replies.length === 0);

    if (sortMode === "highest") list.sort((a, b) => b.rating - a.rating || new Date(b.createdAt) - new Date(a.createdAt));
    else if (sortMode === "helpful") list.sort((a, b) => (b.helpfulCount || 0) - (a.helpfulCount || 0));
    else list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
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
      <section class="page-head">
        <div class="container page-head-inner">
          <div>
            <span class="kicker">Yolcu Değerlendirmeleri</span>
            <h1>Yorumlar &amp; Puanlama</h1>
            <p>Yolculuk sonrası bırakılan değerlendirmeleri okuyun, fotoğraflı yorum paylaşın veya gelen yorumlara yanıt verin.</p>
          </div>
          <div class="flex-row">
            <a href="#yorum-yaz-alani" class="btn btn-ink" id="scroll-to-review-form">${I.icon("edit", 15)} Yorum Yaz</a>
            ${isStaff ? `<a href="#panel/yorumlar" class="btn btn-outline" data-route="panel" data-panel-tab="yorumlar">Panel Yanıt Kutusu (${unansweredCount})</a>` : ""}
          </div>
        </div>
      </section>

      <section class="section-tight">
        <div class="container">
          <!-- Özet Puan Panosu -->
          <div class="panel panel-pad mb-2">
            <div class="rating-board">
              <div class="score-monolith">
                <div class="score-big">${stats.avg}</div>
                <div class="mt-1">${U.renderStars(Math.round(Number(stats.avg)), 5, 16)}</div>
                <div class="text-xs muted mt-1">${stats.count} onaylı değerlendirme</div>
              </div>

              <div class="bar-list">
                ${[5, 4, 3, 2, 1].map((star) => {
                  const cnt = stats.dist[star - 1] || 0;
                  const pct = stats.count ? Math.round((cnt / stats.count) * 100) : 0;
                  return `
                    <div class="bar-row">
                      <span class="mono">${star} yıldız</span>
                      <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
                      <span class="mono" style="text-align:right">${cnt}</span>
                    </div>
                  `;
                }).join("")}
              </div>

              <div class="sub-meters">
                <div class="sub-meter-row"><span class="muted">Araç temizliği</span><strong class="mono">${stats.subs.cleanliness} / 5</strong></div>
                <div class="sub-meter-row"><span class="muted">Sürüş güvenliği</span><strong class="mono">${stats.subs.safety} / 5</strong></div>
                <div class="sub-meter-row"><span class="muted">Dakiklik</span><strong class="mono">${stats.subs.punctuality} / 5</strong></div>
                <div class="sub-meter-row" style="border-bottom:none"><span class="muted">İletişim &amp; nezaket</span><strong class="mono">${stats.subs.courtesy} / 5</strong></div>
              </div>
            </div>
          </div>

          <div class="reviews-grid mt-3">
            <!-- Sol: İnce Çizgili Yorum Akışı -->
            <div>
              <div class="flex-between mb-2">
                <div class="tab-strip">
                  <button type="button" class="tab-chip ${filterMode === "tumu" ? "active" : ""}" data-rev-filter="tumu">Tümü (${reviews.length})</button>
                  <button type="button" class="tab-chip ${filterMode === "5" ? "active" : ""}" data-rev-filter="5">5 Yıldız</button>
                  <button type="button" class="tab-chip ${filterMode === "4" ? "active" : ""}" data-rev-filter="4">4 Yıldız</button>
                  <button type="button" class="tab-chip ${filterMode === "photos" ? "active" : ""}" data-rev-filter="photos">Fotoğraflı</button>
                  <button type="button" class="tab-chip ${filterMode === "unanswered" ? "active" : ""}" data-rev-filter="unanswered">Cevap Bekleyen (${unansweredCount})</button>
                </div>

                <select id="rev-sort-select" class="select" style="width:auto;padding:7px 11px;font-size:0.82rem">
                  <option value="newest" ${sortMode === "newest" ? "selected" : ""}>En Yeni</option>
                  <option value="highest" ${sortMode === "highest" ? "selected" : ""}>En Yüksek Puan</option>
                  <option value="helpful" ${sortMode === "helpful" ? "selected" : ""}>En Faydalı</option>
                </select>
              </div>

              ${filtered.length ? `
                <div class="review-stream">
                  ${filtered.map((rev) => renderReviewEntry(rev, user, isStaff)).join("")}
                </div>
              ` : `<div class="panel empty-box"><h3>Bu filtrede yorum yok</h3><p class="mt-1">Filtreyi değiştirebilir veya sağdan yeni bir değerlendirme bırakabilirsiniz.</p></div>`}
            </div>

            <!-- Sağ: Yeni Yorum Formu -->
            <aside class="panel panel-pad" id="yorum-yaz-alani" style="position:sticky;top:90px">
              <span class="kicker">Değerlendirme Bırak</span>
              <h3 style="font-size:1.3rem" class="mb-2">Yolculuğunuzu puanlayın</h3>
              <form id="new-review-form" class="form-stack">
                <div class="field">
                  <label>Genel Puan (${formState.rating} / 5)</label>
                  ${renderStarPicker("rating", formState.rating, 24)}
                </div>

                <div class="panel-subtle" style="padding:12px 14px;display:grid;gap:8px">
                  <div class="flex-between text-xs"><span class="muted">Temizlik</span>${renderStarPicker("cleanliness", formState.cleanliness, 15)}</div>
                  <div class="flex-between text-xs"><span class="muted">Güvenlik</span>${renderStarPicker("safety", formState.safety, 15)}</div>
                  <div class="flex-between text-xs"><span class="muted">Dakiklik</span>${renderStarPicker("punctuality", formState.punctuality, 15)}</div>
                  <div class="flex-between text-xs"><span class="muted">İletişim</span>${renderStarPicker("courtesy", formState.courtesy, 15)}</div>
                </div>

                <div class="field">
                  <label for="rev-author">Adınız Soyadınız</label>
                  <input id="rev-author" class="input" required value="${U.escapeHtml(isStaff ? user.name : "")}" placeholder="Adınız Soyadınız" />
                </div>

                <div class="form-row-2">
                  <div class="field">
                    <label for="rev-route">Güzergah</label>
                    <input id="rev-route" class="input" placeholder="Gazi Cd. – EZS" />
                  </div>
                  <div class="field">
                    <label for="rev-triptype">Yolculuk Türü</label>
                    <select id="rev-triptype" class="select">
                      <option>Şehir İçi</option>
                      <option>Havalimanı Transfer</option>
                      <option>Harput / Gezi</option>
                      <option>Şehirler Arası</option>
                      <option>Gece Yolculuğu</option>
                    </select>
                  </div>
                </div>

                <div class="field">
                  <label for="rev-title">Başlık</label>
                  <input id="rev-title" class="input" required placeholder="Kısa bir özet" />
                </div>

                <div class="field">
                  <label for="rev-comment">Yorumunuz</label>
                  <textarea id="rev-comment" class="textarea" required placeholder="Yolculuk deneyiminizi yazın..."></textarea>
                </div>

                <div class="field">
                  <label for="rev-photo-input">Fotoğraf ekle (isteğe bağlı)</label>
                  <input id="rev-photo-input" type="file" accept="image/*" multiple class="input" />
                  ${formState.photos.length ? `
                    <div class="preview-strip">
                      ${formState.photos.map((p, idx) => `
                        <div class="preview-thumb">
                          <img src="${p.dataUrl}" alt="Önizleme" />
                          <button type="button" class="preview-rm" data-remove-rev-photo="${idx}">×</button>
                        </div>
                      `).join("")}
                    </div>
                  ` : ""}
                </div>

                <button type="submit" class="btn btn-primary btn-lg btn-block">Yorumu Yayınla</button>
              </form>
            </aside>
          </div>
        </div>
      </section>
    `;
  }

  function renderReviewEntry(rev, user, isStaff) {
    const isReplyOpen = openReplyReviewId === rev.id;
    const replies = rev.replies || [];
    const sr = rev.subRatings || {};

    return `
      <article class="review-entry" id="review-${rev.id}">
        <div class="flex-between">
          <div class="author-row">
            <div class="monogram">${U.initials(rev.authorName)}</div>
            <div>
              <div class="flex-row" style="gap:7px">
                <strong>${U.escapeHtml(rev.authorName)}</strong>
                <span class="tag-pill">${U.escapeHtml(rev.tripType || "Şehir İçi")}</span>
                ${replies.length === 0 ? `<span class="tag-pill tag-red">Cevap bekliyor</span>` : ""}
              </div>
              <div class="text-xs muted">${U.escapeHtml(rev.route || "Şehir İçi")} · ${U.timeAgoTR(rev.createdAt)}</div>
            </div>
          </div>
          <div style="text-align:right">
            ${U.renderStars(rev.rating, 5, 14)}
            <div class="mono text-xs muted">${rev.rating}.0</div>
          </div>
        </div>

        <div>
          <h4 style="font-size:1.05rem">${U.escapeHtml(rev.title)}</h4>
          <p class="mt-1" style="white-space:pre-line;color:var(--ink-2)">${U.escapeHtml(rev.comment)}</p>
        </div>

        <div class="flex-row text-xs muted" style="gap:14px">
          <span>Temizlik <strong class="mono">${sr.cleanliness || rev.rating}/5</strong></span>
          <span>Güvenlik <strong class="mono">${sr.safety || rev.rating}/5</strong></span>
          <span>Dakiklik <strong class="mono">${sr.punctuality || rev.rating}/5</strong></span>
          <span>İletişim <strong class="mono">${sr.courtesy || rev.rating}/5</strong></span>
        </div>

        ${rev.photos && rev.photos.length ? `
          <div class="photo-strip">
            ${rev.photos.map((src, i) => `
              <img src="${U.escapeHtml(src)}" alt="Yorum fotoğrafı ${i + 1}"
                data-lightbox-src="${U.escapeHtml(src)}"
                data-lightbox-title="${U.escapeHtml(rev.title)}"
                data-lightbox-desc="${U.escapeHtml(rev.authorName)}"
                data-lightbox-meta="${U.escapeHtml(rev.route || 'Yorum')}" />
            `).join("")}
          </div>
        ` : ""}

        ${replies.length ? `
          <div class="reply-thread">
            ${replies.map((rep) => `
              <div class="reply-block ${rep.isOfficial ? "official" : ""}">
                <div class="flex-between">
                  <div class="flex-row" style="gap:7px">
                    <strong class="text-sm">${U.escapeHtml(rep.authorName)}</strong>
                    <span class="tag-pill ${rep.isOfficial ? "tag-ink" : ""}">${U.escapeHtml(rep.authorRole || "Üye")}</span>
                  </div>
                  <div class="flex-row" style="gap:8px">
                    <span class="text-xs muted">${U.timeAgoTR(rep.createdAt)}</span>
                    ${(isStaff || rep.authorId === user.id) ? `
                      <button type="button" class="btn btn-ghost btn-sm" style="color:var(--red);padding:2px 6px" data-delete-rev-reply="${rev.id}:${rep.id}">Sil</button>
                    ` : ""}
                  </div>
                </div>
                <p class="text-sm mt-1" style="white-space:pre-line">${U.escapeHtml(rep.text)}</p>
              </div>
            `).join("")}
          </div>
        ` : ""}

        <div class="flex-between">
          <div class="flex-row">
            <button type="button" class="btn btn-ghost btn-sm" data-helpful-rev="${rev.id}">
              ${I.icon("thumbsUp", 14)} Faydalı <span class="mono">(${rev.helpfulCount || 0})</span>
            </button>
            <button type="button" class="btn ${isReplyOpen ? "btn-ink" : "btn-outline"} btn-sm" data-toggle-reply="${rev.id}">
              ${I.icon("message", 14)} ${isReplyOpen ? "Kapat" : "Cevap Yaz"}
            </button>
          </div>
          ${isStaff ? `<button type="button" class="btn btn-ghost btn-sm" style="color:var(--red)" data-delete-review="${rev.id}">${I.icon("trash", 14)} Sil</button>` : ""}
        </div>

        ${isReplyOpen ? `
          <form class="inline-composer" data-reply-form="${rev.id}">
            ${isStaff ? `
              <div class="text-xs muted"><strong>${U.escapeHtml(user.name)}</strong> (${U.escapeHtml(user.roleLabel)}) olarak yanıtlıyorsunuz</div>
              <div class="tpl-strip">
                ${D.QUICK_REPLY_TEMPLATES.map((tpl, idx) => `
                  <button type="button" class="tpl-btn" data-quick-tpl="${idx}">Hazır yanıt ${idx + 1}</button>
                `).join("")}
              </div>
            ` : `
              <div class="field">
                <label>Adınız Soyadınız</label>
                <input class="input" name="replyAuthor" required placeholder="Adınız Soyadınız" />
              </div>
            `}
            <textarea class="textarea" name="replyText" rows="3" required placeholder="Yanıtınızı yazın..."></textarea>
            <div class="flex-row">
              <button type="submit" class="btn btn-primary btn-sm">Yanıtı Yayınla</button>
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
        const t = document.getElementById("yorum-yaz-alani");
        if (t) t.scrollIntoView({ behavior: "smooth" });
      });
    }

    document.querySelectorAll("[data-rev-filter]").forEach((btn) => {
      btn.addEventListener("click", () => { filterMode = btn.dataset.revFilter; app.render(); });
    });

    const sortSel = document.getElementById("rev-sort-select");
    if (sortSel) sortSel.addEventListener("change", () => { sortMode = sortSel.value; app.render(); });

    document.querySelectorAll("[data-star-picker]").forEach((picker) => {
      const key = picker.dataset.starPicker;
      picker.querySelectorAll("[data-star-val]").forEach((btn) => {
        btn.addEventListener("click", () => {
          formState[key] = Number(btn.dataset.starVal);
          picker.querySelectorAll("[data-star-val]").forEach((b) => {
            const active = Number(b.dataset.starVal) <= formState[key];
            b.classList.toggle("filled", active);
            const svg = b.querySelector("svg");
            if (svg) {
              svg.classList.toggle("filled", active);
              svg.classList.toggle("empty", !active);
            }
          });
          if (key === "rating") {
            const label = picker.previousElementSibling;
            if (label) label.textContent = `Genel Puan (${formState.rating} / 5)`;
          }
        });
      });
    });

    const photoInput = document.getElementById("rev-photo-input");
    if (photoInput) {
      photoInput.addEventListener("change", async () => {
        for (const f of Array.from(photoInput.files || []).slice(0, 4)) {
          try { formState.photos.push(await U.processImageFile(f)); }
          catch (err) { app.toast(err.message, "error"); }
        }
        app.render();
      });
    }

    document.querySelectorAll("[data-remove-rev-photo]").forEach((btn) => {
      btn.addEventListener("click", () => { formState.photos.splice(Number(btn.dataset.removeRevPhoto), 1); app.render(); });
    });

    const newForm = document.getElementById("new-review-form");
    if (newForm) {
      newForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const user = app.getCurrentUser();
        const authorName = document.getElementById("rev-author").value.trim() || user.name;
        const route = document.getElementById("rev-route").value.trim() || "Şehir İçi";
        const tripType = document.getElementById("rev-triptype").value;
        const title = document.getElementById("rev-title").value.trim();
        const comment = document.getElementById("rev-comment").value.trim();
        const now = new Date().toISOString();

        const uploadedUrls = formState.photos.map((p) => p.dataUrl);
        formState.photos.forEach((p) => {
          app.state.mediaLibrary.unshift({
            id: U.uid("med"),
            title: title + " (Yorum)",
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
        app.toast("Değerlendirmeniz yayınlandı.", "success");
        app.render();
      });
    }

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

    document.querySelectorAll("[data-toggle-reply]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openReplyReviewId = openReplyReviewId === btn.dataset.toggleReply ? null : btn.dataset.toggleReply;
        app.render();
      });
    });

    document.querySelectorAll("[data-cancel-reply]").forEach((btn) => {
      btn.addEventListener("click", () => { openReplyReviewId = null; app.render(); });
    });

    document.querySelectorAll("[data-quick-tpl]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const form = btn.closest("form");
        const ta = form && form.querySelector("textarea[name='replyText']");
        if (ta) { ta.value = D.QUICK_REPLY_TEMPLATES[Number(btn.dataset.quickTpl)] || ""; ta.focus(); }
      });
    });

    document.querySelectorAll("[data-reply-form]").forEach((form) => {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const rev = app.state.reviews.find((r) => r.id === form.dataset.replyForm);
        const text = form.querySelector("textarea[name='replyText']").value.trim();
        if (!rev || !text) return;
        const user = app.getCurrentUser();
        const isStaffReply = user.role === "admin" || user.role === "driver";
        const authorInput = form.querySelector("input[name='replyAuthor']");
        const replyAuthorName = isStaffReply ? user.name : ((authorInput && authorInput.value.trim()) || "Yolcu");
        rev.replies = rev.replies || [];
        rev.replies.push({
          id: U.uid("rep"),
          authorId: user.id,
          authorName: replyAuthorName,
          authorRole: isStaffReply ? user.roleLabel : "Yolcu",
          isOfficial: isStaffReply,
          text,
          createdAt: new Date().toISOString()
        });
        openReplyReviewId = null;
        await app.persist();
        app.toast("Yanıtınız yayınlandı.", "success");
        app.render();
      });
    });

    document.querySelectorAll("[data-delete-rev-reply]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const [revId, repId] = btn.dataset.deleteRevReply.split(":");
        const rev = app.state.reviews.find((r) => r.id === revId);
        if (!rev) return;
        rev.replies = (rev.replies || []).filter((r) => r.id !== repId);
        await app.persist();
        app.toast("Yanıt silindi.", "success");
        app.render();
      });
    });

    document.querySelectorAll("[data-delete-review]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        app.state.reviews = app.state.reviews.filter((r) => r.id !== btn.dataset.deleteReview);
        await app.persist();
        app.toast("Yorum kaldırıldı.", "success");
        app.render();
      });
    });
  }

  global.SariYolReviews = { renderReviews, bindReviews };
})(window);

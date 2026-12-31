/* ==========================================================================
   SarıYol Taksi — Taksi Topluluk Forumu (Kategoriler, Konu Aç, Görsel & Yanıt)
   ========================================================================== */

(function (global) {
  const U = global.SariYolUtils;
  const D = global.SariYolData;

  let activeCategory = "tumu";
  let searchQuery = "";
  let sortMode = "newest"; // newest, popular, replies
  let showNewTopicForm = false;
  let newTopicPhotos = [];
  let replyPendingPhotos = [];

  function getCategoryObj(id) {
    return D.FORUM_CATEGORIES.find((c) => c.id === id) || D.FORUM_CATEGORIES[0];
  }

  function renderForum(app) {
    if (app.activeForumTopicId) {
      const topic = app.state.forumTopics.find((t) => t.id === app.activeForumTopicId);
      if (topic) {
        return renderTopicDetail(app, topic);
      }
      app.activeForumTopicId = null;
    }

    const topics = app.state.forumTopics;
    const filtered = topics
      .filter((t) => activeCategory === "tumu" || t.category === activeCategory)
      .filter((t) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          t.title.toLowerCase().includes(q) ||
          t.content.toLowerCase().includes(q) ||
          t.authorName.toLowerCase().includes(q) ||
          (t.tags || []).some((tg) => tg.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        if (sortMode === "popular") return (b.likes || 0) - (a.likes || 0);
        if (sortMode === "replies") return (b.replies || []).length - (a.replies || []).length;
        return new Date(b.createdAt) - new Date(a.createdAt);
      });

    return `
      <section class="page-hero">
        <div class="container page-hero-inner">
          <div>
            <span class="eyebrow">Taksiciler &amp; Yolcular Buluşma Noktası</span>
            <h1>${U.escapeHtml(app.state.siteSettings.brandName)} Topluluk Forumu</h1>
            <p>Trafik güzergah tüyoları, havalimanı bilgileri, araç bakım deneyimleri, kayıp eşya ilanları ve yolcu hikayelerini paylaşın.</p>
          </div>
          <div class="flex-gap">
            <button type="button" class="btn btn-primary btn-lg" id="toggle-new-topic-btn">➕ Yeni Konu Aç</button>
          </div>
        </div>
      </section>

      <section class="section-sm">
        <div class="container">
          ${showNewTopicForm ? renderNewTopicComposer() : ""}

          <div class="forum-layout">
            <!-- Sol: Kategoriler & İstatistikler -->
            <aside class="forum-sidebar">
              <div class="card card-pad" style="padding:16px">
                <h4 class="mb-2">Forum Kategorileri</h4>
                <div class="cat-list">
                  ${D.FORUM_CATEGORIES.map((cat) => {
                    const cnt = cat.id === "tumu"
                      ? topics.length
                      : topics.filter((t) => t.category === cat.id).length;
                    return `
                      <button type="button" class="cat-btn ${activeCategory === cat.id ? "active" : ""}" data-forum-cat="${cat.id}">
                        <span>${cat.icon} ${U.escapeHtml(cat.name)}</span>
                        <span class="cat-count">${cnt}</span>
                      </button>
                    `;
                  }).join("")}
                </div>
              </div>

              <div class="card card-pad" style="padding:18px;background:var(--amber-soft);border-color:var(--amber-border)">
                <h4>📊 Topluluk Özeti</h4>
                <div class="form-grid mt-1" style="gap:6px;font-size:0.86rem">
                  <div class="flex-between"><span>Toplam Konu</span><strong>${topics.length}</strong></div>
                  <div class="flex-between"><span>Toplam Yanıt</span><strong>${topics.reduce((a, t) => a + (t.replies || []).length, 0)}</strong></div>
                  <div class="flex-between"><span>Kayıtlı Üye</span><strong>${app.state.users.length}</strong></div>
                </div>
              </div>
            </aside>

            <!-- Sağ: Arama + Konu Listesi -->
            <div>
              <div class="card card-pad mb-2" style="padding:14px 16px">
                <div class="flex-between">
                  <input id="forum-search-input" class="input" style="max-width:420px;padding:9px 14px" value="${U.escapeHtml(searchQuery)}" placeholder="🔍 Konu başlığı, etiket veya içerik ara..." />
                  <div class="flex-gap">
                    <select id="forum-sort-select" class="select" style="width:auto;padding:9px 12px;font-size:0.84rem">
                      <option value="newest" ${sortMode === "newest" ? "selected" : ""}>En Yeni</option>
                      <option value="popular" ${sortMode === "popular" ? "selected" : ""}>En Çok Beğenilen</option>
                      <option value="replies" ${sortMode === "replies" ? "selected" : ""}>En Çok Yanıtlanan</option>
                    </select>
                  </div>
                </div>
              </div>

              <div class="form-grid" style="gap:12px">
                ${filtered.length ? filtered.map((t) => {
                  const cat = getCategoryObj(t.category);
                  return `
                    <article class="card card-hover topic-card" data-topic-card="${t.id}">
                      <div class="topic-vote-col" data-stop-card>
                        <button type="button" class="vote-btn" data-like-topic="${t.id}" title="Beğen">▲</button>
                        <strong>${t.likes || 0}</strong>
                      </div>
                      <div>
                        <div class="flex-gap mb-1" style="gap:6px;margin-bottom:6px">
                          ${t.pinned ? `<span class="badge badge-dark">📌 Sabit</span>` : ""}
                          <span class="badge badge-amber">${cat.icon} ${U.escapeHtml(cat.name)}</span>
                          ${(t.photos && t.photos.length) ? `<span class="badge badge-info">📷 ${t.photos.length} Görsel</span>` : ""}
                        </div>
                        <h3 class="topic-title">${U.escapeHtml(t.title)}</h3>
                        <p class="topic-excerpt">${U.escapeHtml(t.content)}</p>
                        <div class="topic-meta">
                          <span>👤 <strong>${U.escapeHtml(t.authorName)}</strong> (${U.escapeHtml(t.authorRole || "Üye")})</span>
                          <span>•</span>
                          <span>${U.timeAgoTR(t.createdAt)}</span>
                          ${(t.tags || []).slice(0, 3).map((tg) => `<span class="feature-chip">#${U.escapeHtml(tg)}</span>`).join("")}
                        </div>
                      </div>
                      <div class="topic-stats">
                        <span class="badge badge-muted">💬 ${(t.replies || []).length} Yanıt</span>
                        <span class="text-xs">👁️ ${t.views || 1} görüntülenme</span>
                      </div>
                    </article>
                  `;
                }).join("") : `
                  <div class="card empty-state">
                    <h3>Aradığınız kriterde konu bulunamadı</h3>
                    <p>Yeni bir konu açarak tartışmayı siz başlatabilirsiniz!</p>
                  </div>
                `}
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderNewTopicComposer() {
    return `
      <div class="card card-pad mb-2" style="border:2px solid var(--amber)">
        <div class="flex-between mb-2">
          <div>
            <h3>📝 Forumda Yeni Konu Aç</h3>
            <p class="text-xs text-muted">Soru sorun, deneyim paylaşın, trafik tüyosu verin veya fotoğraf ekleyin.</p>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" id="close-new-topic-btn">Kapat ×</button>
        </div>

        <form id="new-topic-form" class="form-grid">
          <div class="form-row-2">
            <div class="field">
              <label for="nt-title">Konu Başlığı</label>
              <input id="nt-title" class="input" required placeholder="Örn: Sabiha Gökçen gece çıkış saatleri hakkında" />
            </div>
            <div class="field">
              <label for="nt-cat">Kategori</label>
              <select id="nt-cat" class="select">
                ${D.FORUM_CATEGORIES.filter((c) => c.id !== "tumu").map((c) => `
                  <option value="${c.id}">${c.icon} ${U.escapeHtml(c.name)}</option>
                `).join("")}
              </select>
            </div>
          </div>

          <div class="field">
            <label for="nt-content">Konu İçeriği</label>
            <textarea id="nt-content" class="textarea" rows="5" required placeholder="Detaylı açıklamanızı buraya yazın..."></textarea>
          </div>

          <div class="form-row-2">
            <div class="field">
              <label for="nt-tags">Etiketler (Virgülle ayırın)</label>
              <input id="nt-tags" class="input" placeholder="Örn: Trafik, İstanbul, Havalimanı" />
            </div>
            <div class="field">
              <label for="nt-photos">📸 Fotoğraf Ekle (İsteğe Bağlı)</label>
              <input id="nt-photos" type="file" accept="image/*" multiple class="input" />
            </div>
          </div>

          ${newTopicPhotos.length ? `
            <div class="upload-preview-grid">
              ${newTopicPhotos.map((p, idx) => `
                <div class="upload-preview-item">
                  <img src="${p.dataUrl}" alt="Önizleme" />
                  <button type="button" class="upload-remove-btn" data-rm-topic-photo="${idx}">×</button>
                </div>
              `).join("")}
            </div>
          ` : ""}

          <div class="flex-gap">
            <button type="submit" class="btn btn-primary">Konuyu Yayınla</button>
            <button type="button" class="btn btn-ghost" id="cancel-new-topic-btn">Vazgeç</button>
          </div>
        </form>
      </div>
    `;
  }

  function renderTopicDetail(app, topic) {
    const cat = getCategoryObj(topic.category);
    const user = app.getCurrentUser();
    const isStaff = user.role === "admin" || user.role === "driver";

    return `
      <section class="page-hero" style="padding:32px 0">
        <div class="container page-hero-inner">
          <div>
            <button type="button" class="btn btn-outline btn-sm mb-2" style="color:#fff;border-color:rgba(255,255,255,0.35)" id="back-to-forum-btn">← Tüm Forum Konularına Dön</button>
            <div class="flex-gap mb-1" style="margin-bottom:8px">
              ${topic.pinned ? `<span class="badge badge-amber">📌 Sabit Konu</span>` : ""}
              <span class="badge badge-dark">${cat.icon} ${U.escapeHtml(cat.name)}</span>
            </div>
            <h1 style="font-size:clamp(1.45rem,2.6vw,2.1rem)">${U.escapeHtml(topic.title)}</h1>
          </div>
          <div class="flex-gap">
            <button type="button" class="btn btn-primary btn-sm" data-like-topic="${topic.id}">👍 Beğen (${topic.likes || 0})</button>
            ${isStaff ? `
              <button type="button" class="btn btn-outline btn-sm" style="color:#fff;border-color:rgba(255,255,255,0.35)" data-pin-topic="${topic.id}">${topic.pinned ? "Sabitlemeyi Kaldır" : "📌 Sabitle"}</button>
              <button type="button" class="btn btn-danger btn-sm" data-delete-topic="${topic.id}">Sil</button>
            ` : ""}
          </div>
        </div>
      </section>

      <section class="section-sm">
        <div class="container" style="max-width:940px">
          <!-- Ana Gönderi -->
          <article class="card forum-detail-post mb-2">
            <div class="flex-between mb-2">
              <div class="author-row">
                <div class="avatar-circle">${U.initials(topic.authorName)}</div>
                <div>
                  <div class="flex-gap" style="gap:6px">
                    <strong>${U.escapeHtml(topic.authorName)}</strong>
                    <span class="badge badge-amber">${U.escapeHtml(topic.authorRole || "Üye")}</span>
                  </div>
                  <div class="text-xs text-muted">${U.formatDateTR(topic.createdAt)} • 👁️ ${topic.views || 1} görüntülenme</div>
                </div>
              </div>
              <div class="feature-chips">
                ${(topic.tags || []).map((tg) => `<span class="feature-chip">#${U.escapeHtml(tg)}</span>`).join("")}
              </div>
            </div>

            <div style="white-space:pre-line;font-size:0.98rem;line-height:1.75">${U.escapeHtml(topic.content)}</div>

            ${topic.photos && topic.photos.length ? `
              <div class="review-photos mt-2">
                ${topic.photos.map((src, i) => `
                  <img src="${U.escapeHtml(src)}" alt="Konu görseli ${i + 1}" style="width:190px;height:130px;object-fit:cover;border-radius:12px;cursor:pointer;border:1px solid var(--border-strong)"
                    data-lightbox-src="${U.escapeHtml(src)}"
                    data-lightbox-title="${U.escapeHtml(topic.title)}"
                    data-lightbox-desc="${U.escapeHtml(topic.authorName)}"
                    data-lightbox-meta="Forum Görseli" />
                `).join("")}
              </div>
            ` : ""}
          </article>

          <!-- Yanıtlar -->
          <div class="flex-between mt-3 mb-2">
            <h3>💬 Yanıtlar (${(topic.replies || []).length})</h3>
          </div>

          <div class="form-grid mb-2" style="gap:12px">
            ${(topic.replies || []).length ? topic.replies.map((rep) => `
              <div class="card forum-reply-card ${rep.isOfficial ? "official-reply" : ""}">
                <div class="flex-between">
                  <div class="author-row">
                    <div class="avatar-circle" style="width:36px;height:36px;font-size:0.82rem">${U.initials(rep.authorName)}</div>
                    <div>
                      <div class="flex-gap" style="gap:6px">
                        <strong>${U.escapeHtml(rep.authorName)}</strong>
                        <span class="badge ${rep.isOfficial ? "badge-dark" : "badge-muted"}">${U.escapeHtml(rep.authorRole || "Üye")}</span>
                      </div>
                      <div class="text-xs text-muted">${U.timeAgoTR(rep.createdAt)}</div>
                    </div>
                  </div>
                  <div class="flex-gap" style="gap:6px">
                    <button type="button" class="btn btn-ghost btn-sm" data-quote-reply="${U.escapeHtml(rep.authorName)}">❝ Alıntıla</button>
                    ${(isStaff || rep.authorId === user.id) ? `
                      <button type="button" class="btn btn-ghost btn-sm" style="color:var(--danger)" data-del-freply="${topic.id}:${rep.id}">Sil</button>
                    ` : ""}
                  </div>
                </div>
                <p style="white-space:pre-line;font-size:0.94rem">${U.escapeHtml(rep.text)}</p>
                ${rep.photos && rep.photos.length ? `
                  <div class="review-photos">
                    ${rep.photos.map((src) => `
                      <img src="${U.escapeHtml(src)}" alt="Yanıt fotoğrafı" class="review-photo-thumb"
                        data-lightbox-src="${U.escapeHtml(src)}"
                        data-lightbox-title="${U.escapeHtml(topic.title)}"
                        data-lightbox-desc="${U.escapeHtml(rep.authorName + ' yanıt görseli')}"
                        data-lightbox-meta="Forum Yanıtı" />
                    `).join("")}
                  </div>
                ` : ""}
              </div>
            `).join("") : `
              <div class="card empty-state" style="padding:28px">
                <p>Henüz yanıt yok. İlk yanıtı siz yazın!</p>
              </div>
            `}
          </div>

          <!-- Konuya Cevap Yaz Formu -->
          <div class="card card-pad mt-3">
            <h4 class="mb-2">✍️ Konuya Cevap Yaz (${U.escapeHtml(user.name)} — ${U.escapeHtml(user.roleLabel)})</h4>
            <form id="forum-reply-form" data-topic-id="${topic.id}" class="form-grid">
              <div class="field">
                <textarea id="fr-text" class="textarea" rows="4" required placeholder="Görüşünüzü, tecrübenizi veya cevabınızı yazın..."></textarea>
              </div>
              <div class="field">
                <label for="fr-photos">📸 Yanıta Fotoğraf Ekle (İsteğe Bağlı)</label>
                <input id="fr-photos" type="file" accept="image/*" multiple class="input" />
                ${replyPendingPhotos.length ? `
                  <div class="upload-preview-grid">
                    ${replyPendingPhotos.map((p, idx) => `
                      <div class="upload-preview-item">
                        <img src="${p.dataUrl}" alt="Önizleme" />
                        <button type="button" class="upload-remove-btn" data-rm-freply-photo="${idx}">×</button>
                      </div>
                    `).join("")}
                  </div>
                ` : ""}
              </div>
              <div>
                <button type="submit" class="btn btn-primary">Yanıtı Gönder</button>
              </div>
            </form>
          </div>
        </div>
      </section>
    `;
  }

  function bindForum(app) {
    const toggleBtn = document.getElementById("toggle-new-topic-btn");
    if (toggleBtn) toggleBtn.addEventListener("click", () => { showNewTopicForm = !showNewTopicForm; app.render(); });
    const closeBtn = document.getElementById("close-new-topic-btn");
    const cancelBtn = document.getElementById("cancel-new-topic-btn");
    [closeBtn, cancelBtn].forEach((b) => {
      if (b) b.addEventListener("click", () => { showNewTopicForm = false; newTopicPhotos = []; app.render(); });
    });

    document.querySelectorAll("[data-forum-cat]").forEach((btn) => {
      btn.addEventListener("click", () => { activeCategory = btn.dataset.forumCat; app.render(); });
    });

    const searchInput = document.getElementById("forum-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        searchQuery = searchInput.value;
        app.render();
        const el = document.getElementById("forum-search-input");
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      });
    }

    const sortSel = document.getElementById("forum-sort-select");
    if (sortSel) sortSel.addEventListener("change", () => { sortMode = sortSel.value; app.render(); });

    // Konu fotoğraf yükleme
    const ntPhotos = document.getElementById("nt-photos");
    if (ntPhotos) {
      ntPhotos.addEventListener("change", async () => {
        for (const f of Array.from(ntPhotos.files || []).slice(0, 4)) {
          try {
            newTopicPhotos.push(await U.processImageFile(f));
          } catch (err) {
            app.toast(err.message, "error");
          }
        }
        app.render();
      });
    }

    document.querySelectorAll("[data-rm-topic-photo]").forEach((btn) => {
      btn.addEventListener("click", () => { newTopicPhotos.splice(Number(btn.dataset.rmTopicPhoto), 1); app.render(); });
    });

    // Yeni konu oluştur
    const ntForm = document.getElementById("new-topic-form");
    if (ntForm) {
      ntForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const user = app.getCurrentUser();
        const title = document.getElementById("nt-title").value.trim();
        const category = document.getElementById("nt-cat").value;
        const content = document.getElementById("nt-content").value.trim();
        const tags = document.getElementById("nt-tags").value
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean);
        const now = new Date().toISOString();
        const photos = newTopicPhotos.map((p) => p.dataUrl);

        newTopicPhotos.forEach((p) => {
          app.state.mediaLibrary.unshift({
            id: U.uid("med"),
            title: title + " (Forum)",
            category: "Forum Görseli",
            target: "Forum",
            dataUrl: p.dataUrl,
            sizeKB: p.sizeKB,
            uploadedBy: user.name,
            createdAt: now
          });
        });

        const newTopic = {
          id: U.uid("top"),
          category,
          title,
          content,
          authorId: user.id,
          authorName: user.name,
          authorRole: user.roleLabel,
          pinned: false,
          tags: tags.length ? tags : ["Taksi"],
          photos,
          likes: 1,
          views: 1,
          createdAt: now,
          replies: []
        };

        app.state.forumTopics.unshift(newTopic);
        newTopicPhotos = [];
        showNewTopicForm = false;
        app.activeForumTopicId = newTopic.id;
        await app.persist();
        app.toast("Forum konunuz yayınlandı!", "success");
        app.render();
      });
    }

    // Konu kartına tıkla -> detay
    document.querySelectorAll("[data-topic-card]").forEach((card) => {
      card.addEventListener("click", async (e) => {
        if (e.target.closest("[data-stop-card]")) return;
        const id = card.dataset.topicCard;
        const t = app.state.forumTopics.find((x) => x.id === id);
        if (t) {
          t.views = (t.views || 0) + 1;
          app.activeForumTopicId = id;
          await app.persist();
          app.render();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      });
    });

    // Beğen
    document.querySelectorAll("[data-like-topic]").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        e.stopPropagation();
        const t = app.state.forumTopics.find((x) => x.id === btn.dataset.likeTopic);
        if (t) {
          t.likes = (t.likes || 0) + 1;
          await app.persist();
          app.render();
        }
      });
    });

    // Detaydan geri dön
    const backBtn = document.getElementById("back-to-forum-btn");
    if (backBtn) {
      backBtn.addEventListener("click", () => {
        app.activeForumTopicId = null;
        replyPendingPhotos = [];
        app.render();
      });
    }

    // Sabitle / Sil
    document.querySelectorAll("[data-pin-topic]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const t = app.state.forumTopics.find((x) => x.id === btn.dataset.pinTopic);
        if (t) {
          t.pinned = !t.pinned;
          await app.persist();
          app.toast(t.pinned ? "Konu sabitlendi." : "Sabitleme kaldırıldı.", "success");
          app.render();
        }
      });
    });

    document.querySelectorAll("[data-delete-topic]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        app.state.forumTopics = app.state.forumTopics.filter((x) => x.id !== btn.dataset.deleteTopic);
        app.activeForumTopicId = null;
        await app.persist();
        app.toast("Konu silindi.", "success");
        app.render();
      });
    });

    // Alıntıla
    document.querySelectorAll("[data-quote-reply]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const ta = document.getElementById("fr-text");
        if (ta) {
          ta.value = `@${btn.dataset.quoteReply}: ` + ta.value;
          ta.focus();
        }
      });
    });

    // Yanıta fotoğraf ekle
    const frPhotos = document.getElementById("fr-photos");
    if (frPhotos) {
      frPhotos.addEventListener("change", async () => {
        for (const f of Array.from(frPhotos.files || []).slice(0, 3)) {
          try {
            replyPendingPhotos.push(await U.processImageFile(f));
          } catch (err) {
            app.toast(err.message, "error");
          }
        }
        app.render();
      });
    }

    document.querySelectorAll("[data-rm-freply-photo]").forEach((btn) => {
      btn.addEventListener("click", () => { replyPendingPhotos.splice(Number(btn.dataset.rmFreplyPhoto), 1); app.render(); });
    });

    // Konuya yanıt gönder
    const frForm = document.getElementById("forum-reply-form");
    if (frForm) {
      frForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const topic = app.state.forumTopics.find((t) => t.id === frForm.dataset.topicId);
        const text = document.getElementById("fr-text").value.trim();
        if (!topic || !text) return;
        const user = app.getCurrentUser();
        const now = new Date().toISOString();

        const photos = replyPendingPhotos.map((p) => p.dataUrl);
        replyPendingPhotos.forEach((p) => {
          app.state.mediaLibrary.unshift({
            id: U.uid("med"),
            title: topic.title.slice(0, 36) + " (Yanıt)",
            category: "Forum Görseli",
            target: "Forum",
            dataUrl: p.dataUrl,
            sizeKB: p.sizeKB,
            uploadedBy: user.name,
            createdAt: now
          });
        });

        topic.replies = topic.replies || [];
        topic.replies.push({
          id: U.uid("frep"),
          authorId: user.id,
          authorName: user.name,
          authorRole: user.roleLabel,
          isOfficial: user.role === "admin" || user.role === "driver",
          text,
          photos,
          createdAt: now
        });

        replyPendingPhotos = [];
        await app.persist();
        app.toast("Forum yanıtınız eklendi!", "success");
        app.render();
      });
    }

    // Yanıt sil
    document.querySelectorAll("[data-del-freply]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const [tid, rid] = btn.dataset.delFreply.split(":");
        const topic = app.state.forumTopics.find((t) => t.id === tid);
        if (!topic) return;
        topic.replies = (topic.replies || []).filter((r) => r.id !== rid);
        await app.persist();
        app.toast("Yanıt silindi.", "success");
        app.render();
      });
    });
  }

  global.SariYolForum = {
    renderForum,
    bindForum
  };
})(window);

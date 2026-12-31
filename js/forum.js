/* ==========================================================================
   Vahap Erol Taksi — Topluluk Forumu (Sade Editoryal Tartışma Görünümü)
   ========================================================================== */

(function (global) {
  const U = global.SariYolUtils;
  const D = global.SariYolData;
  const I = global.SariYolIcons;

  let activeCategory = "tumu";
  let searchQuery = "";
  let sortMode = "newest";
  let showNewTopicForm = false;
  let newTopicPhotos = [];
  let replyPendingPhotos = [];

  function getCategoryObj(id) {
    return D.FORUM_CATEGORIES.find((c) => c.id === id) || D.FORUM_CATEGORIES[0];
  }

  function renderForum(app) {
    if (app.activeForumTopicId) {
      const topic = app.state.forumTopics.find((t) => t.id === app.activeForumTopicId);
      if (topic) return renderTopicDetail(app, topic);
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
      <section class="page-head">
        <div class="container page-head-inner">
          <div>
            <span class="kicker">Topluluk &amp; Bilgi Paylaşımı</span>
            <h1>${U.escapeHtml(app.state.siteSettings.brandName)} Forum</h1>
            <p>Elazığ yol durumu, havalimanı çıkışları, araç bakım deneyimleri, Harput gezi notları ve kayıp eşya duyuruları.</p>
          </div>
          <button type="button" class="btn btn-ink" id="toggle-new-topic-btn">${I.icon("plus", 15)} Yeni Konu Aç</button>
        </div>
      </section>

      <section class="section-tight">
        <div class="container">
          ${showNewTopicForm ? renderNewTopicComposer(app) : ""}

          <div class="forum-layout">
            <aside class="cat-nav">
              <div class="text-xs muted" style="padding:0 12px 6px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase">Kategoriler</div>
              ${D.FORUM_CATEGORIES.map((cat) => {
                const cnt = cat.id === "tumu" ? topics.length : topics.filter((t) => t.category === cat.id).length;
                return `
                  <button type="button" class="cat-item ${activeCategory === cat.id ? "active" : ""}" data-forum-cat="${cat.id}">
                    <span class="flex-row" style="gap:8px">${I.icon(cat.icon, 15)} ${U.escapeHtml(cat.name)}</span>
                    <span class="cnt">${cnt}</span>
                  </button>
                `;
              }).join("")}

              <div class="panel panel-pad mt-2" style="padding:16px">
                <div class="text-xs muted" style="font-weight:600;margin-bottom:8px">ÖZET</div>
                <dl class="spec-list">
                  <div class="spec-row" style="padding:7px 0;font-size:0.82rem"><dt>Başlıklar</dt><dd class="mono">${topics.length}</dd></div>
                  <div class="spec-row" style="padding:7px 0;font-size:0.82rem"><dt>Yanıtlar</dt><dd class="mono">${topics.reduce((a, t) => a + (t.replies || []).length, 0)}</dd></div>
                  <div class="spec-row" style="padding:7px 0;font-size:0.82rem;border-bottom:none"><dt>Üyeler</dt><dd class="mono">${app.state.users.length}</dd></div>
                </dl>
              </div>
            </aside>

            <div>
              <div class="flex-between mb-2">
                <div style="position:relative;flex:1;max-width:420px">
                  <input id="forum-search-input" class="input" style="padding-left:36px" value="${U.escapeHtml(searchQuery)}" placeholder="Konu, etiket veya yazar ara..." />
                  <span style="position:absolute;left:11px;top:50%;transform:translateY(-50%);color:var(--ink-muted);pointer-events:none">${I.icon("search", 15)}</span>
                </div>
                <select id="forum-sort-select" class="select" style="width:auto;padding:9px 12px;font-size:0.84rem">
                  <option value="newest" ${sortMode === "newest" ? "selected" : ""}>En Yeni</option>
                  <option value="popular" ${sortMode === "popular" ? "selected" : ""}>En Çok Beğenilen</option>
                  <option value="replies" ${sortMode === "replies" ? "selected" : ""}>En Çok Yanıtlanan</option>
                </select>
              </div>

              ${filtered.length ? `
                <div class="thread-list">
                  ${filtered.map((t) => {
                    const cat = getCategoryObj(t.category);
                    return `
                      <article class="thread-row" data-topic-card="${t.id}">
                        <div class="vote-box" data-stop-card>
                          <button type="button" class="vote-up" data-like-topic="${t.id}" aria-label="Beğen">▲</button>
                          <span>${t.likes || 0}</span>
                        </div>
                        <div>
                          <div class="flex-row" style="gap:6px;margin-bottom:6px">
                            ${t.pinned ? `<span class="tag-pill tag-ink">${I.icon("pin", 11)} Sabit</span>` : ""}
                            <span class="tag-pill tag-ochre">${U.escapeHtml(cat.name)}</span>
                            ${(t.photos && t.photos.length) ? `<span class="tag-pill">${I.icon("image", 11)} ${t.photos.length}</span>` : ""}
                          </div>
                          <h3 class="thread-title">${U.escapeHtml(t.title)}</h3>
                          <p class="thread-excerpt">${U.escapeHtml(t.content)}</p>
                          <div class="thread-meta">
                            <span><strong>${U.escapeHtml(t.authorName)}</strong> (${U.escapeHtml(t.authorRole || "Üye")})</span>
                            <span>·</span>
                            <span>${U.timeAgoTR(t.createdAt)}</span>
                            ${(t.tags || []).slice(0, 3).map((tg) => `<span class="mono">#${U.escapeHtml(tg)}</span>`).join("")}
                          </div>
                        </div>
                        <div style="text-align:right;white-space:nowrap">
                          <div class="mono text-sm"><strong>${(t.replies || []).length}</strong> yanıt</div>
                          <div class="mono text-xs muted mt-1">${t.views || 1} okuma</div>
                        </div>
                      </article>
                    `;
                  }).join("")}
                </div>
              ` : `<div class="panel empty-box"><h3>Konu bulunamadı</h3><p class="mt-1">Yeni bir tartışma başlatmak için sağ üstteki butonu kullanabilirsiniz.</p></div>`}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderNewTopicComposer(app) {
    const user = app.getCurrentUser();
    const isStaff = user.role === "admin" || user.role === "driver";
    return `
      <div class="panel panel-pad mb-2">
        <div class="flex-between mb-2">
          <h3>Yeni Forum Başlığı</h3>
          <button type="button" class="btn btn-ghost btn-sm" id="close-new-topic-btn">Kapat</button>
        </div>
        <form id="new-topic-form" class="form-stack">
          ${!isStaff ? `
            <div class="field">
              <label for="nt-author">Adınız Soyadınız</label>
              <input id="nt-author" class="input" required placeholder="Adınız Soyadınız" />
            </div>
          ` : ""}
          <div class="form-row-2">
            <div class="field">
              <label for="nt-title">Konu Başlığı</label>
              <input id="nt-title" class="input" required placeholder="Açık ve kısa bir başlık yazın" />
            </div>
            <div class="field">
              <label for="nt-cat">Kategori</label>
              <select id="nt-cat" class="select">
                ${D.FORUM_CATEGORIES.filter((c) => c.id !== "tumu").map((c) => `
                  <option value="${c.id}">${U.escapeHtml(c.name)}</option>
                `).join("")}
              </select>
            </div>
          </div>
          <div class="field">
            <label for="nt-content">İçerik</label>
            <textarea id="nt-content" class="textarea" rows="5" required placeholder="Detayları yazın..."></textarea>
          </div>
          <div class="form-row-2">
            <div class="field">
              <label for="nt-tags">Etiketler (virgülle ayırın)</label>
              <input id="nt-tags" class="input" placeholder="Elazığ, Çaydaçıra, EZS" />
            </div>
            <div class="field">
              <label for="nt-photos">Görsel ekle (isteğe bağlı)</label>
              <input id="nt-photos" type="file" accept="image/*" multiple class="input" />
            </div>
          </div>
          ${newTopicPhotos.length ? `
            <div class="preview-strip">
              ${newTopicPhotos.map((p, idx) => `
                <div class="preview-thumb">
                  <img src="${p.dataUrl}" alt="Önizleme" />
                  <button type="button" class="preview-rm" data-rm-topic-photo="${idx}">×</button>
                </div>
              `).join("")}
            </div>
          ` : ""}
          <div class="flex-row">
            <button type="submit" class="btn btn-primary">Başlığı Yayınla</button>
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
      <section class="page-head" style="padding:36px 0 28px">
        <div class="container page-head-inner">
          <div>
            <button type="button" class="btn btn-ghost btn-sm mb-2" style="padding-left:0" id="back-to-forum-btn">
              ${I.icon("arrowLeft", 15)} Tüm konulara dön
            </button>
            <div class="flex-row" style="gap:7px;margin-bottom:10px">
              ${topic.pinned ? `<span class="tag-pill tag-ink">${I.icon("pin", 11)} Sabit</span>` : ""}
              <span class="tag-pill tag-ochre">${U.escapeHtml(cat.name)}</span>
            </div>
            <h1 style="font-size:clamp(1.5rem,2.6vw,2.15rem)">${U.escapeHtml(topic.title)}</h1>
          </div>
          <div class="flex-row">
            <button type="button" class="btn btn-outline btn-sm" data-like-topic="${topic.id}">${I.icon("thumbsUp", 14)} Beğen (${topic.likes || 0})</button>
            ${isStaff ? `
              <button type="button" class="btn btn-outline btn-sm" data-pin-topic="${topic.id}">${I.icon("pin", 14)} ${topic.pinned ? "Sabiti Kaldır" : "Sabitle"}</button>
              <button type="button" class="btn btn-danger btn-sm" data-delete-topic="${topic.id}">${I.icon("trash", 14)} Sil</button>
            ` : ""}
          </div>
        </div>
      </section>

      <section class="section-tight">
        <div class="container" style="max-width:900px">
          <article class="panel panel-pad mb-2">
            <div class="flex-between mb-2">
              <div class="author-row">
                <div class="monogram">${U.initials(topic.authorName)}</div>
                <div>
                  <div class="flex-row" style="gap:7px">
                    <strong>${U.escapeHtml(topic.authorName)}</strong>
                    <span class="tag-pill">${U.escapeHtml(topic.authorRole || "Üye")}</span>
                  </div>
                  <div class="text-xs muted">${U.formatDateTR(topic.createdAt)} · <span class="mono">${topic.views || 1}</span> okuma</div>
                </div>
              </div>
              <div class="flex-row">
                ${(topic.tags || []).map((tg) => `<span class="tag-pill mono">#${U.escapeHtml(tg)}</span>`).join("")}
              </div>
            </div>

            <div style="white-space:pre-line;font-size:0.97rem;line-height:1.75;color:var(--ink-2)">${U.escapeHtml(topic.content)}</div>

            ${topic.photos && topic.photos.length ? `
              <div class="photo-strip mt-2">
                ${topic.photos.map((src, i) => `
                  <img src="${U.escapeHtml(src)}" alt="Görsel ${i + 1}" style="width:180px;height:122px"
                    data-lightbox-src="${U.escapeHtml(src)}"
                    data-lightbox-title="${U.escapeHtml(topic.title)}"
                    data-lightbox-desc="${U.escapeHtml(topic.authorName)}"
                    data-lightbox-meta="Forum" />
                `).join("")}
              </div>
            ` : ""}
          </article>

          <h3 class="mt-3 mb-2" style="font-size:1.15rem">Yanıtlar (${(topic.replies || []).length})</h3>

          <div class="form-stack mb-2" style="gap:10px">
            ${(topic.replies || []).length ? topic.replies.map((rep) => `
              <div class="panel panel-pad" style="padding:18px 20px;${rep.isOfficial ? "border-left:3px solid var(--ochre)" : ""}">
                <div class="flex-between">
                  <div class="author-row">
                    <div class="monogram" style="width:32px;height:32px;font-size:0.72rem">${U.initials(rep.authorName)}</div>
                    <div>
                      <div class="flex-row" style="gap:6px">
                        <strong class="text-sm">${U.escapeHtml(rep.authorName)}</strong>
                        <span class="tag-pill ${rep.isOfficial ? "tag-ink" : ""}">${U.escapeHtml(rep.authorRole || "Üye")}</span>
                      </div>
                      <div class="text-xs muted">${U.timeAgoTR(rep.createdAt)}</div>
                    </div>
                  </div>
                  <div class="flex-row" style="gap:6px">
                    <button type="button" class="btn btn-ghost btn-sm" data-quote-reply="${U.escapeHtml(rep.authorName)}">${I.icon("quote", 13)} Alıntıla</button>
                    ${(isStaff || rep.authorId === user.id) ? `
                      <button type="button" class="btn btn-ghost btn-sm" style="color:var(--red)" data-del-freply="${topic.id}:${rep.id}">Sil</button>
                    ` : ""}
                  </div>
                </div>
                <p class="mt-2" style="white-space:pre-line;font-size:0.93rem;color:var(--ink-2)">${U.escapeHtml(rep.text)}</p>
                ${rep.photos && rep.photos.length ? `
                  <div class="photo-strip mt-1">
                    ${rep.photos.map((src) => `
                      <img src="${U.escapeHtml(src)}" alt="Yanıt görseli"
                        data-lightbox-src="${U.escapeHtml(src)}"
                        data-lightbox-title="${U.escapeHtml(topic.title)}"
                        data-lightbox-desc="${U.escapeHtml(rep.authorName)}"
                        data-lightbox-meta="Forum Yanıtı" />
                    `).join("")}
                  </div>
                ` : ""}
              </div>
            `).join("") : `<div class="panel empty-box" style="padding:26px"><p>Henüz yanıt yazılmadı.</p></div>`}
          </div>

          <div class="panel panel-pad mt-3">
            <h4 class="mb-2">Konuya Yanıt Yaz ${isStaff ? `— <span class="muted" style="font-weight:500">${U.escapeHtml(user.name)}</span>` : ""}</h4>
            <form id="forum-reply-form" data-topic-id="${topic.id}" class="form-stack">
              ${!isStaff ? `
                <div class="field">
                  <label for="fr-author">Adınız Soyadınız</label>
                  <input id="fr-author" class="input" required placeholder="Adınız Soyadınız" />
                </div>
              ` : ""}
              <div class="field">
                <textarea id="fr-text" class="textarea" rows="4" required placeholder="Görüşünüzü veya cevabınızı yazın..."></textarea>
              </div>
              <div class="field">
                <label for="fr-photos">Fotoğraf ekle (isteğe bağlı)</label>
                <input id="fr-photos" type="file" accept="image/*" multiple class="input" />
                ${replyPendingPhotos.length ? `
                  <div class="preview-strip">
                    ${replyPendingPhotos.map((p, idx) => `
                      <div class="preview-thumb">
                        <img src="${p.dataUrl}" alt="Önizleme" />
                        <button type="button" class="preview-rm" data-rm-freply-photo="${idx}">×</button>
                      </div>
                    `).join("")}
                  </div>
                ` : ""}
              </div>
              <div><button type="submit" class="btn btn-primary">Yanıtı Gönder</button></div>
            </form>
          </div>
        </div>
      </section>
    `;
  }

  function bindForum(app) {
    const toggleBtn = document.getElementById("toggle-new-topic-btn");
    if (toggleBtn) toggleBtn.addEventListener("click", () => { showNewTopicForm = !showNewTopicForm; app.render(); });
    [document.getElementById("close-new-topic-btn"), document.getElementById("cancel-new-topic-btn")].forEach((b) => {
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

    const ntPhotos = document.getElementById("nt-photos");
    if (ntPhotos) {
      ntPhotos.addEventListener("change", async () => {
        for (const f of Array.from(ntPhotos.files || []).slice(0, 4)) {
          try { newTopicPhotos.push(await U.processImageFile(f)); }
          catch (err) { app.toast(err.message, "error"); }
        }
        app.render();
      });
    }

    document.querySelectorAll("[data-rm-topic-photo]").forEach((btn) => {
      btn.addEventListener("click", () => { newTopicPhotos.splice(Number(btn.dataset.rmTopicPhoto), 1); app.render(); });
    });

    const ntForm = document.getElementById("new-topic-form");
    if (ntForm) {
      ntForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const user = app.getCurrentUser();
        const isStaff = user.role === "admin" || user.role === "driver";
        const authorEl = document.getElementById("nt-author");
        const authorName = isStaff ? user.name : ((authorEl && authorEl.value.trim()) || "Yolcu");
        const title = document.getElementById("nt-title").value.trim();
        const category = document.getElementById("nt-cat").value;
        const content = document.getElementById("nt-content").value.trim();
        const tags = document.getElementById("nt-tags").value.split(",").map((x) => x.trim()).filter(Boolean);
        const now = new Date().toISOString();
        const photos = newTopicPhotos.map((p) => p.dataUrl);

        newTopicPhotos.forEach((p) => {
          app.state.mediaLibrary.unshift({
            id: U.uid("med"),
            title: title + " (Forum)",
            category: "Forum",
            target: "Forum",
            dataUrl: p.dataUrl,
            sizeKB: p.sizeKB,
            uploadedBy: authorName,
            createdAt: now
          });
        });

        const topic = {
          id: U.uid("top"),
          category,
          title,
          content,
          authorId: user.id,
          authorName,
          authorRole: isStaff ? user.roleLabel : "Yolcu",
          pinned: false,
          tags: tags.length ? tags : ["Elazığ"],
          photos,
          likes: 1,
          views: 1,
          createdAt: now,
          replies: []
        };

        app.state.forumTopics.unshift(topic);
        newTopicPhotos = [];
        showNewTopicForm = false;
        app.activeForumTopicId = topic.id;
        await app.persist();
        app.toast("Forum konusu yayınlandı.", "success");
        app.render();
      });
    }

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

    document.querySelectorAll("[data-like-topic]").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        e.stopPropagation();
        const t = app.state.forumTopics.find((x) => x.id === btn.dataset.likeTopic);
        if (t) { t.likes = (t.likes || 0) + 1; await app.persist(); app.render(); }
      });
    });

    const backBtn = document.getElementById("back-to-forum-btn");
    if (backBtn) backBtn.addEventListener("click", () => { app.activeForumTopicId = null; replyPendingPhotos = []; app.render(); });

    document.querySelectorAll("[data-pin-topic]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const t = app.state.forumTopics.find((x) => x.id === btn.dataset.pinTopic);
        if (t) { t.pinned = !t.pinned; await app.persist(); app.toast(t.pinned ? "Sabitlendi." : "Sabitleme kaldırıldı.", "success"); app.render(); }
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

    document.querySelectorAll("[data-quote-reply]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const ta = document.getElementById("fr-text");
        if (ta) { ta.value = `@${btn.dataset.quoteReply}: ` + ta.value; ta.focus(); }
      });
    });

    const frPhotos = document.getElementById("fr-photos");
    if (frPhotos) {
      frPhotos.addEventListener("change", async () => {
        for (const f of Array.from(frPhotos.files || []).slice(0, 3)) {
          try { replyPendingPhotos.push(await U.processImageFile(f)); }
          catch (err) { app.toast(err.message, "error"); }
        }
        app.render();
      });
    }

    document.querySelectorAll("[data-rm-freply-photo]").forEach((btn) => {
      btn.addEventListener("click", () => { replyPendingPhotos.splice(Number(btn.dataset.rmFreplyPhoto), 1); app.render(); });
    });

    const frForm = document.getElementById("forum-reply-form");
    if (frForm) {
      frForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const topic = app.state.forumTopics.find((t) => t.id === frForm.dataset.topicId);
        const text = document.getElementById("fr-text").value.trim();
        if (!topic || !text) return;
        const user = app.getCurrentUser();
        const isStaff = user.role === "admin" || user.role === "driver";
        const frAuthorEl = document.getElementById("fr-author");
        const replyAuthorName = isStaff ? user.name : ((frAuthorEl && frAuthorEl.value.trim()) || "Yolcu");
        const now = new Date().toISOString();
        const photos = replyPendingPhotos.map((p) => p.dataUrl);

        replyPendingPhotos.forEach((p) => {
          app.state.mediaLibrary.unshift({
            id: U.uid("med"),
            title: topic.title.slice(0, 36) + " (Yanıt)",
            category: "Forum",
            target: "Forum",
            dataUrl: p.dataUrl,
            sizeKB: p.sizeKB,
            uploadedBy: replyAuthorName,
            createdAt: now
          });
        });

        topic.replies = topic.replies || [];
        topic.replies.push({
          id: U.uid("frep"),
          authorId: user.id,
          authorName: replyAuthorName,
          authorRole: isStaff ? user.roleLabel : "Yolcu",
          isOfficial: isStaff,
          text,
          photos,
          createdAt: now
        });

        replyPendingPhotos = [];
        await app.persist();
        app.toast("Yanıtınız eklendi.", "success");
        app.render();
      });
    }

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

  global.SariYolForum = { renderForum, bindForum };
})(window);

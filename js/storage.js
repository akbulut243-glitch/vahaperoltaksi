/* ==========================================================================
   SarıYol Taksi — Kalıcı Depolama (IndexedDB + localStorage) & Görsel İşleme
   ========================================================================== */

(function (global) {
  const DB_NAME = "VahapErolTaksiDB_v4";
  const STORE_NAME = "appStore";
  const STATE_KEY = "vahaperoltaksi_editorial_v4";
  const FALLBACK_LS_KEY = "vahaperoltaksi_editorial_ls_v4";

  function openDB() {
    return new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) {
        reject(new Error("IndexedDB desteklenmiyor"));
        return;
      }
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error("IndexedDB açılamadı"));
    });
  }

  async function loadState() {
    try {
      const db = await openDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(STATE_KEY);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    } catch (_) {
      try {
        const raw = localStorage.getItem(FALLBACK_LS_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (__) {
        return null;
      }
    }
  }

  async function saveState(state) {
    try {
      const db = await openDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const store = tx.objectStore(STORE_NAME);
        const req = store.put(state, STATE_KEY);
        req.onsuccess = () => resolve(true);
        req.onerror = () => reject(req.error);
      });
      return true;
    } catch (_) {
      try {
        localStorage.setItem(FALLBACK_LS_KEY, JSON.stringify(state));
        return true;
      } catch (__) {
        return false;
      }
    }
  }

  async function clearState() {
    try {
      const db = await openDB();
      await new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).delete(STATE_KEY);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      });
    } catch (_) {
      // ignore
    }
    try {
      localStorage.removeItem(FALLBACK_LS_KEY);
    } catch (_) {
      // ignore
    }
  }

  /**
   * Seçilen fotoğrafı tarayıcı içinde yeniden boyutlandırır ve optimize edilmiş DataURL döndürür.
   */
  function processImageFile(file, options) {
    const opts = Object.assign({ maxWidth: 1280, maxHeight: 1280, quality: 0.84 }, options || {});
    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith("image/")) {
        reject(new Error("Lütfen geçerli bir görsel dosyası seçin (JPG, PNG, WebP)."));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Görsel okunamadı."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Görsel işlenemedi."));
        img.onload = () => {
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          const ratio = Math.min(1, opts.maxWidth / w, opts.maxHeight / h);
          const targetW = Math.max(1, Math.round(w * ratio));
          const targetH = Math.max(1, Math.round(h * ratio));

          const canvas = document.createElement("canvas");
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, targetW, targetH);

          let dataUrl;
          try {
            dataUrl = canvas.toDataURL("image/jpeg", opts.quality);
          } catch (_) {
            dataUrl = reader.result;
          }
          const sizeKB = Math.max(1, Math.round((dataUrl.length * 3) / 4 / 1024));
          resolve({
            dataUrl,
            name: file.name || "yuklenen-gorsel.jpg",
            width: targetW,
            height: targetH,
            sizeKB
          });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function exportJson(data, filename) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename || "sariyol-taksi-yedek.json";
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(url);
      a.remove();
    }, 100);
  }

  function importJsonFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Dosya okunamadı."));
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.reviews) || !Array.isArray(parsed.forumTopics)) {
            reject(new Error("Geçersiz SarıYol Taksi yedek dosyası."));
            return;
          }
          resolve(parsed);
        } catch (err) {
          reject(new Error("JSON dosyası ayrıştırılamadı."));
        }
      };
      reader.readAsText(file, "utf-8");
    });
  }

  function escapeHtml(value) {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function uid(prefix) {
    return (prefix || "id") + "_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
  }

  function formatDateTR(isoStr) {
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString("tr-TR", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch (_) {
      return isoStr || "";
    }
  }

  function timeAgoTR(isoStr) {
    const now = Date.now();
    const then = new Date(isoStr).getTime();
    if (!then || Number.isNaN(then)) return "";
    const diffSec = Math.max(0, Math.floor((now - then) / 1000));
    if (diffSec < 60) return "Az önce";
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return diffMin + " dk önce";
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return diffHr + " saat önce";
    const diffDay = Math.floor(diffHr / 24);
    if (diffDay < 7) return diffDay + " gün önce";
    return formatDateTR(isoStr);
  }

  function initials(name) {
    const parts = String(name || "?").trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function renderStars(score, max, size) {
    const m = max || 5;
    const rounded = Math.round(Number(score) || 0);
    const I = global.SariYolIcons;
    let html = '<span class="stars-row" aria-label="' + rounded + ' / ' + m + '">';
    for (let i = 1; i <= m; i++) {
      if (I && I.starSolid) {
        html += I.starSolid(i <= rounded, size || 14);
      } else {
        html += i <= rounded ? "<span>★</span>" : '<span class="muted">★</span>';
      }
    }
    html += "</span>";
    return html;
  }

  global.SariYolUtils = {
    loadState,
    saveState,
    clearState,
    processImageFile,
    exportJson,
    importJsonFile,
    escapeHtml,
    uid,
    formatDateTR,
    timeAgoTR,
    initials,
    renderStars
  };
})(window);

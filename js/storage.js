/* ==========================================================================
   SarıYol Taksi — Kalıcı Depolama (IndexedDB + localStorage) & Görsel İşleme
   ========================================================================== */

(function (global) {
  const DB_NAME = "VahapErolTaksiDB_v7_Elazig";
  const STORE_NAME = "appStore";
  const STATE_KEY = "vahaperoltaksi_elazig_v7";
  const FALLBACK_LS_KEY = "vahaperoltaksi_elazig_ls_v7";
  const AUTH_SALT = "vet_2026_auth_v1:";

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

  // Pure-JS SHA-256 fallback (file:// veya HTTP ortamlarda Web Crypto olmasa bile birebir çalışır)
  function sha256Fallback(asciiStr) {
    const utf8 = unescape(encodeURIComponent(asciiStr));
    const K = [
      0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
      0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
      0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
      0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
      0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
      0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
      0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
      0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
    ];
    let H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    const words = [];
    const bitLen = utf8.length * 8;
    for (let i = 0; i < utf8.length; i++) words[i >> 2] |= utf8.charCodeAt(i) << ((3 - (i % 4)) * 8);
    words[bitLen >> 5] |= 0x80 << (24 - (bitLen % 32));
    words[(((bitLen + 64) >> 9) << 4) + 15] = bitLen;
    const rotr = (n, x) => (x >>> n) | (x << (32 - n));
    const W = new Array(64);
    for (let i = 0; i < words.length; i += 16) {
      let [a, b, c, d, e, f, g, h] = H;
      for (let t = 0; t < 64; t++) {
        if (t < 16) W[t] = words[i + t] | 0;
        else {
          const s0 = rotr(7, W[t - 15]) ^ rotr(18, W[t - 15]) ^ (W[t - 15] >>> 3);
          const s1 = rotr(17, W[t - 2]) ^ rotr(19, W[t - 2]) ^ (W[t - 2] >>> 10);
          W[t] = (W[t - 16] + s0 + W[t - 7] + s1) | 0;
        }
        const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
        const ch = (e & f) ^ (~e & g);
        const temp1 = (h + S1 + ch + K[t] + W[t]) | 0;
        const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + temp1) | 0;
        d = c; c = b; b = a; a = (temp1 + temp2) | 0;
      }
      H = [(H[0]+a)|0,(H[1]+b)|0,(H[2]+c)|0,(H[3]+d)|0,(H[4]+e)|0,(H[5]+f)|0,(H[6]+g)|0,(H[7]+h)|0];
    }
    return H.map((x) => (x >>> 0).toString(16).padStart(8, "0")).join("");
  }

  async function sha256Hex(str) {
    try {
      if (window.crypto && window.crypto.subtle && typeof TextEncoder !== "undefined") {
        const buf = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
        return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
      }
    } catch (_) {
      // fallback below
    }
    return sha256Fallback(str);
  }

  async function hashCredentials(username, password) {
    return sha256Hex(AUTH_SALT + String(username || "").trim() + ":" + String(password || ""));
  }

  function normalizeWhatsAppTR(phone) {
    const digits = String(phone || "").replace(/\D/g, "");
    if (!digits) return "905325552323";
    if (digits.length === 11 && digits.startsWith("0")) return "90" + digits.slice(1);
    if (digits.length === 10 && digits.startsWith("5")) return "90" + digits;
    if (digits.length === 12 && digits.startsWith("90")) return digits;
    return digits;
  }

  function whatsappUrl(phone, message) {
    const num = normalizeWhatsAppTR(phone);
    const base = "https://wa.me/" + num;
    if (!message) return base;
    return base + "?text=" + encodeURIComponent(message);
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
    renderStars,
    sha256Hex,
    hashCredentials,
    normalizeWhatsAppTR,
    whatsappUrl
  };
})(window);

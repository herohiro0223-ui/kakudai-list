/* ============================================================
   ocr.js — Tesseract.js 名刺OCR（高精度版）
   仙台長町倫理法人会 拡大リスト管理アプリ
   ============================================================ */

const OCR = {
  worker: null,
  loading: false,
  ready: false,

  async loadTesseract() {
    if (this.ready) return;
    if (this.loading) {
      while (this.loading) await new Promise(r => setTimeout(r, 100));
      return;
    }
    this.loading = true;
    try {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
      });
      this.ready = true;
    } finally {
      this.loading = false;
    }
  },

  // ── 画像前処理パイプライン ──
  preprocessImage(imageElement) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    let w = imageElement.naturalWidth || imageElement.width;
    let h = imageElement.naturalHeight || imageElement.height;

    // Step 0: 解像度保証（Tesseractは300DPI以上推奨）
    // 名刺は約91×55mm = 300DPIで1075×650px → 最低1500px確保
    const minLong = 1800;
    if (Math.max(w, h) < minLong) {
      const scale = minLong / Math.max(w, h);
      w = Math.round(w * scale);
      h = Math.round(h * scale);
    }
    // 上限3500px
    const maxDim = 3500;
    if (Math.max(w, h) > maxDim) {
      const scale = maxDim / Math.max(w, h);
      w = Math.round(w * scale);
      h = Math.round(h * scale);
    }

    canvas.width = w;
    canvas.height = h;
    // 高品質リサンプリング
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(imageElement, 0, 0, w, h);

    let imageData = ctx.getImageData(0, 0, w, h);
    let d = imageData.data;

    // Step 1: グレースケール化
    const gray = new Uint8Array(w * h);
    for (let i = 0; i < d.length; i += 4) {
      gray[i / 4] = Math.round(d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114);
    }

    // Step 2: アンシャープマスク（シャープネス強化）
    const sharpened = this._unsharpMask(gray, w, h, 1.5, 1);

    // Step 3: 適応的二値化（Sauvola法）
    // 局所的な閾値でテキストを際立たせる
    const binary = this._sauvolaThreshold(sharpened, w, h, 25, 0.3);

    // 結果をcanvasに書き戻し
    for (let i = 0; i < binary.length; i++) {
      const v = binary[i];
      d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v;
    }
    ctx.putImageData(imageData, 0, 0);
    return canvas;
  },

  // アンシャープマスク: blur → (original - blur) × amount + original
  _unsharpMask(gray, w, h, amount, radius) {
    const blurred = this._gaussianBlur(gray, w, h, radius);
    const result = new Uint8Array(w * h);
    for (let i = 0; i < gray.length; i++) {
      const v = Math.round(gray[i] + amount * (gray[i] - blurred[i]));
      result[i] = Math.max(0, Math.min(255, v));
    }
    return result;
  },

  // 簡易ガウシアンブラー（ボックスブラー3回で近似）
  _gaussianBlur(gray, w, h, radius) {
    let src = new Uint8Array(gray);
    let dst = new Uint8Array(w * h);
    const r = Math.max(1, Math.round(radius));
    // 3パスのボックスブラーでガウシアンを近似
    for (let pass = 0; pass < 3; pass++) {
      // 水平パス
      for (let y = 0; y < h; y++) {
        let sum = 0, count = 0;
        for (let x = 0; x < Math.min(r, w); x++) { sum += src[y * w + x]; count++; }
        for (let x = 0; x < w; x++) {
          if (x + r < w) { sum += src[y * w + x + r]; count++; }
          if (x - r - 1 >= 0) { sum -= src[y * w + x - r - 1]; count--; }
          dst[y * w + x] = Math.round(sum / count);
        }
      }
      [src, dst] = [dst, src];
      // 垂直パス
      for (let x = 0; x < w; x++) {
        let sum = 0, count = 0;
        for (let y = 0; y < Math.min(r, h); y++) { sum += src[y * w + x]; count++; }
        for (let y = 0; y < h; y++) {
          if (y + r < h) { sum += src[(y + r) * w + x]; count++; }
          if (y - r - 1 >= 0) { sum -= src[(y - r - 1) * w + x]; count--; }
          dst[y * w + x] = Math.round(sum / count);
        }
      }
      [src, dst] = [dst, src];
    }
    return src;
  },

  // Sauvola法: 局所的な平均と標準偏差で二値化閾値を計算
  // T(x,y) = mean * (1 + k * (stddev / R - 1))
  _sauvolaThreshold(gray, w, h, windowSize, k) {
    const R = 128;
    const half = Math.floor(windowSize / 2);
    const result = new Uint8Array(w * h);

    // 積分画像（高速化）
    const integral = new Float64Array(w * h);
    const integralSq = new Float64Array(w * h);
    for (let y = 0; y < h; y++) {
      let rowSum = 0, rowSumSq = 0;
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        const v = gray[idx];
        rowSum += v;
        rowSumSq += v * v;
        integral[idx] = rowSum + (y > 0 ? integral[(y - 1) * w + x] : 0);
        integralSq[idx] = rowSumSq + (y > 0 ? integralSq[(y - 1) * w + x] : 0);
      }
    }

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const x1 = Math.max(0, x - half) - 1;
        const y1 = Math.max(0, y - half) - 1;
        const x2 = Math.min(w - 1, x + half);
        const y2 = Math.min(h - 1, y + half);
        const area = (x2 - (x1 >= 0 ? x1 : -1)) * (y2 - (y1 >= 0 ? y1 : -1));

        let sum = integral[y2 * w + x2];
        let sumSq = integralSq[y2 * w + x2];
        if (x1 >= 0) { sum -= integral[y2 * w + x1]; sumSq -= integralSq[y2 * w + x1]; }
        if (y1 >= 0) { sum -= integral[y1 * w + x2]; sumSq -= integralSq[y1 * w + x2]; }
        if (x1 >= 0 && y1 >= 0) { sum += integral[y1 * w + x1]; sumSq += integralSq[y1 * w + x1]; }

        const mean = sum / area;
        const variance = Math.max(0, sumSq / area - mean * mean);
        const stddev = Math.sqrt(variance);
        const threshold = mean * (1 + k * (stddev / R - 1));

        const idx = y * w + x;
        result[idx] = gray[idx] > threshold ? 255 : 0;
      }
    }
    return result;
  },

  // ── OCR実行（2パス方式） ──
  async recognize(imageSource, onProgress) {
    await this.loadTesseract();

    let input = imageSource;
    if (imageSource instanceof HTMLImageElement) {
      input = this.preprocessImage(imageSource);
    }

    // PSM 3 = Fully automatic page segmentation (default)
    const result = await Tesseract.recognize(input, 'jpn+eng', {
      logger: m => {
        if (m.status === 'recognizing text' && onProgress) {
          onProgress(Math.round(m.progress * 100));
        }
      },
    });

    return result.data.text;
  },

  // ── 名刺テキスト解析 ──
  parseBusinessCard(text) {
    // OCRテキストを正規化（全角→半角英数字、不要文字除去）
    const normalized = text
      .replace(/[Ａ-Ｚ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0))
      .replace(/[ａ-ｚ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0))
      .replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0))
      .replace(/ー/g, '-')
      .replace(/＠/g, '@')
      .replace(/．/g, '.')
      .replace(/\u3000/g, ' '); // 全角スペース→半角

    const lines = normalized.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    const result = {
      name: '',
      company: '',
      position: '',
      phone: '',
      mobile: '',
      email: '',
    };

    const emailRegex = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/;
    const companyKeywords = /株式会社|有限会社|合同会社|一般社団法人|NPO法人|医療法人|社会福祉法人|合資会社|（株）|\(株\)|㈱/;
    const positionKeywords = /代表取締役|取締役|代表|社長|副社長|専務|常務|本部長|部長|次長|課長|室長|係長|主任|マネージャー|ディレクター|CEO|COO|CTO|CFO|理事長|理事|院長|所長|店長|支店長|支配人|顧問|会長|監査|参与|主事|営業部|総務部|企画部|技術部|開発部|製造部|管理部/;
    const addressKeywords = /〒|都|道|府|県|市|区|町|村|丁目|番地|番|号|ビル|階|F$/;
    const phoneRegex = /0\d{1,4}[-\s]?\d{1,4}[-\s]?\d{2,4}/g;
    const mobilePrefix = /^0[789]0/;
    const fullText = lines.join(' ');

    // ── メールアドレス ──
    const emailMatch = fullText.match(emailRegex);
    if (emailMatch) result.email = emailMatch[0];

    // ── 電話番号（全テキストから抽出、携帯/固定を分類）──
    const allPhones = [];
    const phoneMatches = fullText.match(phoneRegex);
    if (phoneMatches) {
      phoneMatches.forEach(ph => {
        const cleaned = ph.replace(/[-\s]/g, '');
        if (cleaned.length >= 10 && cleaned.length <= 11 && !allPhones.includes(cleaned)) {
          allPhones.push(cleaned);
        }
      });
    }
    for (const ph of allPhones) {
      if (mobilePrefix.test(ph)) {
        if (!result.mobile) result.mobile = ph;
      } else {
        if (!result.phone) result.phone = ph;
      }
    }

    // ── 会社名（「株式会社」等のキーワードを含む行）──
    for (const line of lines) {
      if (companyKeywords.test(line) && !addressKeywords.test(line)) {
        let cleaned = line
          .replace(/〒?\d{3}-?\d{4}/g, '')
          .replace(/TEL.*|FAX.*|tel.*|fax.*/gi, '')
          .replace(/0\d{1,4}[-\s]?\d{1,4}[-\s]?\d{2,4}/g, '')
          .trim();
        if (cleaned.length > 2) {
          result.company = cleaned;
          break;
        }
      }
    }

    // ── 役職 ──
    for (const line of lines) {
      if (
        positionKeywords.test(line) &&
        line.length < 40 &&
        !companyKeywords.test(line) &&
        !addressKeywords.test(line) &&
        line !== result.company
      ) {
        result.position = line;
        break;
      }
    }

    // ── 氏名（複数パターンで段階的に検出）──
    const usedLines = new Set([result.company, result.position]);

    // 除外条件
    const isExcluded = (line) => {
      if (usedLines.has(line)) return true;
      if (companyKeywords.test(line)) return true;
      if (addressKeywords.test(line)) return true;
      if (emailRegex.test(line)) return true;
      if (/TEL|FAX|tel|fax|電話|携帯|mail|URL|http|www/i.test(line)) return true;
      if (/0\d{9,10}/.test(line.replace(/[-\s]/g, ''))) return true;
      if (/〒?\d{3}-?\d{4}/.test(line)) return true;
      return false;
    };

    // パターン1: 漢字 姓 + スペース + 漢字 名
    const nameP1 = /^[\u4E00-\u9FFF\u3400-\u4DBF]{1,5}\s+[\u4E00-\u9FFF\u3400-\u4DBF]{1,5}$/;
    // パターン2: 漢字のみ2〜6文字
    const nameP2 = /^[\u4E00-\u9FFF\u3400-\u4DBF]{2,6}$/;
    // パターン3: カタカナ姓名
    const nameP3 = /^[\u30A0-\u30FF]{2,8}\s*[\u30A0-\u30FF]{2,8}$/;
    // パターン4: 混合（漢字+カタカナ or ひらがな）
    const nameP4 = /^[\u4E00-\u9FFF\u3400-\u4DBF\u30A0-\u30FF\u3040-\u309F]{1,5}\s+[\u4E00-\u9FFF\u3400-\u4DBF\u30A0-\u30FF\u3040-\u309F]{1,5}$/;
    // パターン5: アルファベット名
    const nameP5 = /^[A-Z][a-z]+\s+[A-Z][a-z]+$/;

    const patterns = [nameP1, nameP2, nameP3, nameP4, nameP5];
    for (const pattern of patterns) {
      if (result.name) break;
      for (const line of lines) {
        if (pattern.test(line) && !isExcluded(line)) {
          result.name = line.replace(/\s+/g, ' ');
          break;
        }
      }
    }

    // フォールバック: 短い行で未使用のもの（名前の可能性が高い）
    if (!result.name) {
      for (const line of lines) {
        if (line.length >= 2 && line.length <= 12 && !isExcluded(line) && !positionKeywords.test(line)) {
          // 数字が半分以上含まれる行は除外
          const digitRatio = (line.match(/\d/g) || []).length / line.length;
          if (digitRatio < 0.3) {
            result.name = line.replace(/\s+/g, ' ');
            break;
          }
        }
      }
    }

    result._rawText = text;
    return result;
  },

  fileToImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = e => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  },

  fileToDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = e => resolve(e.target.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  },
};

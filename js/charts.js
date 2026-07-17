// SkinGuard — 차트 & 시각화
// Canvas-based chart/visualization module

const Charts = {
  // ─── Color constants matching the CSS design system ───
  COLORS: {
    safe: '#4ade80',
    caution: '#fbbf24',
    danger: '#f43f5e',
    primary: '#a78bfa',
    info: '#38bdf8',
    text: '#e2e8f0',
    textMuted: '#94a3b8',
    bg: '#1e1b2e',
    bgCard: 'rgba(255, 255, 255, 0.05)',
    gridLine: 'rgba(255, 255, 255, 0.06)'
  },

  // ─── Score Gauge ───────────────────────────────────────

  /**
   * Draw a circular score gauge.
   * Shows a circle with the score number in the center.
   * Circle color changes based on score (safe/caution/danger).
   * @param {HTMLCanvasElement} canvas
   * @param {number} score - 0–100
   * @param {object} options - { size, lineWidth, animated, label }
   */
  drawScoreGauge(canvas, score, options = {}) {
    const size = options.size || Math.min(canvas.parentElement?.clientWidth || 200, 200);
    const lineWidth = options.lineWidth || 12;
    const animated = options.animated !== undefined ? options.animated : true;
    const label = options.label || '';

    const ctx = this.setupCanvas(canvas, size, size);
    const cx = size / 2;
    const cy = size / 2;
    const radius = (size - lineWidth * 2 - 16) / 2; // padding for glow
    const startAngle = Math.PI * 0.75;             // 7 o'clock
    const totalAngle = Math.PI * 1.5;              // sweep to 5 o'clock

    const scoreColor = this._getGaugeColor(score);
    const grade = this._getGrade(score);

    const draw = (current) => {
      ctx.clearRect(0, 0, size, size);

      // — Background track —
      ctx.beginPath();
      ctx.arc(cx, cy, radius, startAngle, startAngle + totalAngle);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.stroke();

      // — Foreground arc —
      const fraction = Math.max(0, Math.min(current, 100)) / 100;
      const endAngle = startAngle + totalAngle * fraction;

      if (fraction > 0) {
        // Glow layer (wider, blurred)
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, radius, startAngle, endAngle);
        ctx.strokeStyle = scoreColor;
        ctx.lineWidth = lineWidth + 8;
        ctx.lineCap = 'round';
        ctx.globalAlpha = 0.25;
        ctx.filter = 'blur(8px)';
        ctx.stroke();
        ctx.restore();

        // Second glow (tighter)
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, radius, startAngle, endAngle);
        ctx.strokeStyle = scoreColor;
        ctx.lineWidth = lineWidth + 2;
        ctx.lineCap = 'round';
        ctx.globalAlpha = 0.45;
        ctx.filter = 'blur(3px)';
        ctx.stroke();
        ctx.restore();

        // Main arc
        ctx.beginPath();
        ctx.arc(cx, cy, radius, startAngle, endAngle);
        ctx.strokeStyle = scoreColor;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Bright tip dot
        const tipX = cx + Math.cos(endAngle) * radius;
        const tipY = cy + Math.sin(endAngle) * radius;
        ctx.beginPath();
        ctx.arc(tipX, tipY, lineWidth / 2.5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.7;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // — Score number in center —
      const displayScore = Math.round(current);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Score text shadow/glow
      ctx.save();
      ctx.font = `bold ${size * 0.22}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      ctx.fillStyle = scoreColor;
      ctx.globalAlpha = 0.3;
      ctx.filter = 'blur(6px)';
      ctx.fillText(displayScore, cx, cy - size * 0.04);
      ctx.restore();

      // Score number
      ctx.font = `bold ${size * 0.22}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      ctx.fillStyle = this.COLORS.text;
      ctx.fillText(displayScore, cx, cy - size * 0.04);

      // Grade letter
      ctx.font = `600 ${size * 0.09}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      ctx.fillStyle = scoreColor;
      ctx.fillText(grade, cx, cy + size * 0.12);

      // Label text (Korean)
      if (label) {
        ctx.font = `500 ${size * 0.065}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        ctx.fillStyle = this.COLORS.textMuted;
        ctx.fillText(label, cx, cy + size * 0.23);
      }
    };

    if (animated) {
      this.animateValue(0, score, 900, draw);
    } else {
      draw(score);
    }
  },

  /**
   * Determine gauge color from score with gradient transitions.
   * @private
   */
  _getGaugeColor(score) {
    if (score >= 95) return this.COLORS.safe;
    if (score >= 75) {
      // Lerp between safe and caution
      const t = (score - 75) / 20;
      return this._lerpColor(this.COLORS.caution, this.COLORS.safe, t);
    }
    if (score >= 60) return this.COLORS.caution;
    return this.COLORS.danger;
  },

  /**
   * Get a grade letter for a score.
   * @private
   */
  _getGrade(score) {
    if (score >= 90) return 'A+';
    if (score >= 80) return 'A';
    if (score >= 70) return 'B';
    if (score >= 60) return 'C';
    if (score >= 40) return 'D';
    return 'F';
  },

  // ─── Category Bar Chart ────────────────────────────────

  /**
   * Draw a horizontal bar chart showing ingredient categories.
   * @param {HTMLCanvasElement} canvas
   * @param {object} categories - { humectant: 5, emollient: 3, … }
   * @param {object} options - { barHeight, gap, maxBars, animated }
   */
  drawCategoryChart(canvas, categories, options = {}) {
    const barHeight = options.barHeight || 24;
    const gap = options.gap || 10;
    const maxBars = options.maxBars || 8;
    const animated = options.animated !== undefined ? options.animated : true;

    // Korean labels for common categories
    const koreanLabels = {
      humectant: '보습제',
      emollient: '유연제',
      surfactant: '계면활성제',
      preservative: '방부제',
      fragrance: '향료',
      antioxidant: '항산화제',
      sunscreen: '자외선차단제',
      emulsifier: '유화제',
      thickener: '증점제',
      colorant: '착색제',
      pH_adjuster: 'pH 조절제',
      chelating_agent: '킬레이트제',
      exfoliant: '각질제거제',
      solvent: '용매',
      conditioning_agent: '컨디셔닝제',
      other: '기타'
    };

    // Sort by count descending and limit
    const sorted = Object.entries(categories)
      .sort((a, b) => b[1] - a[1])
      .slice(0, maxBars);

    if (sorted.length === 0) return;

    const maxCount = sorted[0][1];
    const labelWidth = 90;
    const countWidth = 36;
    const padding = { top: 8, right: 12, bottom: 8, left: 8 };

    const width = canvas.parentElement?.clientWidth || 300;
    const height = padding.top + padding.bottom + sorted.length * (barHeight + gap) - gap;
    const ctx = this.setupCanvas(canvas, width, height);
    const barAreaWidth = width - padding.left - labelWidth - countWidth - padding.right;

    const draw = (progress) => {
      ctx.clearRect(0, 0, width, height);

      sorted.forEach((entry, i) => {
        const [key, count] = entry;
        const label = koreanLabels[key] || key;
        const y = padding.top + i * (barHeight + gap);
        const barW = maxCount > 0 ? (count / maxCount) * barAreaWidth * progress : 0;
        const opacity = 1 - (i * 0.08);

        // Label
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.font = `500 12px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        ctx.fillStyle = this.COLORS.textMuted;
        ctx.fillText(label, padding.left + labelWidth - 8, y + barHeight / 2);

        // Bar background
        const barX = padding.left + labelWidth;
        ctx.fillStyle = this.COLORS.bgCard;
        this._roundRect(ctx, barX, y, barAreaWidth, barHeight, 6);
        ctx.fill();

        // Bar fill
        if (barW > 0) {
          ctx.save();
          ctx.globalAlpha = opacity;
          const gradient = ctx.createLinearGradient(barX, 0, barX + barW, 0);
          gradient.addColorStop(0, this.COLORS.primary);
          gradient.addColorStop(1, this._adjustAlpha(this.COLORS.primary, 0.6));
          ctx.fillStyle = gradient;
          this._roundRect(ctx, barX, y, Math.max(barW, 6), barHeight, 6);
          ctx.fill();
          ctx.restore();
        }

        // Count number
        ctx.textAlign = 'left';
        ctx.fillStyle = this.COLORS.text;
        ctx.font = `600 12px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        const countText = String(count);
        ctx.fillText(countText, padding.left + labelWidth + barAreaWidth + 8, y + barHeight / 2);
      });
    };

    if (animated) {
      this.animateValue(0, 1, 700, draw);
    } else {
      draw(1);
    }
  },

  // ─── Radar / Spider Chart ──────────────────────────────

  /**
   * Draw a radar/spider chart for product comparison.
   * Axes: 안전 점수, 코메도 위험, 자극 위험, 매칭률, 성분 수
   * @param {HTMLCanvasElement} canvas
   * @param {object[]} products - Array of product data objects (max 2)
   *   Each: { safetyScore, comedogenicRisk, irritantRisk, matchRate, ingredientCount }
   *   All values normalized 0–100
   * @param {object} options
   */
  drawRadarChart(canvas, products, options = {}) {
    const size = options.size || Math.min(canvas.parentElement?.clientWidth || 300, 300);
    const animated = options.animated !== undefined ? options.animated : true;

    const ctx = this.setupCanvas(canvas, size, size);
    const cx = size / 2;
    const cy = size / 2;
    const maxRadius = size * 0.34;
    const levels = 4;

    const axes = [
      { key: 'safetyScore',     label: '안전 점수' },
      { key: 'comedogenicRisk', label: '코메도 위험' },
      { key: 'irritantRisk',    label: '자극 위험' },
      { key: 'matchRate',       label: '매칭률' },
      { key: 'ingredientCount', label: '성분 수' }
    ];

    const numAxes = axes.length;
    const angleStep = (Math.PI * 2) / numAxes;
    const startOffset = -Math.PI / 2; // start from top

    const productColors = [this.COLORS.primary, this.COLORS.info];

    const draw = (progress) => {
      ctx.clearRect(0, 0, size, size);

      // — Grid rings —
      for (let lvl = 1; lvl <= levels; lvl++) {
        const r = (maxRadius / levels) * lvl;
        ctx.beginPath();
        for (let a = 0; a < numAxes; a++) {
          const angle = startOffset + a * angleStep;
          const x = cx + Math.cos(angle) * r;
          const y = cy + Math.sin(angle) * r;
          if (a === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = this.COLORS.gridLine;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // — Axis lines —
      for (let a = 0; a < numAxes; a++) {
        const angle = startOffset + a * angleStep;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(angle) * maxRadius, cy + Math.sin(angle) * maxRadius);
        ctx.strokeStyle = this.COLORS.gridLine;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // — Axis labels —
      ctx.font = `500 11px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      ctx.fillStyle = this.COLORS.textMuted;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let a = 0; a < numAxes; a++) {
        const angle = startOffset + a * angleStep;
        const labelRadius = maxRadius + 20;
        const lx = cx + Math.cos(angle) * labelRadius;
        const ly = cy + Math.sin(angle) * labelRadius;

        // Adjust alignment based on position
        if (Math.abs(Math.cos(angle)) > 0.3) {
          ctx.textAlign = Math.cos(angle) > 0 ? 'left' : 'right';
        } else {
          ctx.textAlign = 'center';
        }
        ctx.fillText(axes[a].label, lx, ly);
      }

      // — Data polygons —
      products.slice(0, 2).forEach((product, pi) => {
        const color = productColors[pi];
        ctx.beginPath();

        for (let a = 0; a < numAxes; a++) {
          const angle = startOffset + a * angleStep;
          const val = Math.max(0, Math.min(product[axes[a].key] || 0, 100));
          const r = (val / 100) * maxRadius * progress;
          const x = cx + Math.cos(angle) * r;
          const y = cy + Math.sin(angle) * r;
          if (a === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();

        // Semi-transparent fill
        ctx.fillStyle = this._adjustAlpha(color, 0.15);
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Data points
        for (let a = 0; a < numAxes; a++) {
          const angle = startOffset + a * angleStep;
          const val = Math.max(0, Math.min(product[axes[a].key] || 0, 100));
          const r = (val / 100) * maxRadius * progress;
          const x = cx + Math.cos(angle) * r;
          const y = cy + Math.sin(angle) * r;

          ctx.beginPath();
          ctx.arc(x, y, 3.5, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(x, y, 2, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
        }
      });

      // — Legend (if 2 products) —
      if (products.length >= 2) {
        const legendY = size - 16;
        const legendSpacing = 100;
        const legendStartX = cx - legendSpacing / 2;

        products.slice(0, 2).forEach((product, pi) => {
          const lx = legendStartX + pi * legendSpacing;
          const color = productColors[pi];

          // Color dot
          ctx.beginPath();
          ctx.arc(lx, legendY, 4, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();

          // Label
          ctx.textAlign = 'left';
          ctx.font = `500 10px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
          ctx.fillStyle = this.COLORS.textMuted;
          ctx.fillText(product.name || `제품 ${pi + 1}`, lx + 8, legendY + 1);
        });
      }
    };

    if (animated) {
      this.animateValue(0, 1, 800, draw);
    } else {
      draw(1);
    }
  },

  // ─── Donut Chart ───────────────────────────────────────

  /**
   * Draw a mini donut chart showing safe/caution/danger/unknown distribution.
   * @param {HTMLCanvasElement} canvas
   * @param {object} data - { safe: n, caution: n, danger: n, unknown: n }
   * @param {object} options
   */
  drawDonutChart(canvas, data, options = {}) {
    const size = options.size || Math.min(canvas.parentElement?.clientWidth || 160, 160);
    const lineWidth = options.lineWidth || 18;
    const animated = options.animated !== undefined ? options.animated : true;

    const ctx = this.setupCanvas(canvas, size, size);
    const cx = size / 2;
    const cy = size / 2;
    const radius = (size - lineWidth - 12) / 2;

    const segments = [
      { key: 'safe',    color: this.COLORS.safe },
      { key: 'caution', color: this.COLORS.caution },
      { key: 'danger',  color: this.COLORS.danger },
      { key: 'unknown', color: this.COLORS.textMuted }
    ];

    const total = segments.reduce((sum, seg) => sum + (data[seg.key] || 0), 0);
    if (total === 0) return;

    const gapAngle = 0.06; // radians between segments
    const activeSegments = segments.filter(s => (data[s.key] || 0) > 0);
    const totalGap = activeSegments.length * gapAngle;
    const availableAngle = Math.PI * 2 - totalGap;

    const koreanLabels = {
      safe: '안전',
      caution: '주의',
      danger: '위험',
      unknown: '미확인'
    };

    const draw = (progress) => {
      ctx.clearRect(0, 0, size, size);

      // — Donut segments —
      let currentAngle = -Math.PI / 2; // start from top

      segments.forEach(seg => {
        const count = data[seg.key] || 0;
        if (count === 0) return;

        const segAngle = (count / total) * availableAngle * progress;

        ctx.beginPath();
        ctx.arc(cx, cy, radius, currentAngle, currentAngle + segAngle);
        ctx.strokeStyle = seg.color;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = 'round';
        ctx.stroke();

        currentAngle += segAngle + gapAngle;
      });

      // — Center text —
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Total count
      ctx.font = `bold ${size * 0.2}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      ctx.fillStyle = this.COLORS.text;
      ctx.fillText(String(total), cx, cy - size * 0.03);

      // Label
      ctx.font = `500 ${size * 0.075}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      ctx.fillStyle = this.COLORS.textMuted;
      ctx.fillText('전체 성분', cx, cy + size * 0.1);
    };

    if (animated) {
      this.animateValue(0, 1, 750, draw);
    } else {
      draw(1);
    }
  },

  // ─── Sparkline ─────────────────────────────────────────

  /**
   * Draw a mini sparkline-style risk indicator.
   * @param {HTMLCanvasElement} canvas
   * @param {number[]} values - Array of risk values (0–100)
   * @param {object} options
   */
  drawSparkline(canvas, values, options = {}) {
    if (!values || values.length < 2) return;

    const width = options.width || canvas.parentElement?.clientWidth || 120;
    const height = options.height || 40;
    const animated = options.animated !== undefined ? options.animated : true;

    const ctx = this.setupCanvas(canvas, width, height);
    const padding = { top: 4, right: 4, bottom: 4, left: 4 };
    const drawW = width - padding.left - padding.right;
    const drawH = height - padding.top - padding.bottom;

    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);
    const range = maxVal - minVal || 1;

    // Determine trend: compare last value to first
    const trend = values[values.length - 1] - values[0];
    const lineColor = trend > 5 ? this.COLORS.danger : trend < -5 ? this.COLORS.safe : this.COLORS.caution;

    // Compute points
    const points = values.map((v, i) => ({
      x: padding.left + (i / (values.length - 1)) * drawW,
      y: padding.top + drawH - ((v - minVal) / range) * drawH
    }));

    const draw = (progress) => {
      ctx.clearRect(0, 0, width, height);

      // How many points to draw based on progress
      const pointCount = Math.max(2, Math.ceil(points.length * progress));
      const visiblePoints = points.slice(0, pointCount);

      // — Filled area beneath —
      ctx.beginPath();
      ctx.moveTo(visiblePoints[0].x, height - padding.bottom);
      visiblePoints.forEach(p => ctx.lineTo(p.x, p.y));
      ctx.lineTo(visiblePoints[visiblePoints.length - 1].x, height - padding.bottom);
      ctx.closePath();

      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, this._adjustAlpha(lineColor, 0.25));
      gradient.addColorStop(1, this._adjustAlpha(lineColor, 0.0));
      ctx.fillStyle = gradient;
      ctx.fill();

      // — Line —
      ctx.beginPath();
      visiblePoints.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y);
        else {
          // Smooth curve through points using quadratic bezier
          const prev = visiblePoints[i - 1];
          const midX = (prev.x + p.x) / 2;
          ctx.quadraticCurveTo(prev.x + (midX - prev.x) * 0.8, prev.y, midX, (prev.y + p.y) / 2);
          ctx.quadraticCurveTo(p.x - (p.x - midX) * 0.8, p.y, p.x, p.y);
        }
      });
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();

      // — End dot —
      const lastPt = visiblePoints[visiblePoints.length - 1];
      ctx.beginPath();
      ctx.arc(lastPt.x, lastPt.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = lineColor;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(lastPt.x, lastPt.y, 1.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    };

    if (animated) {
      this.animateValue(0, 1, 600, draw);
    } else {
      draw(1);
    }
  },

  // ─── Utility Methods ───────────────────────────────────

  /**
   * Get color for a given score.
   * @param {number} score - 0–100
   * @returns {string} hex color
   */
  getScoreColor(score) {
    if (score >= 85) return this.COLORS.safe;
    if (score >= 60) return this.COLORS.caution;
    return this.COLORS.danger;
  },

  /**
   * Setup canvas for HiDPI / Retina displays.
   * @param {HTMLCanvasElement} canvas
   * @param {number} width  - CSS width
   * @param {number} height - CSS height
   * @returns {CanvasRenderingContext2D}
   */
  setupCanvas(canvas, width, height) {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    return ctx;
  },

  /**
   * Animate a value from `from` to `to` over `duration` ms
   * with easeOutCubic easing.
   * @param {number} from
   * @param {number} to
   * @param {number} duration  - milliseconds
   * @param {function} callback - called each frame with current value
   */
  animateValue(from, to, duration, callback) {
    const start = performance.now();
    const step = (timestamp) => {
      const elapsed = timestamp - start;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = from + (to - from) * eased;
      callback(current);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  },

  // ─── Private Helpers ───────────────────────────────────

  /**
   * Draw a rounded rectangle path (fills but does NOT stroke).
   * @private
   */
  _roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  },

  /**
   * Linearly interpolate between two hex colors.
   * @private
   * @param {string} colorA - hex e.g. '#fbbf24'
   * @param {string} colorB - hex e.g. '#4ade80'
   * @param {number} t      - 0 → colorA, 1 → colorB
   * @returns {string} hex color
   */
  _lerpColor(colorA, colorB, t) {
    const a = this._hexToRgb(colorA);
    const b = this._hexToRgb(colorB);
    const r = Math.round(a.r + (b.r - a.r) * t);
    const g = Math.round(a.g + (b.g - a.g) * t);
    const bl = Math.round(a.b + (b.b - a.b) * t);
    return `rgb(${r}, ${g}, ${bl})`;
  },

  /**
   * Parse a hex color string into { r, g, b }.
   * @private
   */
  _hexToRgb(hex) {
    const h = hex.replace('#', '');
    return {
      r: parseInt(h.substring(0, 2), 16),
      g: parseInt(h.substring(2, 4), 16),
      b: parseInt(h.substring(4, 6), 16)
    };
  },

  /**
   * Return an rgba() string for a hex color with a given alpha.
   * @private
   * @param {string} hex
   * @param {number} alpha - 0–1
   * @returns {string} rgba(…)
   */
  _adjustAlpha(hex, alpha) {
    const { r, g, b } = this._hexToRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
};

// SkinGuard — UI 렌더링

const UI = {
  // ═══ STATE ═══════════════════════════════════════════════════
  currentView: 'dashboard',
  selectedProductId: null,
  compareProduct1Id: null,
  compareProduct2Id: null,

  // Category labels
  CATEGORIES: {
    toner: '토너', serum: '세럼', cream: '크림', cleanser: '클렌저',
    essence: '에센스', ampoule: '앰플', sunscreen: '선크림',
    oil: '오일', mask: '마스크', other: '기타'
  },

  // ═══ INITIALIZATION ══════════════════════════════════════════

  /**
   * Initialize UI — bind events, render initial view
   */
  init() {
    const main = document.getElementById('app-main');
    if (!main) return;

    // ── Event delegation on #app-main ──
    main.addEventListener('click', (e) => this._handleMainClick(e));
    main.addEventListener('input', (e) => this._handleMainInput(e));
    main.addEventListener('change', (e) => this._handleMainChange(e));

    // ── Sidebar nav ──
    const sidebar = document.getElementById('sidebar-nav');
    if (sidebar) {
      sidebar.addEventListener('click', (e) => {
        const navItem = e.target.closest('[data-view]');
        if (navItem) {
          e.preventDefault();
          this.navigate(navItem.dataset.view);
        }
      });
    }

    // ── Bottom nav (mobile) ──
    const bottomNav = document.getElementById('bottom-nav');
    if (bottomNav) {
      bottomNav.addEventListener('click', (e) => {
        const navItem = e.target.closest('[data-view]');
        if (navItem) {
          e.preventDefault();
          this.navigate(navItem.dataset.view);
        }
      });
    }

    // ── Modal root — close on overlay click ──
    const modalRoot = document.getElementById('modal-root');
    if (modalRoot) {
      modalRoot.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal-overlay')) {
          this.closeModal();
        }
        const closeBtn = e.target.closest('[data-modal-close]');
        if (closeBtn) this.closeModal();

        const action = e.target.closest('[data-modal-action]');
        if (action) this._handleModalAction(action.dataset.modalAction, action.dataset);
      });
    }

    // ── Keyboard: Escape closes modal ──
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.closeModal();
    });

    // ── File import handler ──
    document.addEventListener('change', (e) => {
      if (e.target && e.target.id === 'import-file-input') {
        this._handleImportFile(e.target);
      }
    });

    // Render initial view
    this.renderDashboard();
    this.updateNav('dashboard');
  },

  // ═══ NAVIGATION ══════════════════════════════════════════════

  /**
   * Switch to a view
   */
  navigate(view, data) {
    this.currentView = view;
    this.updateNav(view);

    switch (view) {
      case 'dashboard':
        this.renderDashboard();
        break;
      case 'add-product':
        this.renderAddProduct(data || null);
        break;
      case 'analysis':
        if (data && data.productId) {
          this.selectedProductId = data.productId;
        }
        this.renderAnalysis(this.selectedProductId);
        break;
      case 'compare':
        this.renderCompare();
        break;
      case 'routine':
        this.renderRoutine();
        break;
      default:
        this.renderDashboard();
    }

    // Scroll to top
    const main = document.getElementById('app-main');
    if (main) main.scrollTop = 0;
  },

  /**
   * Update nav active state
   */
  updateNav(view) {
    // Sidebar
    document.querySelectorAll('#sidebar-nav [data-view]').forEach(item => {
      item.classList.toggle('active', item.dataset.view === view);
    });
    // Bottom nav
    document.querySelectorAll('#bottom-nav [data-view]').forEach(item => {
      item.classList.toggle('active', item.dataset.view === view);
    });
  },

  // ═══ VIEW: DASHBOARD ═════════════════════════════════════════

  renderDashboard() {
    const main = document.getElementById('app-main');
    const products = Storage.getProducts();

    // Stats
    const totalProducts = products.length;
    const avgScore = totalProducts > 0
      ? Math.round(products.reduce((s, p) => s + (p.score || 0), 0) / totalProducts)
      : 0;
    const dangerCount = products.reduce((c, p) => {
      return c + (p.report ? p.report.dangerIngredients.length : 0);
    }, 0);
    const safeCount = products.filter(p => (p.score || 0) >= 85).length;

    // Safety ranking — sorted by score desc
    const ranked = [...products].sort((a, b) => (b.score || 0) - (a.score || 0));

    // Top danger ingredients across all products
    const dangerMap = new Map();
    products.forEach(p => {
      if (p.report && p.report.dangerIngredients) {
        p.report.dangerIngredients.forEach(entry => {
          const key = entry.name.toLowerCase();
          if (!dangerMap.has(key)) {
            dangerMap.set(key, { name: entry.name, data: entry.data, count: 0, products: [] });
          }
          const item = dangerMap.get(key);
          item.count++;
          item.products.push(p.name);
        });
      }
    });
    const topDangers = [...dangerMap.values()].sort((a, b) => b.count - a.count).slice(0, 5);

    main.innerHTML = `
      <div class="animate-fade-in">
        <div class="flex-between mb-lg">
          <div>
            <h1 class="animate-slide-up">대시보드</h1>
            <p class="mt-sm text-sm">내 스킨케어 제품의 안전성을 한눈에 확인하세요</p>
          </div>
          <button class="btn btn-primary" data-action="go-add-product">
            ✚ 제품 등록
          </button>
        </div>

        <!-- Stat Cards -->
        <div class="dashboard-grid mb-xl">
          ${this.renderStatCard('📦', totalProducts, '등록 제품', null, 'delay-1')}
          ${this.renderStatCard('🛡️', avgScore > 0 ? avgScore + '점' : '-', '평균 안전 점수', null, 'delay-2', avgScore >= 85 ? 'safe' : avgScore >= 60 ? 'caution' : avgScore > 0 ? 'danger' : '')}
          ${this.renderStatCard('⚠️', dangerCount, '위험 성분 발견', null, 'delay-3', 'danger')}
          ${this.renderStatCard('✅', safeCount, '안전 제품', null, 'delay-4', 'safe')}
        </div>

        <div class="dashboard-grid">
          <!-- Safety Ranking -->
          <div class="card-glass no-hover animate-slide-up delay-3">
            <div class="card-header">
              <h3>🏆 안전 점수 랭킹</h3>
            </div>
            <div class="card-body">
              ${ranked.length > 0 ? ranked.slice(0, 5).map((p, i) => this.renderRankingItem(p, i + 1)).join('') : `
                <div class="empty-state">
                  <div class="empty-state-icon">📋</div>
                  <p class="empty-state-title">등록된 제품이 없습니다</p>
                  <p class="empty-state-description">제품을 등록하면 안전 점수 랭킹이 여기에 표시됩니다.</p>
                </div>
              `}
            </div>
          </div>

          <!-- Top Danger Ingredients -->
          <div class="card-glass no-hover animate-slide-up delay-4">
            <div class="card-header">
              <h3>🚨 주의 성분 TOP 5</h3>
            </div>
            <div class="card-body">
              ${topDangers.length > 0 ? topDangers.map((d, i) => `
                <div class="ranking-item" data-action="show-ingredient-info" data-ingredient-name="${this.escapeHtml(d.name)}">
                  <div class="ranking-position">${i + 1}</div>
                  <div class="ranking-info">
                    <div class="ranking-name font-en">${this.escapeHtml(d.name)}</div>
                    <div class="ranking-detail">${d.products.slice(0, 2).map(n => this.escapeHtml(n)).join(', ')}${d.products.length > 2 ? ` 외 ${d.products.length - 2}개` : ''}</div>
                  </div>
                  <div class="ranking-value text-danger">${d.count}회</div>
                </div>
              `).join('') : `
                <div class="empty-state">
                  <div class="empty-state-icon">🎉</div>
                  <p class="empty-state-title">위험 성분 없음</p>
                  <p class="empty-state-description">등록된 제품에서 위험 성분이 발견되지 않았습니다.</p>
                </div>
              `}
            </div>
          </div>

          <!-- Recent Products -->
          <div class="card-glass no-hover animate-slide-up delay-5" style="grid-column: 1 / -1;">
            <div class="card-header">
              <h3>📋 최근 등록 제품</h3>
              ${products.length > 4 ? `<button class="btn btn-ghost btn-sm" data-action="go-add-product">모두 보기 →</button>` : ''}
            </div>
            <div class="card-body">
              ${products.length > 0 ? `
                <div class="dashboard-grid">
                  ${[...products].reverse().slice(0, 4).map(p => this.renderProductCard(p)).join('')}
                </div>
              ` : `
                <div class="empty-state">
                  <div class="empty-state-icon">🧴</div>
                  <p class="empty-state-title">아직 등록된 제품이 없어요</p>
                  <p class="empty-state-description">스킨케어 제품의 성분을 분석하려면 제품을 등록해 보세요!</p>
                  <button class="btn btn-primary" data-action="go-add-product">첫 제품 등록하기</button>
                </div>
              `}
            </div>
          </div>
        </div>

        <!-- Disclaimer -->
        <div class="disclaimer mt-xl animate-fade-in delay-6">
          <div class="disclaimer-title"><span class="disclaimer-icon">ℹ️</span>안내</div>
          ⚠️ 본 분석은 성분의 코메도제닉 등급을 기반으로 한 참고용 정보이며, 개인의 피부 반응은 다를 수 있습니다. 정확한 진단은 피부과 전문의와 상담하세요. 출처: Fulton (1989), DiNardo &amp; Downs (1990)
        </div>
      </div>
    `;

    // Draw dashboard chart if Charts is available and there are products
    if (typeof Charts !== 'undefined' && products.length > 0) {
      this._scheduleCharts(() => {
        const chartCanvas = main.querySelector('#dashboard-chart');
        if (chartCanvas && Charts.drawScoreDistribution) {
          Charts.drawScoreDistribution(chartCanvas, products);
        }
      });
    }
  },

  // ═══ VIEW: ADD PRODUCT ═══════════════════════════════════════

  renderAddProduct(editProduct = null) {
    const main = document.getElementById('app-main');
    const isEdit = editProduct && editProduct.id;
    const product = isEdit ? editProduct : { name: '', brand: '', category: 'other', ingredientsRaw: '' };

    main.innerHTML = `
      <div class="animate-fade-in" style="max-width: 720px;">
        <div class="flex items-center gap-md mb-lg">
          <button class="btn btn-ghost btn-icon" data-action="go-dashboard" aria-label="뒤로">←</button>
          <div>
            <h1 class="animate-slide-up">${isEdit ? '제품 수정' : '제품 등록'}</h1>
            <p class="mt-sm text-sm">${isEdit ? '제품 정보를 수정하세요' : '제품명을 검색하거나 직접 입력하세요'}</p>
          </div>
        </div>

        ${!isEdit ? `
        <!-- ── Product Search Section ─────────────── -->
        <div class="card card-glass animate-slide-up delay-1 mb-lg" id="search-section">
          <div class="card-body">
            <div class="flex items-center gap-sm mb-md">
              <span style="font-size:1.3rem;">🔍</span>
              <h3 style="margin:0;">제품 검색</h3>
              <span class="badge" style="font-size:0.65rem;">식약처 API + 커뮤니티</span>
            </div>
            <div class="input-group">
              <div style="position:relative;">
                <input type="text" class="input" id="product-search-input"
                       placeholder="제품명을 입력하세요 (예: 드롭비 모공 촘촘 앰플)"
                       autocomplete="off" style="padding-right:2.5rem;">
                <div id="search-spinner" style="position:absolute; right:0.75rem; top:50%; transform:translateY(-50%); display:none;">
                  <div class="skeleton" style="width:1.2rem; height:1.2rem; border-radius:50%;"></div>
                </div>
              </div>
              <span class="input-hint">2글자 이상 입력하면 자동 검색됩니다</span>
            </div>

            <!-- Search Results -->
            <div id="search-results" style="display:none;" class="mt-md">
              <div id="search-results-list" class="flex-col gap-sm"></div>
            </div>

            <!-- No Results Message -->
            <div id="search-no-results" style="display:none;" class="mt-md">
              <div class="card" style="background:var(--color-bg-card); text-align:center; padding:1.5rem;">
                <p style="font-size:1.5rem; margin-bottom:0.5rem;">🔎</p>
                <p class="text-sm" style="color:var(--color-text-secondary);">검색 결과가 없습니다</p>
                <p class="text-sm" style="color:var(--color-text-tertiary);">아래에서 직접 입력해 주세요</p>
              </div>
            </div>
          </div>
        </div>

        <div class="flex-center mb-md" style="opacity:0.4;">
          <div style="flex:1; height:1px; background:var(--color-border);"></div>
          <span class="text-sm" style="padding:0 1rem; color:var(--color-text-tertiary);">또는 직접 입력</span>
          <div style="flex:1; height:1px; background:var(--color-border);"></div>
        </div>
        ` : ''}

        <!-- ── Manual Input Form ─────────────────── -->
        <form id="product-form" class="flex-col gap-lg">
          <!-- Product Name -->
          <div class="input-group animate-slide-up ${isEdit ? 'delay-1' : 'delay-2'}">
            <label class="input-label" for="product-name">제품명 *</label>
            <input type="text" class="input" id="product-name" placeholder="예: 순수 히알루론산 토너"
                   value="${this.escapeHtml(product.name || '')}" required>
          </div>

          <!-- Brand -->
          <div class="input-group animate-slide-up ${isEdit ? 'delay-2' : 'delay-3'}">
            <label class="input-label" for="product-brand">브랜드</label>
            <input type="text" class="input" id="product-brand" placeholder="예: 코스알엑스"
                   value="${this.escapeHtml(product.brand || '')}">
          </div>

          <!-- Category -->
          <div class="input-group animate-slide-up ${isEdit ? 'delay-3' : 'delay-4'}">
            <label class="input-label" for="product-category">카테고리</label>
            <select class="select" id="product-category">
              ${Object.entries(this.CATEGORIES).map(([value, label]) =>
                `<option value="${value}" ${product.category === value ? 'selected' : ''}>${label}</option>`
              ).join('')}
            </select>
          </div>

          <!-- Ingredients -->
          <div class="input-group animate-slide-up ${isEdit ? 'delay-4' : 'delay-5'}">
            <div class="flex-between items-center">
              <label class="input-label" for="product-ingredients">전성분 (INCI) *</label>
              <span id="community-badge" style="display:none;" class="badge badge-safe" style="font-size:0.65rem;">
                ✅ 커뮤니티 검증
              </span>
            </div>
            <textarea class="textarea" id="product-ingredients" rows="6"
                      placeholder="전성분을 붙여넣기 하세요. 쉼표, 줄바꿈 등으로 구분됩니다.&#10;&#10;예: Water, Glycerin, Niacinamide, Butylene Glycol...">${this.escapeHtml(product.ingredientsRaw || (product.ingredients ? product.ingredients.join(', ') : ''))}</textarea>
            <div class="flex-between">
              <span class="input-hint" id="ingredient-count">성분 0개 감지됨</span>
              <span class="input-hint">쉼표, 줄바꿈, 세미콜론 등으로 구분</span>
            </div>
          </div>

          ${isEdit ? `<input type="hidden" id="product-id" value="${this.escapeHtml(product.id)}">` : ''}

          <!-- Submit -->
          <div class="flex gap-md animate-slide-up ${isEdit ? 'delay-5' : 'delay-6'}">
            <button type="submit" class="btn btn-primary btn-lg flex-1" data-action="submit-product">
              ${isEdit ? '💾 수정 완료' : '🔬 분석하기'}
            </button>
            ${isEdit ? `<button type="button" class="btn btn-danger btn-lg" data-action="delete-product" data-product-id="${this.escapeHtml(product.id)}">🗑️ 삭제</button>` : ''}
          </div>
        </form>
      </div>
    `;

    // ── Live ingredient count ──
    const textarea = document.getElementById('product-ingredients');
    const countEl = document.getElementById('ingredient-count');
    const updateCount = () => {
      const parsed = Analyzer.parseIngredients(textarea.value);
      countEl.textContent = `성분 ${parsed.length}개 감지됨`;
    };
    if (textarea) {
      textarea.addEventListener('input', updateCount);
      updateCount();
    }

    // ── Form submit ──
    const form = document.getElementById('product-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        this._submitProduct(isEdit);
      });
    }

    // ── Product Search (only for new products) ──
    if (!isEdit && typeof ProductSearch !== 'undefined') {
      this._setupProductSearch();
    }
  },

  /**
   * Setup product search autocomplete
   */
  _setupProductSearch() {
    const searchInput = document.getElementById('product-search-input');
    const spinner = document.getElementById('search-spinner');
    const resultsContainer = document.getElementById('search-results');
    const resultsList = document.getElementById('search-results-list');
    const noResults = document.getElementById('search-no-results');

    if (!searchInput) return;

    searchInput.addEventListener('input', () => {
      const query = searchInput.value.trim();
      
      if (query.length < 2) {
        resultsContainer.style.display = 'none';
        noResults.style.display = 'none';
        spinner.style.display = 'none';
        return;
      }

      spinner.style.display = 'block';
      
      ProductSearch.debouncedSearch(query, (results) => {
        spinner.style.display = 'none';
        const allResults = [...(results.community || []), ...(results.api || [])];

        if (allResults.length === 0) {
          resultsContainer.style.display = 'none';
          noResults.style.display = 'block';
          return;
        }

        noResults.style.display = 'none';
        resultsContainer.style.display = 'block';

        resultsList.innerHTML = allResults.map((item, idx) => {
          const isCommunity = item.source === 'community';
          const hasIngredients = isCommunity && item.ingredients;
          const verifiedBadge = item.verified
            ? `<span class="badge badge-safe" style="font-size:0.6rem;">✅ ${item.contributorCount}명 검증</span>`
            : (isCommunity ? `<span class="badge" style="font-size:0.6rem;">👤 커뮤니티</span>` : '');
          const apiTag = !isCommunity
            ? `<span class="badge badge-info" style="font-size:0.6rem;">🏛️ 식약처</span>`
            : '';

          return `
            <div class="card product-card" style="cursor:pointer; padding:0.75rem 1rem; transition: all 0.2s;"
                 data-action="select-search-result"
                 data-result-idx="${idx}"
                 data-result-name="${this.escapeHtml(item.name || '')}"
                 data-result-brand="${this.escapeHtml(item.brand || item.company || '')}"
                 data-result-category="${this.escapeHtml(item.category || 'other')}"
                 data-result-ingredients="${hasIngredients ? this.escapeHtml(item.ingredients) : ''}"
                 data-result-verified="${item.verified || false}"
                 onmouseover="this.style.background='var(--color-bg-card-hover)'"
                 onmouseout="this.style.background=''">
              <div class="flex items-center gap-sm">
                <span style="font-size:1.2rem;">🧴</span>
                <div style="flex:1; min-width:0;">
                  <div class="truncate" style="font-weight:600; font-size:0.9rem;">${this.escapeHtml(item.name || '')}</div>
                  <div class="flex items-center gap-sm mt-xs">
                    <span class="text-sm" style="color:var(--color-text-secondary);">${this.escapeHtml(item.brand || item.company || '')}</span>
                    ${apiTag}${verifiedBadge}
                    ${hasIngredients ? '<span style="color:var(--color-safe); font-size:0.7rem;">● 전성분 있음</span>' : '<span style="color:var(--color-text-tertiary); font-size:0.7rem;">○ 전성분 없음</span>'}
                  </div>
                </div>
                <span style="color:var(--color-text-tertiary); font-size:0.8rem;">선택 →</span>
              </div>
            </div>
          `;
        }).join('');
      });
    });
  },

  // ═══ VIEW: ANALYSIS RESULTS ══════════════════════════════════

  renderAnalysis(productId) {
    const main = document.getElementById('app-main');

    if (!productId) {
      main.innerHTML = this._renderEmptyView('🔬', '분석할 제품을 선택하세요', '대시보드에서 제품을 클릭하거나, 새 제품을 등록해 보세요.', 'go-add-product', '제품 등록하기');
      return;
    }

    const product = Storage.getProduct(productId);
    if (!product) {
      main.innerHTML = this._renderEmptyView('❌', '제품을 찾을 수 없습니다', '해당 제품이 삭제되었거나 존재하지 않습니다.', 'go-dashboard', '대시보드로 이동');
      return;
    }

    this.selectedProductId = productId;
    const report = product.report || Analyzer._emptyReport();
    const score = product.score || 0;
    const grade = product.grade || Analyzer.getGrade(score);
    const colorClass = this.getScoreColorClass(score);
    const recommendations = Analyzer.getRecommendations(report);

    const dangerCount = report.dangerIngredients.length;
    const cautionCount = report.cautionIngredients.length;
    const safeCount = report.safeIngredients.length;
    const unknownCount = report.unknownIngredients.length;

    // Category breakdown
    const categoryEntries = Object.entries(report.categories || {}).sort((a, b) => b[1] - a[1]);

    main.innerHTML = `
      <div class="animate-fade-in">
        <div class="flex items-center gap-md mb-lg">
          <button class="btn btn-ghost btn-icon" data-action="go-dashboard" aria-label="뒤로">←</button>
          <div class="flex-1">
            <h1 class="animate-slide-up truncate">${this.escapeHtml(product.name)}</h1>
            <div class="flex items-center gap-sm mt-sm">
              ${product.brand ? `<span class="text-sm text-muted">${this.escapeHtml(product.brand)}</span>` : ''}
              <span class="badge">${this.CATEGORIES[product.category] || '기타'}</span>
            </div>
          </div>
          <div class="flex gap-sm">
            <button class="btn btn-ghost btn-sm" data-action="edit-product" data-product-id="${productId}">✏️ 수정</button>
            <button class="btn btn-ghost btn-sm text-danger" data-action="confirm-delete" data-product-id="${productId}" data-product-name="${this.escapeHtml(product.name)}">🗑️</button>
          </div>
        </div>

        <!-- Score Card -->
        <div class="card-glass no-hover mb-lg animate-slide-up delay-1">
          <div class="flex items-center gap-xl" style="flex-wrap: wrap;">
            <div class="score-circle score-circle-lg ${colorClass}">
              <canvas id="score-gauge" width="160" height="160"></canvas>
              <span class="score-circle-value">${score}</span>
              <span class="score-circle-label">안전 점수</span>
            </div>
            <div class="flex-col gap-md flex-1">
              <div>
                <span class="badge badge-${colorClass}" style="font-size: var(--fs-body); padding: 6px 16px;">
                  등급 ${grade}
                </span>
              </div>
              <div class="flex gap-lg flex-wrap">
                <div class="flex-col items-center">
                  <span class="font-bold text-danger" style="font-size: 1.4rem;">${dangerCount}</span>
                  <span class="text-xs text-muted">위험</span>
                </div>
                <div class="flex-col items-center">
                  <span class="font-bold text-caution" style="font-size: 1.4rem;">${cautionCount}</span>
                  <span class="text-xs text-muted">주의</span>
                </div>
                <div class="flex-col items-center">
                  <span class="font-bold text-safe" style="font-size: 1.4rem;">${safeCount}</span>
                  <span class="text-xs text-muted">안전</span>
                </div>
                <div class="flex-col items-center">
                  <span class="font-bold text-muted" style="font-size: 1.4rem;">${unknownCount}</span>
                  <span class="text-xs text-muted">미확인</span>
                </div>
              </div>
              <div>
                <div class="progress-bar-label">
                  <span>성분 매칭률</span>
                  <span>${report.matchRate}%</span>
                </div>
                <div class="progress-bar">
                  <div class="progress-bar-fill ${report.matchRate >= 80 ? 'safe' : report.matchRate >= 50 ? 'caution' : 'danger'}" style="width: ${report.matchRate}%"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="dashboard-grid">
          <!-- Ingredient List -->
          <div class="card-glass no-hover animate-slide-up delay-2" style="grid-column: 1 / -1;">
            <div class="card-header">
              <h3>📋 전성분 분석 (${report.total}개)</h3>
              <div class="tag-group">
                <button class="tag active" data-action="filter-ingredients" data-filter="all">전체</button>
                <button class="tag" data-action="filter-ingredients" data-filter="danger">🚨 위험 (${dangerCount})</button>
                <button class="tag" data-action="filter-ingredients" data-filter="caution">⚠️ 주의 (${cautionCount})</button>
                <button class="tag" data-action="filter-ingredients" data-filter="safe">✅ 안전 (${safeCount})</button>
                <button class="tag" data-action="filter-ingredients" data-filter="unknown">❓ 미확인 (${unknownCount})</button>
              </div>
            </div>
            <div class="card-body" id="ingredient-list">
              ${report.ingredients.map((entry, i) => this.renderIngredientRow(entry, i)).join('')}
            </div>
          </div>

          <!-- Category Breakdown -->
          ${categoryEntries.length > 0 ? `
          <div class="card-glass no-hover animate-slide-up delay-3">
            <div class="card-header">
              <h3>📊 성분 카테고리</h3>
            </div>
            <div class="card-body">
              <canvas id="category-chart" width="300" height="220"></canvas>
              <div class="flex-col gap-sm mt-md">
                ${categoryEntries.map(([cat, count]) => `
                  <div class="flex-between">
                    <span class="text-sm">${this.escapeHtml(cat)}</span>
                    <span class="badge">${count}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
          ` : ''}

          <!-- Deductions (Scoring detail) -->
          ${product.deductions && product.deductions.length > 0 ? `
          <div class="card-glass no-hover animate-slide-up delay-4">
            <div class="card-header">
              <h3>📉 점수 감점 내역</h3>
            </div>
            <div class="card-body">
              ${product.deductions.map(d => `
                <div class="flex-between py-sm" style="border-bottom: 1px solid var(--color-border);">
                  <div>
                    <div class="text-sm font-semibold">${this.escapeHtml(d.ingredient)}</div>
                    <div class="text-xs text-muted">${this.escapeHtml(d.reason)}</div>
                  </div>
                  <span class="${d.points > 0 ? 'text-safe' : 'text-danger'} font-bold font-en">${d.points > 0 ? '+' : ''}${d.points}</span>
                </div>
              `).join('')}
            </div>
          </div>
          ` : ''}

          <!-- Recommendations -->
          ${recommendations.length > 0 ? `
          <div class="card-glass no-hover animate-slide-up delay-5" style="grid-column: 1 / -1;">
            <div class="card-header">
              <h3>💡 추천 및 조언</h3>
            </div>
            <div class="card-body">
              <div class="flex-col gap-sm">
                ${recommendations.map(r => `
                  <p class="text-sm" style="line-height: 1.7; white-space: pre-wrap;">${this.escapeHtml(r)}</p>
                `).join('')}
              </div>
            </div>
          </div>
          ` : ''}
        </div>

        <!-- Analysis Metadata -->
        <div class="flex-between mt-lg text-xs text-muted">
          <span>등록일: ${this.formatDate(product.createdAt)}</span>
          ${product.updatedAt !== product.createdAt ? `<span>수정일: ${this.formatDate(product.updatedAt)}</span>` : ''}
        </div>
      </div>
    `;

    // Draw charts
    this._scheduleCharts(() => {
      const gaugeCanvas = main.querySelector('#score-gauge');
      if (gaugeCanvas && typeof Charts !== 'undefined' && Charts.drawScoreGauge) {
        Charts.drawScoreGauge(gaugeCanvas, score);
      }
      const catCanvas = main.querySelector('#category-chart');
      if (catCanvas && typeof Charts !== 'undefined' && Charts.drawCategoryBreakdown) {
        Charts.drawCategoryBreakdown(catCanvas, report.categories);
      }
    });
  },

  // ═══ VIEW: COMPARE ═══════════════════════════════════════════

  renderCompare() {
    const main = document.getElementById('app-main');
    const products = Storage.getProducts();

    const p1 = this.compareProduct1Id ? Storage.getProduct(this.compareProduct1Id) : null;
    const p2 = this.compareProduct2Id ? Storage.getProduct(this.compareProduct2Id) : null;

    let comparisonResult = null;
    if (p1 && p2) {
      comparisonResult = Analyzer.compareProducts(p1, p2);
    }

    main.innerHTML = `
      <div class="animate-fade-in">
        <div class="mb-lg">
          <h1 class="animate-slide-up">제품 비교</h1>
          <p class="mt-sm text-sm">두 제품의 성분을 비교 분석해 보세요</p>
        </div>

        ${products.length < 2 ? `
          <div class="empty-state">
            <div class="empty-state-icon">⚖️</div>
            <p class="empty-state-title">비교하려면 최소 2개의 제품이 필요합니다</p>
            <p class="empty-state-description">제품을 등록한 후 비교 기능을 이용해 보세요.</p>
            <button class="btn btn-primary" data-action="go-add-product">제품 등록하기</button>
          </div>
        ` : `
          <!-- Product Selectors -->
          <div class="comparison-grid mb-xl animate-slide-up delay-1">
            <div class="input-group">
              <label class="input-label">제품 1</label>
              <select class="select" id="compare-product-1" data-action="compare-select" data-slot="1">
                <option value="">-- 제품을 선택하세요 --</option>
                ${products.map(p => `<option value="${p.id}" ${this.compareProduct1Id === p.id ? 'selected' : ''}>${this.escapeHtml(p.name)} (${p.score || 0}점)</option>`).join('')}
              </select>
            </div>
            <div class="input-group">
              <label class="input-label">제품 2</label>
              <select class="select" id="compare-product-2" data-action="compare-select" data-slot="2">
                <option value="">-- 제품을 선택하세요 --</option>
                ${products.map(p => `<option value="${p.id}" ${this.compareProduct2Id === p.id ? 'selected' : ''}>${this.escapeHtml(p.name)} (${p.score || 0}점)</option>`).join('')}
              </select>
            </div>
          </div>

          ${comparisonResult ? this._renderComparisonResult(p1, p2, comparisonResult) : `
            <div class="empty-state animate-fade-in">
              <div class="empty-state-icon">🔄</div>
              <p class="empty-state-title">두 제품을 선택하세요</p>
              <p class="empty-state-description">위에서 비교할 두 제품을 선택하면 상세 비교 결과가 여기에 표시됩니다.</p>
            </div>
          `}
        `}
      </div>
    `;

    // Draw radar chart if comparison exists
    if (comparisonResult) {
      this._scheduleCharts(() => {
        const radarCanvas = main.querySelector('#compare-radar-chart');
        if (radarCanvas && typeof Charts !== 'undefined' && Charts.drawComparisonRadar) {
          Charts.drawComparisonRadar(radarCanvas, p1, p2);
        }
      });
    }
  },

  _renderComparisonResult(p1, p2, result) {
    const winnerText = result.winner === 'product1'
      ? `🏆 ${this.escapeHtml(p1.name)}이(가) 더 안전합니다`
      : result.winner === 'product2'
        ? `🏆 ${this.escapeHtml(p2.name)}이(가) 더 안전합니다`
        : '🤝 두 제품의 안전 점수가 동일합니다';

    return `
      <!-- Winner Banner -->
      <div class="card-glass no-hover mb-lg animate-slide-up delay-2 text-center p-lg">
        <h3>${winnerText}</h3>
      </div>

      <!-- Side-by-side Scores -->
      <div class="comparison-grid mb-lg animate-slide-up delay-3">
        <div class="comparison-column">
          <div class="comparison-column-header">
            <div class="comparison-column-title truncate">${this.escapeHtml(p1.name)}</div>
            ${result.winner === 'product1' ? '<span class="badge badge-safe">🏆</span>' : ''}
          </div>
          <div class="flex-center mb-md">
            <div class="score-circle ${this.getScoreColorClass(p1.score || 0)}">
              <canvas class="compare-score-canvas" data-score="${p1.score || 0}" width="120" height="120"></canvas>
              <span class="score-circle-value">${p1.score || 0}</span>
            </div>
          </div>
          <div class="flex-col gap-sm">
            <div class="flex-between text-sm"><span>등급</span><span class="font-bold">${p1.grade || '-'}</span></div>
            <div class="flex-between text-sm"><span>위험 성분</span><span class="text-danger font-bold">${p1.report ? p1.report.dangerIngredients.length : 0}개</span></div>
            <div class="flex-between text-sm"><span>총 성분</span><span>${p1.report ? p1.report.total : 0}개</span></div>
            <div class="flex-between text-sm"><span>매칭률</span><span>${p1.report ? p1.report.matchRate : 0}%</span></div>
          </div>
        </div>
        <div class="comparison-column">
          <div class="comparison-column-header">
            <div class="comparison-column-title truncate">${this.escapeHtml(p2.name)}</div>
            ${result.winner === 'product2' ? '<span class="badge badge-safe">🏆</span>' : ''}
          </div>
          <div class="flex-center mb-md">
            <div class="score-circle ${this.getScoreColorClass(p2.score || 0)}">
              <canvas class="compare-score-canvas" data-score="${p2.score || 0}" width="120" height="120"></canvas>
              <span class="score-circle-value">${p2.score || 0}</span>
            </div>
          </div>
          <div class="flex-col gap-sm">
            <div class="flex-between text-sm"><span>등급</span><span class="font-bold">${p2.grade || '-'}</span></div>
            <div class="flex-between text-sm"><span>위험 성분</span><span class="text-danger font-bold">${p2.report ? p2.report.dangerIngredients.length : 0}개</span></div>
            <div class="flex-between text-sm"><span>총 성분</span><span>${p2.report ? p2.report.total : 0}개</span></div>
            <div class="flex-between text-sm"><span>매칭률</span><span>${p2.report ? p2.report.matchRate : 0}%</span></div>
          </div>
        </div>
      </div>

      <!-- Radar Chart -->
      <div class="card-glass no-hover mb-lg animate-slide-up delay-4">
        <div class="card-header"><h3>📊 비교 차트</h3></div>
        <div class="card-body flex-center">
          <canvas id="compare-radar-chart" width="400" height="300"></canvas>
        </div>
      </div>

      <!-- Common & Unique Ingredients -->
      <div class="dashboard-grid animate-slide-up delay-5">
        <div class="card-glass no-hover">
          <div class="card-header"><h3>🔗 공통 성분 (${result.commonCount}개)</h3></div>
          <div class="card-body">
            ${result.commonIngredients.length > 0 ? `
              <div class="tag-group">${result.commonIngredients.map(n => `<span class="badge badge-primary font-en">${this.escapeHtml(n)}</span>`).join('')}</div>
            ` : '<p class="text-sm text-muted">공통 성분이 없습니다.</p>'}
          </div>
        </div>
        <div class="card-glass no-hover">
          <div class="card-header"><h3>🔀 고유 성분</h3></div>
          <div class="card-body">
            <div class="mb-md">
              <h4 class="text-sm font-semibold mb-sm">${this.escapeHtml(p1.name)} 고유 (${result.uniqueToProduct1.length}개)</h4>
              ${result.uniqueToProduct1.length > 0 ? `
                <div class="tag-group">${result.uniqueToProduct1.map(n => `<span class="badge font-en">${this.escapeHtml(n)}</span>`).join('')}</div>
              ` : '<p class="text-xs text-muted">없음</p>'}
            </div>
            <div class="divider"></div>
            <div>
              <h4 class="text-sm font-semibold mb-sm">${this.escapeHtml(p2.name)} 고유 (${result.uniqueToProduct2.length}개)</h4>
              ${result.uniqueToProduct2.length > 0 ? `
                <div class="tag-group">${result.uniqueToProduct2.map(n => `<span class="badge font-en">${this.escapeHtml(n)}</span>`).join('')}</div>
              ` : '<p class="text-xs text-muted">없음</p>'}
            </div>
          </div>
        </div>
      </div>

      <!-- Differences Summary -->
      ${result.differences.length > 0 ? `
        <div class="card-glass no-hover mt-lg animate-slide-up delay-6">
          <div class="card-header"><h3>📝 비교 요약</h3></div>
          <div class="card-body flex-col gap-sm">
            ${result.differences.map(d => `<p class="text-sm">• ${this.escapeHtml(d)}</p>`).join('')}
          </div>
        </div>
      ` : ''}
    `;
  },

  // ═══ VIEW: ROUTINE ═══════════════════════════════════════════

  renderRoutine() {
    const main = document.getElementById('app-main');
    const routines = Storage.getRoutines();
    const products = Storage.getProducts();

    // Ensure morning/evening routines exist
    let morningRoutine = routines.find(r => r.type === 'morning');
    let eveningRoutine = routines.find(r => r.type === 'evening');

    if (!morningRoutine) {
      morningRoutine = Storage.saveRoutine({ type: 'morning', name: '모닝 루틴', productIds: [] });
    }
    if (!eveningRoutine) {
      eveningRoutine = Storage.saveRoutine({ type: 'evening', name: '이브닝 루틴', productIds: [] });
    }

    // Get products in each routine
    const morningProducts = (morningRoutine.productIds || [])
      .map(id => Storage.getProduct(id))
      .filter(Boolean);
    const eveningProducts = (eveningRoutine.productIds || [])
      .map(id => Storage.getProduct(id))
      .filter(Boolean);

    // Routine analysis
    const allRoutineProducts = [...morningProducts, ...eveningProducts];
    const routineAnalysis = allRoutineProducts.length > 0 ? Analyzer.analyzeRoutine(allRoutineProducts) : null;

    // Products not in any routine
    const usedIds = new Set([...morningRoutine.productIds, ...eveningRoutine.productIds]);
    const availableProducts = products.filter(p => !usedIds.has(p.id));

    main.innerHTML = `
      <div class="animate-fade-in">
        <div class="flex-between mb-lg">
          <div>
            <h1 class="animate-slide-up">내 루틴</h1>
            <p class="mt-sm text-sm">아침/저녁 스킨케어 루틴을 관리하세요</p>
          </div>
          <div class="flex gap-sm">
            <button class="btn btn-ghost btn-sm" data-action="export-data" title="데이터 내보내기">📤 내보내기</button>
            <button class="btn btn-ghost btn-sm" data-action="import-data" title="데이터 가져오기">📥 가져오기</button>
            <input type="file" id="import-file-input" accept=".json" class="hidden">
          </div>
        </div>

        ${routineAnalysis ? `
        <!-- Routine Overall Analysis -->
        <div class="card-glass no-hover mb-lg animate-slide-up delay-1">
          <div class="card-header">
            <h3>📊 루틴 종합 분석</h3>
            <span class="badge badge-${routineAnalysis.overallRisk === 'low' ? 'safe' : routineAnalysis.overallRisk === 'medium' ? 'caution' : 'danger'}">
              위험도: ${routineAnalysis.overallRisk === 'low' ? '낮음' : routineAnalysis.overallRisk === 'medium' ? '보통' : '높음'}
            </span>
          </div>
          <div class="card-body">
            <div class="flex gap-xl flex-wrap mb-md">
              <div class="flex-col items-center">
                <span class="font-bold" style="font-size: 1.5rem;">${routineAnalysis.productCount}</span>
                <span class="text-xs text-muted">사용 제품</span>
              </div>
              <div class="flex-col items-center">
                <span class="font-bold" style="font-size: 1.5rem;">${routineAnalysis.uniqueIngredients}</span>
                <span class="text-xs text-muted">고유 성분</span>
              </div>
              <div class="flex-col items-center">
                <span class="font-bold ${this.getScoreColorClass(routineAnalysis.averageScore)}" style="font-size: 1.5rem;">${routineAnalysis.averageScore}점</span>
                <span class="text-xs text-muted">평균 점수</span>
              </div>
              <div class="flex-col items-center">
                <span class="font-bold" style="font-size: 1.5rem;">${routineAnalysis.averageGrade || '-'}</span>
                <span class="text-xs text-muted">평균 등급</span>
              </div>
            </div>
            ${routineAnalysis.recommendations.length > 0 ? `
              <div class="disclaimer warning mt-md">
                <div class="disclaimer-title">💡 루틴 조언</div>
                ${routineAnalysis.recommendations.map(r => `<p class="text-sm" style="white-space: pre-wrap;">${this.escapeHtml(r)}</p>`).join('')}
              </div>
            ` : `
              <div class="disclaimer mt-md">
                <div class="disclaimer-title">✅ 루틴 상태 양호</div>
                <p class="text-sm">현재 루틴에서 특별한 문제가 발견되지 않았습니다.</p>
              </div>
            `}
          </div>
        </div>
        ` : ''}

        <!-- Morning / Evening Routines -->
        <div class="dashboard-grid">
          <!-- Morning -->
          <div class="card-glass no-hover animate-slide-up delay-2">
            <div class="card-header">
              <h3>🌅 모닝 루틴</h3>
              <span class="badge">${morningProducts.length}개 제품</span>
            </div>
            <div class="card-body">
              ${morningProducts.length > 0 ? `
                <div class="routine-timeline">
                  ${morningProducts.map((p, i) => `
                    <div class="routine-timeline-item" style="animation-delay: ${i * 0.1}s;">
                      <div class="routine-timeline-dot morning"></div>
                      <div class="routine-timeline-content">
                        <div class="routine-timeline-step">STEP ${i + 1}</div>
                        <div class="flex-between">
                          <div>
                            <div class="routine-timeline-product">${this.escapeHtml(p.name)}</div>
                            <div class="text-xs text-muted">${this.CATEGORIES[p.category] || '기타'} · ${p.score || 0}점</div>
                          </div>
                          <div class="flex gap-xs">
                            <button class="btn btn-ghost btn-sm btn-icon" data-action="view-product" data-product-id="${p.id}" title="분석 보기">🔍</button>
                            <button class="btn btn-ghost btn-sm btn-icon" data-action="remove-from-routine" data-routine-type="morning" data-product-id="${p.id}" title="루틴에서 제거">✕</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  `).join('')}
                </div>
              ` : `
                <div class="empty-state" style="padding: var(--space-xl);">
                  <div class="empty-state-icon" style="font-size: 2rem;">🌅</div>
                  <p class="empty-state-description">아침 루틴에 제품을 추가해 보세요</p>
                </div>
              `}
              ${this._renderRoutineAddSelect(availableProducts, 'morning')}
            </div>
          </div>

          <!-- Evening -->
          <div class="card-glass no-hover animate-slide-up delay-3">
            <div class="card-header">
              <h3>🌙 이브닝 루틴</h3>
              <span class="badge">${eveningProducts.length}개 제품</span>
            </div>
            <div class="card-body">
              ${eveningProducts.length > 0 ? `
                <div class="routine-timeline">
                  ${eveningProducts.map((p, i) => `
                    <div class="routine-timeline-item" style="animation-delay: ${i * 0.1}s;">
                      <div class="routine-timeline-dot evening"></div>
                      <div class="routine-timeline-content">
                        <div class="routine-timeline-step">STEP ${i + 1}</div>
                        <div class="flex-between">
                          <div>
                            <div class="routine-timeline-product">${this.escapeHtml(p.name)}</div>
                            <div class="text-xs text-muted">${this.CATEGORIES[p.category] || '기타'} · ${p.score || 0}점</div>
                          </div>
                          <div class="flex gap-xs">
                            <button class="btn btn-ghost btn-sm btn-icon" data-action="view-product" data-product-id="${p.id}" title="분석 보기">🔍</button>
                            <button class="btn btn-ghost btn-sm btn-icon" data-action="remove-from-routine" data-routine-type="evening" data-product-id="${p.id}" title="루틴에서 제거">✕</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  `).join('')}
                </div>
              ` : `
                <div class="empty-state" style="padding: var(--space-xl);">
                  <div class="empty-state-icon" style="font-size: 2rem;">🌙</div>
                  <p class="empty-state-description">저녁 루틴에 제품을 추가해 보세요</p>
                </div>
              `}
              ${this._renderRoutineAddSelect(availableProducts, 'evening')}
            </div>
          </div>
        </div>

        ${products.length === 0 ? `
          <div class="empty-state mt-xl">
            <div class="empty-state-icon">🧴</div>
            <p class="empty-state-title">등록된 제품이 없습니다</p>
            <p class="empty-state-description">먼저 제품을 등록한 후 루틴에 추가해 보세요.</p>
            <button class="btn btn-primary" data-action="go-add-product">제품 등록하기</button>
          </div>
        ` : ''}
      </div>
    `;
  },

  _renderRoutineAddSelect(availableProducts, routineType) {
    if (availableProducts.length === 0) {
      return `<p class="text-xs text-muted mt-md text-center">추가 가능한 제품이 없습니다</p>`;
    }
    return `
      <div class="flex gap-sm mt-md">
        <select class="select flex-1" id="routine-add-${routineType}">
          <option value="">+ 제품 추가...</option>
          ${availableProducts.map(p => `<option value="${p.id}">${this.escapeHtml(p.name)}</option>`).join('')}
        </select>
        <button class="btn btn-secondary btn-sm" data-action="add-to-routine" data-routine-type="${routineType}">추가</button>
      </div>
    `;
  },

  // ═══ COMPONENT RENDERERS ═════════════════════════════════════

  /**
   * Render a product card for listings
   */
  renderProductCard(product) {
    const colorClass = this.getScoreColorClass(product.score || 0);
    const dangerCount = product.report ? product.report.dangerIngredients.length : 0;
    return `
      <div class="product-card animate-slide-up" data-action="view-product" data-product-id="${product.id}">
        <div class="product-card-header">
          <div>
            <div class="product-card-name">${this.escapeHtml(product.name)}</div>
            ${product.brand ? `<div class="product-card-brand">${this.escapeHtml(product.brand)}</div>` : ''}
          </div>
          <div class="product-card-score ${colorClass}">${product.score || 0}</div>
        </div>
        <div class="product-card-meta">
          <span class="badge">${this.CATEGORIES[product.category] || '기타'}</span>
          <span class="badge badge-${colorClass}">${product.grade || '-'}</span>
          ${dangerCount > 0 ? `<span class="badge badge-danger">⚠️ ${dangerCount}</span>` : ''}
          <span class="product-card-date">${this.formatDate(product.createdAt)}</span>
        </div>
      </div>
    `;
  },

  /**
   * Render ingredient analysis row
   */
  renderIngredientRow(entry, index = 0) {
    const { name, data, status } = entry;
    let rowClass = 'unknown';
    let badgeHtml = '<span class="badge">❓ 미확인</span>';
    let detailHtml = '';

    if (status === 'matched' && data) {
      if (data.comedogenic >= 3 || data.irritant >= 3) {
        rowClass = 'danger';
        badgeHtml = '<span class="badge badge-danger">위험</span>';
      } else if (data.comedogenic === 2 || data.irritant === 2) {
        rowClass = 'caution';
        badgeHtml = '<span class="badge badge-caution">주의</span>';
      } else {
        rowClass = 'safe';
        badgeHtml = '<span class="badge badge-safe">안전</span>';
      }

      detailHtml = `
        <div class="flex gap-md mt-sm text-xs text-muted">
          <span>코메도제닉: ${data.comedogenic}/5</span>
          <span>자극: ${data.irritant}/5</span>
          ${data.category ? `<span>${this.escapeHtml(data.category)}</span>` : ''}
        </div>
      `;
    }

    return `
      <div class="ingredient-row ${rowClass}" data-ingredient-status="${rowClass}" data-action="show-ingredient-detail" data-ingredient-name="${this.escapeHtml(name)}" style="animation-delay: ${index * 0.03}s; cursor: pointer;">
        <div class="ingredient-row-indicator"></div>
        <div class="ingredient-row-content">
          <div class="ingredient-row-name">${this.escapeHtml(name)}</div>
          ${data && data.nameKr ? `<div class="ingredient-row-name-kr">${this.escapeHtml(data.nameKr)}</div>` : ''}
          ${data && data.purpose ? `<div class="ingredient-row-purpose">${this.escapeHtml(data.purpose)}</div>` : ''}
          ${detailHtml}
        </div>
        <div class="ingredient-row-actions">
          ${badgeHtml}
        </div>
      </div>
    `;
  },

  /**
   * Render stat card
   */
  renderStatCard(icon, value, label, change, delayClass = '', colorClass = '') {
    return `
      <div class="stat-card animate-slide-up ${delayClass}">
        <div class="stat-card-icon ${colorClass}">${icon}</div>
        <div class="stat-card-content">
          <div class="stat-card-value">${value}</div>
          <div class="stat-card-label">${label}</div>
          ${change ? `<div class="stat-card-change ${change > 0 ? 'up' : 'down'}">${change > 0 ? '↑' : '↓'} ${Math.abs(change)}</div>` : ''}
        </div>
      </div>
    `;
  },

  /**
   * Render ranking item
   */
  renderRankingItem(product, position) {
    const colorClass = this.getScoreColorClass(product.score || 0);
    return `
      <div class="ranking-item" data-action="view-product" data-product-id="${product.id}" style="cursor: pointer;">
        <div class="ranking-position">${position}</div>
        <div class="ranking-info">
          <div class="ranking-name">${this.escapeHtml(product.name)}</div>
          <div class="ranking-detail">${product.brand ? this.escapeHtml(product.brand) + ' · ' : ''}${this.CATEGORIES[product.category] || '기타'}</div>
        </div>
        <div class="ranking-value text-${colorClass}">${product.score || 0}점</div>
      </div>
    `;
  },

  // ═══ MODALS ══════════════════════════════════════════════════

  /**
   * Show ingredient detail modal
   */
  showIngredientModal(ingredientName) {
    // Find ingredient data from current product or via findIngredient
    let data = null;
    if (typeof findIngredient === 'function') {
      data = findIngredient(ingredientName);
    }

    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;

    let statusClass = '';
    let statusLabel = '미확인';
    if (data) {
      if (data.comedogenic >= 3 || data.irritant >= 3) {
        statusClass = 'danger';
        statusLabel = '위험';
      } else if (data.comedogenic === 2 || data.irritant === 2) {
        statusClass = 'caution';
        statusLabel = '주의';
      } else {
        statusClass = 'safe';
        statusLabel = '안전';
      }
    }

    modalRoot.innerHTML = `
      <div class="modal-overlay active">
        <div class="modal">
          <div class="modal-header">
            <h3 class="modal-title">성분 상세 정보</h3>
            <button class="modal-close" data-modal-close aria-label="닫기">✕</button>
          </div>
          <div class="modal-content">
            <div class="mb-md">
              <h2 class="font-en mb-sm">${this.escapeHtml(ingredientName)}</h2>
              ${data && data.nameKr ? `<p class="text-sm text-muted mb-md">${this.escapeHtml(data.nameKr)}</p>` : ''}
              <span class="badge badge-${statusClass}">${statusLabel}</span>
            </div>
            ${data ? `
              <div class="flex-col gap-md">
                <div>
                  <div class="progress-bar-label">
                    <span>코메도제닉 등급</span>
                    <span>${data.comedogenic}/5</span>
                  </div>
                  <div class="progress-bar">
                    <div class="progress-bar-fill ${data.comedogenic >= 3 ? 'danger' : data.comedogenic === 2 ? 'caution' : 'safe'}" style="width: ${(data.comedogenic / 5) * 100}%"></div>
                  </div>
                </div>
                <div>
                  <div class="progress-bar-label">
                    <span>자극 등급</span>
                    <span>${data.irritant}/5</span>
                  </div>
                  <div class="progress-bar">
                    <div class="progress-bar-fill ${data.irritant >= 3 ? 'danger' : data.irritant === 2 ? 'caution' : 'safe'}" style="width: ${(data.irritant / 5) * 100}%"></div>
                  </div>
                </div>
                ${data.category ? `
                  <div class="flex-between text-sm">
                    <span class="text-muted">카테고리</span>
                    <span>${this.escapeHtml(data.category)}</span>
                  </div>
                ` : ''}
                ${data.purpose ? `
                  <div>
                    <span class="text-sm text-muted">용도:</span>
                    <p class="text-sm mt-sm">${this.escapeHtml(data.purpose)}</p>
                  </div>
                ` : ''}
                ${data.description ? `
                  <div>
                    <span class="text-sm text-muted">설명:</span>
                    <p class="text-sm mt-sm">${this.escapeHtml(data.description)}</p>
                  </div>
                ` : ''}
              </div>
            ` : `
              <div class="disclaimer mt-md">
                <p class="text-sm">이 성분은 데이터베이스에 등록되지 않은 성분입니다. 안전성을 판단할 수 없으므로 추가 조사를 권장합니다.</p>
              </div>
            `}
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" data-modal-close>닫기</button>
          </div>
        </div>
      </div>
    `;
  },

  /**
   * Show confirm delete modal
   */
  showDeleteConfirm(productId, productName) {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;

    modalRoot.innerHTML = `
      <div class="modal-overlay active">
        <div class="modal modal-sm">
          <div class="modal-header">
            <h3 class="modal-title">제품 삭제</h3>
            <button class="modal-close" data-modal-close aria-label="닫기">✕</button>
          </div>
          <div class="modal-content">
            <p class="text-sm">
              <strong>${this.escapeHtml(productName)}</strong> 제품을 정말 삭제하시겠습니까?
            </p>
            <p class="text-xs text-muted mt-sm">이 작업은 되돌릴 수 없으며, 루틴에서도 제거됩니다.</p>
          </div>
          <div class="modal-footer">
            <button class="btn btn-ghost" data-modal-close>취소</button>
            <button class="btn btn-danger" data-modal-action="delete-product" data-product-id="${this.escapeHtml(productId)}">🗑️ 삭제</button>
          </div>
        </div>
      </div>
    `;
  },

  /**
   * Close all modals
   */
  closeModal() {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;

    const overlay = modalRoot.querySelector('.modal-overlay');
    if (overlay) {
      overlay.classList.remove('active');
      setTimeout(() => { modalRoot.innerHTML = ''; }, 250);
    } else {
      modalRoot.innerHTML = '';
    }
  },

  // ═══ TOAST NOTIFICATIONS ════════════════════════════════════

  showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const icons = { success: '✅', error: '❌', info: 'ℹ️' };
    const icon = icons[type] || icons.info;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <span class="toast-icon">${icon}</span>
      <span class="toast-message">${this.escapeHtml(message)}</span>
      <button class="toast-close" aria-label="닫기">✕</button>
    `;

    // Close button
    toast.querySelector('.toast-close').addEventListener('click', () => {
      toast.classList.add('exiting');
      setTimeout(() => toast.remove(), 300);
    });

    container.appendChild(toast);

    // Auto dismiss after 3.5 seconds
    setTimeout(() => {
      if (toast.parentNode) {
        toast.classList.add('exiting');
        setTimeout(() => toast.remove(), 300);
      }
    }, 3500);
  },

  // ═══ EVENT HANDLERS (INTERNAL) ══════════════════════════════

  _handleMainClick(e) {
    const actionEl = e.target.closest('[data-action]');
    if (!actionEl) return;

    const action = actionEl.dataset.action;
    const productId = actionEl.dataset.productId;

    switch (action) {
      case 'go-dashboard':
        this.navigate('dashboard');
        break;

      case 'go-add-product':
        this.navigate('add-product');
        break;

      case 'view-product':
        if (productId) {
          this.navigate('analysis', { productId });
        }
        break;

      case 'edit-product':
        if (productId) {
          const product = Storage.getProduct(productId);
          if (product) {
            this.navigate('add-product', product);
          }
        }
        break;

      case 'confirm-delete':
        if (productId) {
          this.showDeleteConfirm(productId, actionEl.dataset.productName || '');
        }
        break;

      case 'delete-product':
        if (productId) {
          this.showDeleteConfirm(productId, actionEl.dataset.productName || '');
        }
        break;

      case 'show-ingredient-detail':
      case 'show-ingredient-info':
        if (actionEl.dataset.ingredientName) {
          this.showIngredientModal(actionEl.dataset.ingredientName);
        }
        break;

      case 'filter-ingredients':
        this._filterIngredients(actionEl.dataset.filter, actionEl);
        break;

      case 'add-to-routine':
        this._addToRoutine(actionEl.dataset.routineType);
        break;

      case 'remove-from-routine':
        this._removeFromRoutine(actionEl.dataset.routineType, productId);
        break;

      case 'export-data':
        this._exportData();
        break;

      case 'import-data':
        document.getElementById('import-file-input')?.click();
        break;

      case 'select-search-result':
        this._selectSearchResult(actionEl);
        break;
    }
  },

  _handleMainInput(e) {
    // Real-time handling already covered by specific listeners in renderAddProduct
  },

  _handleMainChange(e) {
    const el = e.target;

    // Compare selectors
    if (el.id === 'compare-product-1') {
      this.compareProduct1Id = el.value || null;
      this.renderCompare();
    } else if (el.id === 'compare-product-2') {
      this.compareProduct2Id = el.value || null;
      this.renderCompare();
    }
  },

  _handleModalAction(action, dataset) {
    switch (action) {
      case 'delete-product':
        if (dataset.productId) {
          Storage.deleteProduct(dataset.productId);
          this.closeModal();
          this.showToast('제품이 삭제되었습니다.', 'info');
          if (this.selectedProductId === dataset.productId) {
            this.selectedProductId = null;
          }
          this.navigate('dashboard');
        }
        break;
    }
  },

  // ═══ PRODUCT SUBMISSION ═════════════════════════════════════

  _submitProduct(isEdit) {
    const nameEl = document.getElementById('product-name');
    const brandEl = document.getElementById('product-brand');
    const categoryEl = document.getElementById('product-category');
    const ingredientsEl = document.getElementById('product-ingredients');
    const idEl = document.getElementById('product-id');

    const name = (nameEl?.value || '').trim();
    const brand = (brandEl?.value || '').trim();
    const category = categoryEl?.value || 'other';
    const ingredientsRaw = (ingredientsEl?.value || '').trim();

    // Validation
    if (!name) {
      nameEl?.classList.add('input-error');
      this.showToast('제품명을 입력해 주세요.', 'error');
      nameEl?.focus();
      return;
    }
    if (!ingredientsRaw) {
      ingredientsEl?.classList.add('input-error');
      this.showToast('전성분을 입력해 주세요.', 'error');
      ingredientsEl?.focus();
      return;
    }

    // Parse & analyze
    const ingredients = Analyzer.parseIngredients(ingredientsRaw);
    if (ingredients.length === 0) {
      this.showToast('성분을 인식할 수 없습니다. 입력을 확인해 주세요.', 'error');
      return;
    }

    const report = Analyzer.analyzeIngredients(ingredients);
    const scoreResult = Analyzer.calculateSafetyScore(report);

    const product = {
      name,
      brand,
      category,
      ingredients,
      ingredientsRaw,
      report,
      score: scoreResult.score,
      grade: scoreResult.grade,
      deductions: scoreResult.deductions
    };

    if (isEdit && idEl) {
      product.id = idEl.value;
    }

    const saved = Storage.saveProduct(product);

    // Save to community DB (async, fire and forget)
    if (!isEdit && typeof ProductSearch !== 'undefined' && ProductSearch.saveToCommunity) {
      ProductSearch.saveToCommunity({
        name,
        brand,
        category,
        ingredientsRaw
      }).catch(() => {}); // Silently fail
    }

    this.showToast(isEdit ? '제품이 수정되었습니다!' : '제품이 등록되었습니다!', 'success');
    this.navigate('analysis', { productId: saved.id });
  },

  /**
   * Handle search result selection — populate form fields
   */
  _selectSearchResult(el) {
    const name = el.dataset.resultName || '';
    const brand = el.dataset.resultBrand || '';
    const category = el.dataset.resultCategory || 'other';
    const ingredients = el.dataset.resultIngredients || '';
    const verified = el.dataset.resultVerified === 'true';

    // Populate form fields
    const nameEl = document.getElementById('product-name');
    const brandEl = document.getElementById('product-brand');
    const categoryEl = document.getElementById('product-category');
    const ingredientsEl = document.getElementById('product-ingredients');
    const communityBadge = document.getElementById('community-badge');

    if (nameEl) nameEl.value = name;
    if (brandEl) brandEl.value = brand;
    if (categoryEl) {
      // Try to match category
      const options = Array.from(categoryEl.options);
      const match = options.find(o => o.value === category);
      if (match) categoryEl.value = category;
    }
    if (ingredients && ingredientsEl) {
      ingredientsEl.value = ingredients;
      // Update ingredient count
      const countEl = document.getElementById('ingredient-count');
      if (countEl) {
        const parsed = Analyzer.parseIngredients(ingredients);
        countEl.textContent = `성분 ${parsed.length}개 감지됨`;
      }
      // Show community badge if verified
      if (communityBadge && verified) {
        communityBadge.style.display = 'inline-flex';
      }
    }

    // Scroll to form smoothly
    const form = document.getElementById('product-form');
    if (form) {
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // Flash effect on populated fields
    [nameEl, brandEl, ingredientsEl].filter(Boolean).forEach(el => {
      el.style.transition = 'box-shadow 0.3s';
      el.style.boxShadow = '0 0 0 2px var(--color-primary)';
      setTimeout(() => { el.style.boxShadow = ''; }, 1500);
    });

    this.showToast(ingredients ? '✅ 제품 정보와 전성분이 자동 입력되었습니다!' : '📝 제품 정보가 입력되었습니다. 전성분을 입력해 주세요.', 'info');
  },

  // ═══ INGREDIENT FILTER ══════════════════════════════════════

  _filterIngredients(filter, clickedTag) {
    // Update active tag
    const tags = clickedTag.closest('.tag-group')?.querySelectorAll('.tag');
    tags?.forEach(t => t.classList.remove('active'));
    clickedTag.classList.add('active');

    // Filter rows
    const rows = document.querySelectorAll('#ingredient-list .ingredient-row');
    rows.forEach(row => {
      const status = row.dataset.ingredientStatus;
      if (filter === 'all') {
        row.style.display = '';
      } else {
        row.style.display = status === filter ? '' : 'none';
      }
    });
  },

  // ═══ ROUTINE MANAGEMENT ═════════════════════════════════════

  _addToRoutine(routineType) {
    const selectEl = document.getElementById(`routine-add-${routineType}`);
    if (!selectEl || !selectEl.value) {
      this.showToast('추가할 제품을 선택해 주세요.', 'info');
      return;
    }

    const routines = Storage.getRoutines();
    const routine = routines.find(r => r.type === routineType);
    if (!routine) return;

    routine.productIds = routine.productIds || [];
    if (!routine.productIds.includes(selectEl.value)) {
      routine.productIds.push(selectEl.value);
      Storage.saveRoutine(routine);
      this.showToast('루틴에 제품이 추가되었습니다!', 'success');
      this.renderRoutine();
    } else {
      this.showToast('이미 루틴에 포함된 제품입니다.', 'info');
    }
  },

  _removeFromRoutine(routineType, productId) {
    const routines = Storage.getRoutines();
    const routine = routines.find(r => r.type === routineType);
    if (!routine) return;

    routine.productIds = (routine.productIds || []).filter(id => id !== productId);
    Storage.saveRoutine(routine);
    this.showToast('루틴에서 제품이 제거되었습니다.', 'info');
    this.renderRoutine();
  },

  // ═══ DATA EXPORT / IMPORT ═══════════════════════════════════

  _exportData() {
    try {
      const json = Storage.exportData();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = `skinguard-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      this.showToast('데이터가 내보내기 되었습니다!', 'success');
    } catch (err) {
      console.error('Export failed:', err);
      this.showToast('데이터 내보내기에 실패했습니다.', 'error');
    }
  },

  _handleImportFile(input) {
    const file = input.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const success = Storage.importData(e.target.result);
      if (success) {
        this.showToast('데이터를 성공적으로 가져왔습니다!', 'success');
        this.navigate(this.currentView);
      } else {
        this.showToast('유효하지 않은 파일입니다. 올바른 백업 파일인지 확인해 주세요.', 'error');
      }
    };
    reader.onerror = () => {
      this.showToast('파일 읽기에 실패했습니다.', 'error');
    };
    reader.readAsText(file);

    // Reset input so same file can be re-imported
    input.value = '';
  },

  // ═══ HELPERS ════════════════════════════════════════════════

  /**
   * Get score color class: safe, caution, or danger
   */
  getScoreColorClass(score) {
    if (score >= 85) return 'safe';
    if (score >= 60) return 'caution';
    return 'danger';
  },

  /**
   * Format ISO date string to Korean-friendly format
   */
  formatDate(isoString) {
    if (!isoString) return '-';
    try {
      const d = new Date(isoString);
      const year = d.getFullYear();
      const month = d.getMonth() + 1;
      const day = d.getDate();
      return `${year}.${month < 10 ? '0' + month : month}.${day < 10 ? '0' + day : day}`;
    } catch {
      return '-';
    }
  },

  /**
   * Escape HTML to prevent XSS
   */
  escapeHtml(str) {
    if (!str) return '';
    const s = String(str);
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
    return s.replace(/[&<>"']/g, c => map[c]);
  },

  /**
   * Render an empty view with CTA
   */
  _renderEmptyView(icon, title, description, action, buttonLabel) {
    return `
      <div class="animate-fade-in">
        <div class="empty-state">
          <div class="empty-state-icon">${icon}</div>
          <p class="empty-state-title">${this.escapeHtml(title)}</p>
          <p class="empty-state-description">${this.escapeHtml(description)}</p>
          ${action ? `<button class="btn btn-primary" data-action="${action}">${this.escapeHtml(buttonLabel)}</button>` : ''}
        </div>
      </div>
    `;
  },

  /**
   * Schedule chart drawing after DOM update
   */
  _scheduleCharts(fn) {
    requestAnimationFrame(() => {
      requestAnimationFrame(fn);
    });
  }
};

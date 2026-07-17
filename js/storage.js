// SkinGuard — 데이터 저장소

const Storage = {
  KEYS: {
    PRODUCTS: 'skinguard_products',
    ROUTINES: 'skinguard_routines',
    SETTINGS: 'skinguard_settings'
  },

  // ─── Product CRUD ──────────────────────────────────────────────

  /**
   * Returns all saved products.
   * @returns {object[]} Array of product objects
   */
  getProducts() {
    return this._get(this.KEYS.PRODUCTS) || [];
  },

  /**
   * Get a single product by ID.
   * @param {string} id - Product UUID
   * @returns {object|null} Product object or null if not found
   */
  getProduct(id) {
    if (!id) return null;
    const products = this.getProducts();
    return products.find(p => p.id === id) || null;
  },

  /**
   * Save a new product or update an existing one.
   * If the product has an existing ID, it updates in place.
   * If no ID is present, generates one and appends.
   * @param {object} product - Product object
   * @returns {object} The saved product (with id, createdAt, updatedAt set)
   */
  saveProduct(product) {
    if (!product || typeof product !== 'object') {
      throw new Error('유효하지 않은 제품 데이터입니다.');
    }

    const products = this.getProducts();
    const now = new Date().toISOString();

    if (product.id) {
      // Update existing
      const index = products.findIndex(p => p.id === product.id);
      if (index !== -1) {
        product.updatedAt = now;
        product.createdAt = products[index].createdAt || now;
        products[index] = product;
      } else {
        // ID provided but not found — treat as new
        product.createdAt = product.createdAt || now;
        product.updatedAt = now;
        products.push(product);
      }
    } else {
      // New product
      product.id = this._generateId();
      product.createdAt = now;
      product.updatedAt = now;
      products.push(product);
    }

    this._set(this.KEYS.PRODUCTS, products);
    return product;
  },

  /**
   * Delete a product by ID.
   * @param {string} id - Product UUID
   * @returns {boolean} True if deleted, false if not found
   */
  deleteProduct(id) {
    if (!id) return false;
    const products = this.getProducts();
    const filtered = products.filter(p => p.id !== id);

    if (filtered.length === products.length) return false;

    this._set(this.KEYS.PRODUCTS, filtered);

    // Also remove from any routines that reference this product
    const routines = this.getRoutines();
    let routinesChanged = false;
    for (const routine of routines) {
      const before = routine.productIds ? routine.productIds.length : 0;
      routine.productIds = (routine.productIds || []).filter(pid => pid !== id);
      if (routine.productIds.length !== before) {
        routine.updatedAt = new Date().toISOString();
        routinesChanged = true;
      }
    }
    if (routinesChanged) {
      this._set(this.KEYS.ROUTINES, routines);
    }

    return true;
  },

  // ─── Routine CRUD ──────────────────────────────────────────────

  /**
   * Returns all saved routines.
   * @returns {object[]} Array of routine objects
   */
  getRoutines() {
    return this._get(this.KEYS.ROUTINES) || [];
  },

  /**
   * Get a single routine by ID.
   * @param {string} id - Routine UUID
   * @returns {object|null} Routine object or null
   */
  getRoutine(id) {
    if (!id) return null;
    const routines = this.getRoutines();
    return routines.find(r => r.id === id) || null;
  },

  /**
   * Save a new routine or update an existing one.
   * @param {object} routine - Routine object
   * @returns {object} The saved routine
   */
  saveRoutine(routine) {
    if (!routine || typeof routine !== 'object') {
      throw new Error('유효하지 않은 루틴 데이터입니다.');
    }

    const routines = this.getRoutines();
    const now = new Date().toISOString();

    // Ensure productIds is an array
    if (!Array.isArray(routine.productIds)) {
      routine.productIds = [];
    }

    if (routine.id) {
      const index = routines.findIndex(r => r.id === routine.id);
      if (index !== -1) {
        routine.updatedAt = now;
        routine.createdAt = routines[index].createdAt || now;
        routines[index] = routine;
      } else {
        routine.createdAt = routine.createdAt || now;
        routine.updatedAt = now;
        routines.push(routine);
      }
    } else {
      routine.id = this._generateId();
      routine.createdAt = now;
      routine.updatedAt = now;
      routines.push(routine);
    }

    this._set(this.KEYS.ROUTINES, routines);
    return routine;
  },

  /**
   * Delete a routine by ID.
   * @param {string} id - Routine UUID
   * @returns {boolean} True if deleted, false if not found
   */
  deleteRoutine(id) {
    if (!id) return false;
    const routines = this.getRoutines();
    const filtered = routines.filter(r => r.id !== id);

    if (filtered.length === routines.length) return false;

    this._set(this.KEYS.ROUTINES, filtered);
    return true;
  },

  // ─── Settings ──────────────────────────────────────────────────

  /**
   * Get application settings.
   * @returns {object} Settings object with defaults applied
   */
  getSettings() {
    const defaults = {
      theme: 'dark',
      language: 'ko',
      showUnknown: true,
      sortBy: 'score',     // 'score' | 'name' | 'date'
      sortOrder: 'desc'    // 'asc' | 'desc'
    };

    const saved = this._get(this.KEYS.SETTINGS);
    if (!saved || typeof saved !== 'object') return { ...defaults };

    return { ...defaults, ...saved };
  },

  /**
   * Save application settings (merges with existing).
   * @param {object} settings - Partial or full settings object
   * @returns {object} The merged settings
   */
  saveSettings(settings) {
    if (!settings || typeof settings !== 'object') {
      throw new Error('유효하지 않은 설정 데이터입니다.');
    }

    const current = this.getSettings();
    const merged = { ...current, ...settings };
    this._set(this.KEYS.SETTINGS, merged);
    return merged;
  },

  // ─── Data Export / Import ──────────────────────────────────────

  /**
   * Export all data as a JSON string for backup.
   * @returns {string} JSON string of all stored data
   */
  exportData() {
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      products: this.getProducts(),
      routines: this.getRoutines(),
      settings: this.getSettings()
    };
    return JSON.stringify(data, null, 2);
  },

  /**
   * Import data from a JSON string.
   * Validates structure before overwriting.
   * @param {string} json - JSON string from exportData()
   * @returns {boolean} True if import succeeded
   */
  importData(json) {
    if (!json || typeof json !== 'string') return false;

    let data;
    try {
      data = JSON.parse(json);
    } catch (e) {
      console.error('SkinGuard: 데이터 파싱 실패 —', e.message);
      return false;
    }

    // Validate basic structure
    if (!data || typeof data !== 'object') return false;

    // Validate products array
    if (data.products !== undefined && !Array.isArray(data.products)) return false;

    // Validate routines array
    if (data.routines !== undefined && !Array.isArray(data.routines)) return false;

    // Validate settings object
    if (data.settings !== undefined && typeof data.settings !== 'object') return false;

    // Import products
    if (Array.isArray(data.products)) {
      // Validate each product has at minimum an id
      const validProducts = data.products.filter(p =>
        p && typeof p === 'object' && typeof p.id === 'string'
      );
      this._set(this.KEYS.PRODUCTS, validProducts);
    }

    // Import routines
    if (Array.isArray(data.routines)) {
      const validRoutines = data.routines.filter(r =>
        r && typeof r === 'object' && typeof r.id === 'string'
      );
      this._set(this.KEYS.ROUTINES, validRoutines);
    }

    // Import settings
    if (data.settings && typeof data.settings === 'object') {
      this._set(this.KEYS.SETTINGS, data.settings);
    }

    return true;
  },

  /**
   * Clear all SkinGuard data from localStorage.
   */
  clearAll() {
    try {
      localStorage.removeItem(this.KEYS.PRODUCTS);
      localStorage.removeItem(this.KEYS.ROUTINES);
      localStorage.removeItem(this.KEYS.SETTINGS);
    } catch (e) {
      console.error('SkinGuard: 데이터 삭제 실패 —', e.message);
    }
  },

  // ─── Utility ───────────────────────────────────────────────────

  /**
   * Generate a UUID v4-like identifier.
   * Uses crypto.randomUUID() when available, falls back to manual generation.
   * @returns {string} UUID string
   * @private
   */
  _generateId() {
    // Prefer native crypto.randomUUID if available
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }

    // Fallback: manual UUID v4
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  },

  /**
   * Get a value from localStorage, parsed from JSON.
   * Returns null on failure or missing key.
   * @param {string} key - localStorage key
   * @returns {*} Parsed value or null
   * @private
   */
  _get(key) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null || raw === undefined) return null;
      return JSON.parse(raw);
    } catch (e) {
      console.error(`SkinGuard: "${key}" 읽기 실패 —`, e.message);
      return null;
    }
  },

  /**
   * Set a value in localStorage as JSON.
   * @param {string} key - localStorage key
   * @param {*} value - Value to serialize and store
   * @private
   */
  _set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error(`SkinGuard: "${key}" 저장 실패 —`, e.message);

      // Handle quota exceeded
      if (e.name === 'QuotaExceededError' || e.code === 22) {
        console.warn('SkinGuard: 저장 용량이 초과되었습니다. 오래된 데이터를 정리해 주세요.');
      }
    }
  }
};

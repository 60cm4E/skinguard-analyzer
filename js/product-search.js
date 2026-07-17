// SkinGuard — 제품 검색 모듈
// Searches MFDS API (via Vercel serverless proxy) and Firestore community database

const ProductSearch = {
  // Cache for API results to avoid duplicate requests
  _cache: new Map(),
  _debounceTimer: null,
  DEBOUNCE_MS: 350,

  /**
   * Search for products by name.
   * Searches both MFDS API and Firestore community DB in parallel.
   * @param {string} query - Product name search term
   * @returns {Promise<{api: Array, community: Array}>}
   */
  async search(query) {
    const trimmed = (query || '').trim();
    if (trimmed.length < 2) {
      return { api: [], community: [] };
    }

    // Check cache first
    const cacheKey = trimmed.toLowerCase();
    if (this._cache.has(cacheKey)) {
      return this._cache.get(cacheKey);
    }

    // Search both sources in parallel
    const [apiResults, communityResults] = await Promise.all([
      this._searchAPI(trimmed),
      this._searchCommunity(trimmed),
    ]);

    // Deduplicate community results against API results
    const apiNames = new Set(
      apiResults.map((p) => (p.name || '').trim().toLowerCase())
    );
    const uniqueCommunity = communityResults.filter(
      (p) => !apiNames.has((p.name || '').trim().toLowerCase())
    );

    const results = { api: apiResults, community: uniqueCommunity };

    // Cache results (evict oldest if cache grows too large)
    if (this._cache.size > 100) {
      const firstKey = this._cache.keys().next().value;
      this._cache.delete(firstKey);
    }
    this._cache.set(cacheKey, results);

    return results;
  },

  /**
   * Debounced search — call this from UI input events.
   * @param {string} query
   * @param {Function} callback - receives { api: [], community: [], error?: string }
   */
  debouncedSearch(query, callback) {
    clearTimeout(this._debounceTimer);

    if (!query || query.trim().length < 2) {
      callback({ api: [], community: [] });
      return;
    }

    this._debounceTimer = setTimeout(async () => {
      try {
        const results = await this.search(query);
        callback(results);
      } catch (err) {
        console.error('검색 오류:', err);
        callback({ api: [], community: [], error: err.message });
      }
    }, this.DEBOUNCE_MS);
  },

  /**
   * Search MFDS API via our serverless proxy.
   * @param {string} query
   * @returns {Promise<Array>}
   */
  async _searchAPI(query) {
    try {
      const url = `/api/search-products?q=${encodeURIComponent(query)}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`API 오류: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'API 실패');
      }

      return (data.products || []).map((p) => ({
        ...p,
        source: 'api',
      }));
    } catch (error) {
      console.warn('MFDS API 검색 실패:', error);
      return [];
    }
  },

  /**
   * Search Firestore community database.
   * Gracefully returns [] when Firebase is unavailable.
   * @param {string} query
   * @returns {Promise<Array>}
   */
  async _searchCommunity(query) {
    // Only search if Firebase is available and initialized
    if (
      typeof FirebaseService === 'undefined' ||
      typeof firebaseDb === 'undefined' ||
      !firebaseDb
    ) {
      return [];
    }

    try {
      const lowerQuery = query.toLowerCase();

      // Firestore prefix range query for case-insensitive name matching
      const snapshot = await firebaseDb
        .collection('community_products')
        .where('nameLower', '>=', lowerQuery)
        .where('nameLower', '<=', lowerQuery + '\uf8ff')
        .limit(10)
        .get();

      return snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          name: data.name,
          brand: data.brand || '',
          category: data.category || 'other',
          ingredients: data.ingredients || '',
          contributorCount: data.contributorCount || 0,
          verified: (data.contributorCount || 0) >= 2,
          source: 'community',
        };
      });
    } catch (error) {
      console.warn('커뮤니티 DB 검색 실패:', error);
      return [];
    }
  },

  /**
   * Save product ingredients to community database.
   * Called when a user submits a new product.
   * @param {{name: string, brand?: string, category?: string, ingredientsRaw: string}} product
   * @returns {Promise<boolean>}
   */
  async saveToCommunity(product) {
    if (
      typeof FirebaseService === 'undefined' ||
      typeof firebaseDb === 'undefined' ||
      !firebaseDb
    ) {
      return false;
    }

    if (!product.name || !product.ingredientsRaw) {
      return false;
    }

    try {
      // Create a hash from product name + brand for deduplication
      const hash = this._hashProduct(product.name, product.brand || '');
      const docRef = firebaseDb.collection('community_products').doc(hash);
      const existing = await docRef.get();

      if (existing.exists) {
        const data = existing.data();

        // Compare ingredients (fuzzy match on cleaned strings)
        const existingClean = (data.ingredients || '')
          .replace(/\s/g, '')
          .toLowerCase();
        const newClean = product.ingredientsRaw
          .replace(/\s/g, '')
          .toLowerCase();

        if (
          existingClean === newClean ||
          existingClean.includes(newClean.slice(0, 50))
        ) {
          // Same ingredients — increment contributor count
          await docRef.update({
            contributorCount: firebase.firestore.FieldValue.increment(1),
            lastUpdated: firebase.firestore.FieldValue.serverTimestamp(),
          });
        } else {
          // Different ingredients — store as variant
          await docRef.collection('variants').add({
            ingredients: product.ingredientsRaw,
            contributedBy:
              FirebaseService.getCurrentUser()?.uid || 'anonymous',
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
          });
        }
      } else {
        // New product — create document
        await docRef.set({
          name: product.name,
          nameLower: product.name.toLowerCase(),
          brand: product.brand || '',
          brandLower: (product.brand || '').toLowerCase(),
          category: product.category || 'other',
          ingredients: product.ingredientsRaw,
          contributorCount: 1,
          contributedBy:
            FirebaseService.getCurrentUser()?.uid || 'anonymous',
          createdAt: firebase.firestore.FieldValue.serverTimestamp(),
          lastUpdated: firebase.firestore.FieldValue.serverTimestamp(),
        });
      }

      console.log('✅ 커뮤니티 DB에 저장됨:', product.name);
      return true;
    } catch (error) {
      console.error('커뮤니티 DB 저장 실패:', error);
      return false;
    }
  },

  /**
   * Look up ingredient details from MFDS API.
   * @param {string} name - Ingredient name (Korean or English)
   * @param {boolean} [isEnglish=false] - Whether the name is in English
   * @returns {Promise<Array|null>}
   */
  async lookupIngredient(name, isEnglish = false) {
    try {
      const param = isEnglish
        ? `eng=${encodeURIComponent(name)}`
        : `name=${encodeURIComponent(name)}`;
      const response = await fetch(`/api/ingredient-lookup?${param}`);

      if (!response.ok) {
        return null;
      }

      const data = await response.json();
      return data.success ? data.ingredients || [] : [];
    } catch (error) {
      console.warn('성분 조회 실패:', error);
      return [];
    }
  },

  /**
   * Check if an ingredient is restricted.
   * @param {string} name - Ingredient name
   * @returns {Promise<Array|null>}
   */
  async checkRestricted(name) {
    try {
      const response = await fetch(
        `/api/restricted-ingredients?name=${encodeURIComponent(name)}`
      );

      if (!response.ok) {
        return null;
      }

      const data = await response.json();
      return data.success ? data.restricted || [] : [];
    } catch (error) {
      return [];
    }
  },

  /**
   * Create a deterministic hash from product name and brand for deduplication.
   * Returns a string like "cp_abc123".
   * @param {string} name
   * @param {string} brand
   * @returns {string}
   */
  _hashProduct(name, brand) {
    const str = `${name.trim().toLowerCase()}_${(brand || '').trim().toLowerCase()}`;
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return 'cp_' + Math.abs(hash).toString(36);
  },

  /**
   * Clear the search result cache.
   */
  clearCache() {
    this._cache.clear();
  },
};

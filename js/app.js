// SkinGuard — 앱 초기화 & 모듈 통합

const App = {
  /**
   * Initialize the application
   */
  init() {
    console.log('🧴 SkinGuard — 스킨케어 성분 분석 트래커');
    console.log(`📦 성분 데이터베이스: ${INGREDIENTS_DB.length}개 성분 로드됨`);
    console.log(`🔍 별칭 인덱스: ${ALIAS_INDEX.size}개 항목`);

    // Initialize Firebase
    if (typeof FirebaseService !== 'undefined') {
      FirebaseService.init();
      console.log('🔥 Firebase 연결됨');
    }

    // Add auth UI update method to UI
    if (typeof UI !== 'undefined') {
      UI._updateAuthUI = (user) => {
        const loggedOut = document.getElementById('auth-logged-out');
        const loggedIn = document.getElementById('auth-logged-in');
        const authName = document.getElementById('auth-name');
        const authEmail = document.getElementById('auth-email');
        const authPhoto = document.getElementById('auth-photo');

        if (user) {
          // Show logged-in state
          if (loggedOut) loggedOut.style.display = 'none';
          if (loggedIn) loggedIn.style.display = 'block';
          if (authName) authName.textContent = user.displayName || '사용자';
          if (authEmail) authEmail.textContent = user.email || '';
          if (authPhoto) {
            authPhoto.src = user.photoURL || '';
            authPhoto.alt = user.displayName || '프로필';
            authPhoto.style.display = user.photoURL ? 'block' : 'none';
          }
        } else {
          // Show logged-out state
          if (loggedOut) loggedOut.style.display = 'block';
          if (loggedIn) loggedIn.style.display = 'none';
        }
      };
    }

    // Initialize UI (sets up event delegation, renders dashboard)
    UI.init();

    // Override Storage methods to also sync to Firebase
    this._setupCloudSync();

    // Log storage status
    const products = Storage.getProducts();
    const routines = Storage.getRoutines();
    console.log(`💾 저장된 제품: ${products.length}개, 루틴: ${routines.length}개`);

    // Handle initial hash-based routing
    this._handleHashRoute();

    // Listen for hash changes
    window.addEventListener('hashchange', () => this._handleHashRoute());

    console.log('✅ SkinGuard 초기화 완료');
  },

  /**
   * Setup cloud sync - hook into Storage to auto-sync with Firestore
   */
  _setupCloudSync() {
    if (typeof FirebaseService === 'undefined') return;

    // Wrap Storage.saveProduct to also save to Firestore
    const originalSaveProduct = Storage.saveProduct.bind(Storage);
    Storage.saveProduct = function(product) {
      const result = originalSaveProduct(product);
      // Async cloud sync (fire and forget)
      if (FirebaseService.isLoggedIn()) {
        FirebaseService.saveProduct(result).catch(err =>
          console.warn('클라우드 동기화 실패:', err)
        );
      }
      return result;
    };

    // Wrap Storage.deleteProduct to also delete from Firestore
    const originalDeleteProduct = Storage.deleteProduct.bind(Storage);
    Storage.deleteProduct = function(id) {
      const result = originalDeleteProduct(id);
      if (FirebaseService.isLoggedIn()) {
        FirebaseService.deleteProduct(id).catch(err =>
          console.warn('클라우드 삭제 동기화 실패:', err)
        );
      }
      return result;
    };

    // Wrap Storage.saveRoutine to also save to Firestore
    const originalSaveRoutine = Storage.saveRoutine.bind(Storage);
    Storage.saveRoutine = function(routine) {
      const result = originalSaveRoutine(routine);
      if (FirebaseService.isLoggedIn()) {
        FirebaseService.saveRoutine(result).catch(err =>
          console.warn('루틴 클라우드 동기화 실패:', err)
        );
      }
      return result;
    };

    // Wrap Storage.deleteRoutine to also delete from Firestore
    const originalDeleteRoutine = Storage.deleteRoutine.bind(Storage);
    Storage.deleteRoutine = function(id) {
      const result = originalDeleteRoutine(id);
      if (FirebaseService.isLoggedIn()) {
        FirebaseService.deleteRoutine(id).catch(err =>
          console.warn('루틴 클라우드 삭제 동기화 실패:', err)
        );
      }
      return result;
    };

    console.log('☁️ 클라우드 동기화 훅 설정 완료');
  },

  /**
   * Handle hash-based routing for deep linking
   */
  _handleHashRoute() {
    const hash = window.location.hash.slice(1); // Remove #
    if (!hash) return;

    const [view, param] = hash.split('/');

    switch (view) {
      case 'dashboard':
        UI.navigate('dashboard');
        break;
      case 'add':
        UI.navigate('add');
        break;
      case 'analysis':
        if (param) {
          UI.navigate('analysis', { productId: param });
        }
        break;
      case 'compare':
        UI.navigate('compare');
        break;
      case 'routine':
        UI.navigate('routine');
        break;
      default:
        UI.navigate('dashboard');
    }
  }
};

// ── Boot ──────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});

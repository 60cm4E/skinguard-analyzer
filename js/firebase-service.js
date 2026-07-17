// SkinGuard — Firebase 통합 (Auth + Firestore)
// Firebase SDK v11 (Modular / CDN compat)

const FirebaseConfig = {
  apiKey: "AIzaSyBgOJi1RFvATMph3QPrYJgN0kooDsS3Msw",
  authDomain: "skinguard-analyzer.firebaseapp.com",
  projectId: "skinguard-analyzer",
  storageBucket: "skinguard-analyzer.firebasestorage.app",
  messagingSenderId: "811969495129",
  appId: "1:811969495129:web:951a8ec78446e656bd3148"
};

// ── Firebase 초기화 ──────────────────────────────────────────
let firebaseApp = null;
let firebaseAuth = null;
let firebaseDb = null;
let currentUser = null;

const FirebaseService = {
  /**
   * Initialize Firebase app, auth, and firestore
   * Called after Firebase SDK scripts are loaded
   */
  init() {
    try {
      // Initialize Firebase App
      if (!firebase.apps || firebase.apps.length === 0) {
        firebaseApp = firebase.initializeApp(FirebaseConfig);
      } else {
        firebaseApp = firebase.apps[0];
      }

      // Initialize Auth
      firebaseAuth = firebase.auth();
      firebaseAuth.languageCode = 'ko';

      // Initialize Firestore
      firebaseDb = firebase.firestore();

      // Listen for auth state changes
      firebaseAuth.onAuthStateChanged((user) => {
        currentUser = user;
        this._onAuthStateChanged(user);
      });

      console.log('🔥 Firebase 초기화 완료');
      return true;
    } catch (error) {
      console.error('Firebase 초기화 실패:', error);
      return false;
    }
  },

  // ═══ AUTH ══════════════════════════════════════════════════

  /**
   * Sign in with Google popup
   */
  async signInWithGoogle() {
    try {
      const provider = new firebase.auth.GoogleAuthProvider();
      provider.addScope('profile');
      provider.addScope('email');
      const result = await firebaseAuth.signInWithPopup(provider);
      console.log('✅ Google 로그인 성공:', result.user.displayName);
      return result.user;
    } catch (error) {
      if (error.code === 'auth/popup-closed-by-user') {
        console.log('로그인 팝업이 닫혔습니다.');
        return null;
      }
      console.error('Google 로그인 실패:', error);
      throw error;
    }
  },

  /**
   * Sign out
   */
  async signOut() {
    try {
      await firebaseAuth.signOut();
      console.log('✅ 로그아웃 완료');
    } catch (error) {
      console.error('로그아웃 실패:', error);
      throw error;
    }
  },

  /**
   * Get current user
   */
  getCurrentUser() {
    return currentUser;
  },

  /**
   * Check if user is logged in
   */
  isLoggedIn() {
    return currentUser !== null;
  },

  /**
   * Auth state change handler
   */
  _onAuthStateChanged(user) {
    if (user) {
      console.log(`👤 사용자: ${user.displayName} (${user.email})`);
      // Sync local data to cloud on login
      this._syncLocalToCloud();
    } else {
      console.log('👤 로그아웃 상태');
    }
    // Update UI auth state
    if (typeof UI !== 'undefined' && UI._updateAuthUI) {
      UI._updateAuthUI(user);
    }
  },

  // ═══ FIRESTORE CRUD ═══════════════════════════════════════

  /**
   * Get user's Firestore document path
   */
  _userPath() {
    if (!currentUser) return null;
    return `users/${currentUser.uid}`;
  },

  /**
   * Save a product to Firestore
   */
  async saveProduct(product) {
    if (!currentUser || !firebaseDb) return false;
    try {
      const docRef = firebaseDb
        .collection('users')
        .doc(currentUser.uid)
        .collection('products')
        .doc(product.id);

      await docRef.set({
        ...product,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
        syncedAt: firebase.firestore.FieldValue.serverTimestamp()
      }, { merge: true });

      return true;
    } catch (error) {
      console.error('Firestore 제품 저장 실패:', error);
      return false;
    }
  },

  /**
   * Get all products from Firestore
   */
  async getProducts() {
    if (!currentUser || !firebaseDb) return [];
    try {
      const snapshot = await firebaseDb
        .collection('users')
        .doc(currentUser.uid)
        .collection('products')
        .orderBy('createdAt', 'desc')
        .get();

      return snapshot.docs.map(doc => {
        const data = doc.data();
        // Convert Firestore timestamps to ISO strings
        if (data.createdAt && data.createdAt.toDate) {
          data.createdAt = data.createdAt.toDate().toISOString();
        }
        if (data.updatedAt && data.updatedAt.toDate) {
          data.updatedAt = data.updatedAt.toDate().toISOString();
        }
        if (data.syncedAt && data.syncedAt.toDate) {
          data.syncedAt = data.syncedAt.toDate().toISOString();
        }
        return { ...data, id: doc.id };
      });
    } catch (error) {
      console.error('Firestore 제품 조회 실패:', error);
      return [];
    }
  },

  /**
   * Delete a product from Firestore
   */
  async deleteProduct(productId) {
    if (!currentUser || !firebaseDb) return false;
    try {
      await firebaseDb
        .collection('users')
        .doc(currentUser.uid)
        .collection('products')
        .doc(productId)
        .delete();
      return true;
    } catch (error) {
      console.error('Firestore 제품 삭제 실패:', error);
      return false;
    }
  },

  /**
   * Save a routine to Firestore
   */
  async saveRoutine(routine) {
    if (!currentUser || !firebaseDb) return false;
    try {
      const docRef = firebaseDb
        .collection('users')
        .doc(currentUser.uid)
        .collection('routines')
        .doc(routine.id);

      await docRef.set({
        ...routine,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
        syncedAt: firebase.firestore.FieldValue.serverTimestamp()
      }, { merge: true });
      return true;
    } catch (error) {
      console.error('Firestore 루틴 저장 실패:', error);
      return false;
    }
  },

  /**
   * Get all routines from Firestore
   */
  async getRoutines() {
    if (!currentUser || !firebaseDb) return [];
    try {
      const snapshot = await firebaseDb
        .collection('users')
        .doc(currentUser.uid)
        .collection('routines')
        .get();

      return snapshot.docs.map(doc => {
        const data = doc.data();
        if (data.createdAt && data.createdAt.toDate) {
          data.createdAt = data.createdAt.toDate().toISOString();
        }
        if (data.updatedAt && data.updatedAt.toDate) {
          data.updatedAt = data.updatedAt.toDate().toISOString();
        }
        return { ...data, id: doc.id };
      });
    } catch (error) {
      console.error('Firestore 루틴 조회 실패:', error);
      return [];
    }
  },

  /**
   * Delete a routine from Firestore
   */
  async deleteRoutine(routineId) {
    if (!currentUser || !firebaseDb) return false;
    try {
      await firebaseDb
        .collection('users')
        .doc(currentUser.uid)
        .collection('routines')
        .doc(routineId)
        .delete();
      return true;
    } catch (error) {
      console.error('Firestore 루틴 삭제 실패:', error);
      return false;
    }
  },

  /**
   * Save user profile data
   */
  async saveUserProfile(profile) {
    if (!currentUser || !firebaseDb) return false;
    try {
      await firebaseDb
        .collection('users')
        .doc(currentUser.uid)
        .set({
          displayName: currentUser.displayName,
          email: currentUser.email,
          photoURL: currentUser.photoURL,
          lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
          ...profile
        }, { merge: true });
      return true;
    } catch (error) {
      console.error('프로필 저장 실패:', error);
      return false;
    }
  },

  // ═══ SYNC ═════════════════════════════════════════════════

  /**
   * Sync local storage data to Firestore on first login
   */
  async _syncLocalToCloud() {
    if (!currentUser || !firebaseDb) return;

    try {
      // Check if user has cloud data already
      const cloudProducts = await this.getProducts();

      if (cloudProducts.length === 0) {
        // No cloud data — push local data to cloud
        const localProducts = Storage.getProducts();
        if (localProducts.length > 0) {
          console.log(`☁️ 로컬 데이터 ${localProducts.length}개 제품을 클라우드로 동기화 중...`);
          for (const product of localProducts) {
            await this.saveProduct(product);
          }
          console.log('✅ 클라우드 동기화 완료');
          if (typeof UI !== 'undefined') {
            UI.showToast(`${localProducts.length}개 제품이 클라우드에 동기화되었습니다`, 'success');
          }
        }

        // Sync routines too
        const localRoutines = Storage.getRoutines();
        for (const routine of localRoutines) {
          await this.saveRoutine(routine);
        }
      } else {
        // Cloud data exists — merge cloud data to local
        console.log(`☁️ 클라우드 데이터 ${cloudProducts.length}개 제품 로드 중...`);
        for (const product of cloudProducts) {
          if (!Storage.getProduct(product.id)) {
            Storage.saveProduct(product);
          }
        }

        const cloudRoutines = await this.getRoutines();
        for (const routine of cloudRoutines) {
          const existingRoutines = Storage.getRoutines();
          if (!existingRoutines.find(r => r.id === routine.id)) {
            Storage.saveRoutine(routine);
          }
        }

        console.log('✅ 클라우드 → 로컬 동기화 완료');
      }

      // Save user profile
      await this.saveUserProfile({});

      // Re-render if UI is ready
      if (typeof UI !== 'undefined' && UI.currentView) {
        UI.navigate(UI.currentView);
      }
    } catch (error) {
      console.error('동기화 실패:', error);
    }
  }
};

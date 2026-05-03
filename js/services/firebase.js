// ============================================================
// Firebase — Auth + Firestore
// Substitua as configs abaixo pelas do seu projeto Firebase
// ============================================================

const firebaseConfig = {
  apiKey: "AIzaSyDQiYsEFTnqGTHvlcC6nmNqB1XRYG5jG8Y",
  authDomain: "copa2026-tracker.firebaseapp.com",
  projectId: "copa2026-tracker",
  storageBucket: "copa2026-tracker.firebasestorage.app",
  messagingSenderId: "615425024576",
  appId: "1:615425024576:web:69add9e1dd8f3a5e9c35a5",
  measurementId: "G-KR9DC9Q50E"
};

// Inicializa Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db   = firebase.firestore();

// ============================================================
// AUTH SERVICE
// ============================================================
const AuthService = {
  async login(email, senha) {
    return auth.signInWithEmailAndPassword(email, senha);
  },

  async cadastro(email, senha, username) {
    const cred = await auth.createUserWithEmailAndPassword(email, senha);
    const uid = cred.user.uid;

    // Verifica se username já existe
    const snap = await db.collection("usernames").doc(username.toLowerCase()).get();
    if (snap.exists) throw new Error("username-taken");

    // Salva perfil
    await db.collection("users").doc(uid).set({
      uid,
      username: username.toLowerCase(),
      displayName: username,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      friends: [],
      friendRequests: [],
    });

    // Reserva username
    await db.collection("usernames").doc(username.toLowerCase()).set({ uid });

    return cred;
  },

  async logout() {
    return auth.signOut();
  },

  onAuthChanged(cb) {
    return auth.onAuthStateChanged(cb);
  },

  currentUser() {
    return auth.currentUser;
  },
};

// ============================================================
// STICKER SERVICE
// ============================================================
const StickerService = {
  // Retorna ref do documento de figurinhas do usuário
  _ref(uid) {
    return db.collection("stickers").doc(uid);
  },

  async get(uid) {
    const snap = await this._ref(uid).get();
    return snap.exists ? snap.data() : { tenho: {}, repetidas: {} };
  },

  async set(uid, num, status) {
    // status: 'tenho' | 'falta' | 'repetida'
    const ref = this._ref(uid);
    const update = {};

    if (status === "falta") {
      update[`tenho.${num}`]     = firebase.firestore.FieldValue.delete();
      update[`repetidas.${num}`] = firebase.firestore.FieldValue.delete();
    } else if (status === "tenho") {
      update[`tenho.${num}`]     = true;
      update[`repetidas.${num}`] = firebase.firestore.FieldValue.delete();
    } else if (status === "repetida") {
      update[`tenho.${num}`]     = true;
      update[`repetidas.${num}`] = true;
    }

    return ref.set(update, { merge: true });
  },

  // Escuta mudanças em tempo real
  listen(uid, cb) {
    return this._ref(uid).onSnapshot(snap => {
      cb(snap.exists ? snap.data() : { tenho: {}, repetidas: {} });
    });
  },

  // Estatísticas rápidas
  calcStats(data, total) {
    const tenho    = Object.keys(data.tenho     || {}).length;
    const repetida = Object.keys(data.repetidas || {}).length;
    const falta    = total - tenho;
    const pct      = Math.round((tenho / total) * 100);
    return { tenho, repetida, falta, pct };
  },
};

// ============================================================
// FRIENDS SERVICE
// ============================================================
const FriendService = {
  async buscarPorUsername(username) {
    const snap = await db.collection("usernames").doc(username.toLowerCase()).get();
    if (!snap.exists) return null;
    const { uid } = snap.data();
    const userSnap = await db.collection("users").doc(uid).get();
    return userSnap.exists ? { uid, ...userSnap.data() } : null;
  },

  async enviarPedido(myUid, targetUid) {
    await db.collection("users").doc(targetUid).update({
      friendRequests: firebase.firestore.FieldValue.arrayUnion(myUid),
    });
  },

  async aceitarPedido(myUid, senderUid) {
    const batch = db.batch();
    batch.update(db.collection("users").doc(myUid), {
      friends:        firebase.firestore.FieldValue.arrayUnion(senderUid),
      friendRequests: firebase.firestore.FieldValue.arrayRemove(senderUid),
    });
    batch.update(db.collection("users").doc(senderUid), {
      friends: firebase.firestore.FieldValue.arrayUnion(myUid),
    });
    return batch.commit();
  },

  async recusarPedido(myUid, senderUid) {
    return db.collection("users").doc(myUid).update({
      friendRequests: firebase.firestore.FieldValue.arrayRemove(senderUid),
    });
  },

  async removerAmigo(myUid, friendUid) {
    const batch = db.batch();
    batch.update(db.collection("users").doc(myUid), {
      friends: firebase.firestore.FieldValue.arrayRemove(friendUid),
    });
    batch.update(db.collection("users").doc(friendUid), {
      friends: firebase.firestore.FieldValue.arrayRemove(myUid),
    });
    return batch.commit();
  },

  async getAmigos(uids) {
    if (!uids || uids.length === 0) return [];
    const snaps = await Promise.all(uids.map(uid => db.collection("users").doc(uid).get()));
    return snaps.filter(s => s.exists).map(s => ({ uid: s.id, ...s.data() }));
  },

  async getFigurinhasAmigo(uid) {
    return StickerService.get(uid);
  },

  // Calcula quais repetidas do amigo você precisa
  calcTrocasPossiveis(minhaData, amigoData) {
    const minhasFaltando = new Set();
    const todas = getAllFigurinhas().map(f => f.num);
    todas.forEach(num => {
      if (!(minhaData.tenho || {})[num]) minhasFaltando.add(num);
    });

    const amigoRepetidas = Object.keys(amigoData.repetidas || {});
    return amigoRepetidas.filter(num => minhasFaltando.has(num));
  },

  listenUser(uid, cb) {
    return db.collection("users").doc(uid).onSnapshot(snap => {
      cb(snap.exists ? { uid, ...snap.data() } : null);
    });
  },
};

window.AuthService   = AuthService;
window.StickerService = StickerService;
window.FriendService  = FriendService;
window.db             = db;
window.auth           = auth;

// ============================================================
// App — Controller principal
// ============================================================

const App = {
  user: null,
  userData: null,
  stickerData: { tenho: {}, repetidas: {} },
  _unsubStickers: null,
  _unsubUser: null,
  currentView: null,

  init() {
    AuthService.onAuthChanged(async user => {
      if (user) {
        this.user = user;
        this._startListeners();
        this.navigate("album");
      } else {
        this.user = null;
        this.userData = null;
        this._stopListeners();
        this.navigate("auth");
      }
    });
  },

  _startListeners() {
    this._unsubStickers = StickerService.listen(this.user.uid, data => {
      this.stickerData = data;
      EventBus.emit("stickers:updated", data);
    });
    this._unsubUser = FriendService.listenUser(this.user.uid, data => {
      this.userData = data;
      EventBus.emit("user:updated", data);
    });
  },

  _stopListeners() {
    if (this._unsubStickers) this._unsubStickers();
    if (this._unsubUser)     this._unsubUser();
  },

  navigate(view, params = {}) {
    this.currentView = view;
    document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
    const el = document.getElementById(`view-${view}`);
    if (el) el.classList.add("active");

    // Update nav
    document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));
    const navEl = document.querySelector(`.nav-item[data-view="${view}"]`);
    if (navEl) navEl.classList.add("active");

    // Render
    switch (view) {
      case "auth":    Views.auth.render(); break;
      case "album":   Views.album.render(params); break;
      case "stats":   Views.stats.render(); break;
      case "amigos":  Views.amigos.render(); break;
      case "trocas":  Views.trocas.render(params); break;
      case "perfil":  Views.perfil.render(); break;
    }
  },
};

// ============================================================
// EventBus simples
// ============================================================
const EventBus = {
  _listeners: {},
  on(event, cb) {
    if (!this._listeners[event]) this._listeners[event] = [];
    this._listeners[event].push(cb);
  },
  emit(event, data) {
    (this._listeners[event] || []).forEach(cb => cb(data));
  },
};

window.App      = App;
window.EventBus = EventBus;

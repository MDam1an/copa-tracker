// ============================================================
// Views — Todas as telas do app
// ============================================================

const Views = {

  // ─────────────────────────────────────────────
  // AUTH
  // ─────────────────────────────────────────────
  auth: {
    _mode: "login",

    render() {
      const el = document.getElementById("view-auth");
      el.innerHTML = `
        <div class="auth-wrap">
          <div class="auth-logo">
            <div class="auth-badge">⚽</div>
            <h1 class="auth-title">Copa 2026</h1>
            <p class="auth-subtitle">Controle seu álbum de figurinhas</p>
          </div>

          <div class="auth-tabs">
            <button class="auth-tab ${this._mode === "login" ? "active" : ""}" data-tab="login">Entrar</button>
            <button class="auth-tab ${this._mode === "cadastro" ? "active" : ""}" data-tab="cadastro">Criar conta</button>
          </div>

          <form class="auth-form" id="auth-form">
            <div id="cadastro-fields" style="display:${this._mode === "cadastro" ? "block" : "none"}">
              <div class="field-group">
                <label>Nome de usuário</label>
                <input type="text" id="f-username" placeholder="ex: joaosilva" autocomplete="username" />
              </div>
            </div>
            <div class="field-group">
              <label>E-mail</label>
              <input type="email" id="f-email" placeholder="seu@email.com" autocomplete="email" />
            </div>
            <div class="field-group">
              <label>Senha</label>
              <input type="password" id="f-senha" placeholder="••••••••" autocomplete="current-password" />
            </div>
            <div id="auth-error" class="auth-error" style="display:none"></div>
            <button type="submit" class="btn-primary btn-full" id="auth-submit">
              ${this._mode === "login" ? "Entrar" : "Criar conta"}
            </button>
          </form>
        </div>
      `;

      // Tab switch
      el.querySelectorAll(".auth-tab").forEach(tab => {
        tab.addEventListener("click", () => {
          this._mode = tab.dataset.tab;
          this.render();
        });
      });

      // Form submit
      el.querySelector("#auth-form").addEventListener("submit", async e => {
        e.preventDefault();
        const btn   = el.querySelector("#auth-submit");
        const errEl = el.querySelector("#auth-error");
        btn.disabled = true;
        btn.textContent = "Aguarde...";
        errEl.style.display = "none";

        const email = el.querySelector("#f-email").value.trim();
        const senha = el.querySelector("#f-senha").value;

        try {
          if (this._mode === "login") {
            await AuthService.login(email, senha);
          } else {
            const username = el.querySelector("#f-username").value.trim();
            if (!username || username.length < 3) throw new Error("username-short");
            await AuthService.cadastro(email, senha, username);
          }
        } catch (err) {
          errEl.style.display = "block";
          errEl.textContent = this._parseError(err.message || err.code);
          btn.disabled = false;
          btn.textContent = this._mode === "login" ? "Entrar" : "Criar conta";
        }
      });
    },

    _parseError(code) {
      const map = {
        "auth/user-not-found":      "E-mail não encontrado.",
        "auth/wrong-password":      "Senha incorreta.",
        "auth/email-already-in-use":"E-mail já cadastrado.",
        "auth/weak-password":       "Senha fraca. Mínimo 6 caracteres.",
        "auth/invalid-email":       "E-mail inválido.",
        "username-taken":           "Nome de usuário já em uso.",
        "username-short":           "Username deve ter pelo menos 3 caracteres.",
        "auth/too-many-requests":   "Muitas tentativas. Tente mais tarde.",
      };
      return map[code] || "Erro ao processar. Tente novamente.";
    },
  },

  // ─────────────────────────────────────────────
  // ÁLBUM
  // ─────────────────────────────────────────────
  album: {
    _filtroGrupo: "todos",
    _filtroStatus: "todos",
    _busca: "",

    render(params = {}) {
      if (params.grupo) this._filtroGrupo = params.grupo;
      const el = document.getElementById("view-album");
      el.innerHTML = this._buildHTML();
      this._bindEvents(el);
      this._renderCards(el);
    },

    _buildHTML() {
      const grupos = ["todos", ...COPA2026_DATA.grupos.map(g => `Grupo ${g.id}`), "Especiais"];
      const status = [
        { val: "todos",    label: "Todas" },
        { val: "tenho",    label: "Tenho" },
        { val: "falta",    label: "Faltando" },
        { val: "repetida", label: "Repetidas" },
      ];
      const stats = StickerService.calcStats(App.stickerData, 980);

      return `
        <div class="album-header">
          <div class="album-progress-bar">
            <div class="progress-fill" style="width:${stats.pct}%"></div>
          </div>
          <div class="album-stats-row">
            <span class="stat-chip tenho">${stats.tenho} tenho</span>
            <span class="stat-chip falta">${stats.falta} faltando</span>
            <span class="stat-chip repetida">${stats.repetida} repetidas</span>
            <span class="stat-chip pct">${stats.pct}%</span>
          </div>
        </div>

        <div class="album-filters">
          <div class="search-wrap">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input type="text" id="busca-input" placeholder="Buscar figurinha..." value="${this._busca}" />
          </div>
          <div class="filter-scroll">
            <div class="filter-chips" id="filter-grupo">
              ${grupos.map(g => `<button class="chip ${this._filtroGrupo === g ? "active" : ""}" data-grupo="${g}">${g === "todos" ? "Todos os grupos" : g}</button>`).join("")}
            </div>
          </div>
          <div class="filter-chips" id="filter-status">
            ${status.map(s => `<button class="chip ${this._filtroStatus === s.val ? "active" : ""}" data-status="${s.val}">${s.label}</button>`).join("")}
          </div>
        </div>

        <div class="album-content" id="album-content"></div>
      `;
    },

    _bindEvents(el) {
      // Busca
      el.querySelector("#busca-input").addEventListener("input", e => {
        this._busca = e.target.value.toLowerCase();
        this._renderCards(el);
      });

      // Filtro grupo
      el.querySelector("#filter-grupo").addEventListener("click", e => {
        const btn = e.target.closest(".chip");
        if (!btn) return;
        this._filtroGrupo = btn.dataset.grupo;
        el.querySelectorAll("#filter-grupo .chip").forEach(c => c.classList.remove("active"));
        btn.classList.add("active");
        this._renderCards(el);
      });

      // Filtro status
      el.querySelector("#filter-status").addEventListener("click", e => {
        const btn = e.target.closest(".chip");
        if (!btn) return;
        this._filtroStatus = btn.dataset.status;
        el.querySelectorAll("#filter-status .chip").forEach(c => c.classList.remove("active"));
        btn.classList.add("active");
        this._renderCards(el);
      });

      // Sticker click (delegação)
      el.querySelector("#album-content").addEventListener("click", async e => {
        const btn = e.target.closest(".sticker-btn");
        if (!btn) return;
        const num    = btn.closest(".sticker-card").dataset.num;
        const status = btn.dataset.action;
        btn.disabled = true;
        try {
          await StickerService.set(App.user.uid, num, status);
        } catch(err) {
          console.error(err);
        }
        btn.disabled = false;
      });

      // Atualiza quando stickers mudam
      EventBus.on("stickers:updated", () => this._renderCards(el));
    },

    _renderCards(el) {
      const content = el.querySelector("#album-content");
      if (!content) return;

      const data = App.stickerData;
      const grupos = this._getGruposFiltrados();

      let html = "";
      grupos.forEach(g => {
        const figs = this._getFigurinhasFiltradas(g.figurinhas, data);
        if (figs.length === 0) return;

        html += `
          <div class="grupo-section">
            <div class="grupo-header">
              <span class="grupo-badge">${g.badge}</span>
              <h3>${g.nome}</h3>
              <span class="grupo-count">${figs.filter(f => (data.tenho||{})[f.num]).length}/${figs.length}</span>
            </div>
            <div class="stickers-grid">
              ${figs.map(f => this._renderSticker(f, data)).join("")}
            </div>
          </div>
        `;
      });

      if (!html) html = `<div class="empty-state"><span>🔍</span><p>Nenhuma figurinha encontrada.</p></div>`;

      content.innerHTML = html;

      // Update progress bar e stats
      const stats = StickerService.calcStats(data, 980);
      const bar = el.querySelector(".progress-fill");
      if (bar) bar.style.width = `${stats.pct}%`;
      const chips = el.querySelectorAll(".stat-chip");
      if (chips[0]) chips[0].textContent = `${stats.tenho} tenho`;
      if (chips[1]) chips[1].textContent = `${stats.falta} faltando`;
      if (chips[2]) chips[2].textContent = `${stats.repetida} repetidas`;
      if (chips[3]) chips[3].textContent = `${stats.pct}%`;
    },

    _renderSticker(f, data) {
      const tenho    = (data.tenho    || {})[f.num];
      const repetida = (data.repetidas|| {})[f.num];
      let statusClass = "falta";
      if (repetida) statusClass = "repetida";
      else if (tenho) statusClass = "tenho";

      return `
        <div class="sticker-card ${statusClass}" data-num="${f.num}">
          <span class="sticker-num">${f.num}</span>
          <div class="sticker-actions">
            <button class="sticker-btn ${statusClass === "tenho" && !repetida ? "active" : ""}" data-action="tenho" title="Tenho">✓</button>
            <button class="sticker-btn ${statusClass === "repetida" ? "active" : ""}" data-action="repetida" title="Repetida">+1</button>
            <button class="sticker-btn ${statusClass === "falta" ? "active" : ""}" data-action="falta" title="Falta">✗</button>
          </div>
        </div>
      `;
    },

    _getGruposFiltrados() {
      const grupos = [];

      // Especiais sempre primeiro
      if (this._filtroGrupo === "todos" || this._filtroGrupo === "Especiais") {
        grupos.push({
          nome: "Página Inicial",
          badge: "🏆",
          figurinhas: COPA2026_DATA.paginaInicial.figurinhas,
        });
      }

      if (this._filtroGrupo === "todos" || this._filtroGrupo === "Especiais") {
        COPA2026_DATA.grupos.forEach(g => {
          g.selecoes.forEach(s => {
            if (this._filtroGrupo !== "todos" && this._filtroGrupo !== `Grupo ${g.id}`) return;
            grupos.push({
              nome: `${s.nome} — Grupo ${g.id}`,
              badge: `${g.id}`,
              figurinhas: Array.from({ length: 20 }, (_, i) => ({
                num: `${s.code}${i + 1}`,
                label: `${s.code} ${i + 1}`,
              })),
            });
          });
        });

        grupos.push({
          nome: "FIFA WC History",
          badge: "📖",
          figurinhas: COPA2026_DATA.history.figurinhas,
        });
        grupos.push({
          nome: "Figurinhas Coca-Cola",
          badge: "🥤",
          figurinhas: COPA2026_DATA.cocaCola.figurinhas,
        });
      } else {
        const gId = this._filtroGrupo.replace("Grupo ", "");
        const g = COPA2026_DATA.grupos.find(g => g.id === gId);
        if (g) {
          g.selecoes.forEach(s => {
            grupos.push({
              nome: `${s.nome} — Grupo ${g.id}`,
              badge: `${g.id}`,
              figurinhas: Array.from({ length: 20 }, (_, i) => ({
                num: `${s.code}${i + 1}`,
                label: `${s.code} ${i + 1}`,
              })),
            });
          });
        }
      }

      return grupos;
    },

    _getFigurinhasFiltradas(figs, data) {
      return figs.filter(f => {
        const tenho    = (data.tenho    || {})[f.num];
        const repetida = (data.repetidas|| {})[f.num];

        if (this._filtroStatus === "tenho"    && (!tenho || repetida)) return false;
        if (this._filtroStatus === "falta"    && tenho)  return false;
        if (this._filtroStatus === "repetida" && !repetida) return false;
        if (this._busca && !f.num.toLowerCase().includes(this._busca)) return false;

        return true;
      });
    },
  },

  // ─────────────────────────────────────────────
  // STATS
  // ─────────────────────────────────────────────
  stats: {
    render() {
      const el    = document.getElementById("view-stats");
      const data  = App.stickerData;
      const stats = StickerService.calcStats(data, 980);

      const gruposStats = COPA2026_DATA.grupos.map(g => {
        const total = g.selecoes.length * 20;
        const tenho = g.selecoes.reduce((acc, s) => {
          for (let i = 1; i <= 20; i++) {
            if ((data.tenho || {})[`${s.code}${i}`]) acc++;
          }
          return acc;
        }, 0);
        return { id: g.id, tenho, total, pct: Math.round((tenho / total) * 100) };
      });

      el.innerHTML = `
        <div class="stats-page">
          <div class="stats-hero">
            <div class="stats-circle">
              <svg viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="8"/>
                <circle cx="60" cy="60" r="52" fill="none" stroke="#F5C518" stroke-width="8"
                  stroke-dasharray="${Math.round(stats.pct * 3.267)} 326.7"
                  stroke-dashoffset="81.675"
                  stroke-linecap="round"/>
              </svg>
              <div class="stats-pct">${stats.pct}%</div>
            </div>
            <div class="stats-hero-info">
              <h2>Seu Álbum</h2>
              <p>${stats.tenho} de 980 figurinhas</p>
            </div>
          </div>

          <div class="stats-cards">
            <div class="stat-card tenho">
              <div class="stat-icon">✅</div>
              <div class="stat-val">${stats.tenho}</div>
              <div class="stat-lbl">Tenho</div>
            </div>
            <div class="stat-card falta">
              <div class="stat-icon">🔍</div>
              <div class="stat-val">${stats.falta}</div>
              <div class="stat-lbl">Faltando</div>
            </div>
            <div class="stat-card repetida">
              <div class="stat-icon">🔄</div>
              <div class="stat-val">${stats.repetida}</div>
              <div class="stat-lbl">Repetidas</div>
            </div>
          </div>

          <div class="stats-grupos">
            <h3>Progresso por Grupo</h3>
            ${gruposStats.map(g => `
              <div class="grupo-progress-item" onclick="App.navigate('album',{grupo:'Grupo ${g.id}'})">
                <div class="gp-header">
                  <span class="gp-badge">${g.id}</span>
                  <span class="gp-label">Grupo ${g.id}</span>
                  <span class="gp-count">${g.tenho}/${g.total}</span>
                </div>
                <div class="gp-bar">
                  <div class="gp-fill" style="width:${g.pct}%"></div>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      `;
    },
  },

  // ─────────────────────────────────────────────
  // AMIGOS
  // ─────────────────────────────────────────────
  amigos: {
    _busca: "",

    render() {
      const el = document.getElementById("view-amigos");
      el.innerHTML = `
        <div class="amigos-page">
          <div class="section-header">
            <h2>Amigos</h2>
          </div>

          <div class="friend-search-box">
            <input type="text" id="friend-search" placeholder="Buscar por @username..." />
            <button class="btn-primary" id="btn-buscar-amigo">Buscar</button>
          </div>
          <div id="friend-search-result"></div>

          <div id="pedidos-section"></div>
          <div id="amigos-list"></div>
        </div>
      `;

      this._bindEvents(el);
      this._renderPedidos(el);
      this._renderAmigos(el);

      EventBus.on("user:updated", () => {
        this._renderPedidos(el);
        this._renderAmigos(el);
      });
    },

    _bindEvents(el) {
      el.querySelector("#btn-buscar-amigo").addEventListener("click", () => this._buscarAmigo(el));
      el.querySelector("#friend-search").addEventListener("keypress", e => {
        if (e.key === "Enter") this._buscarAmigo(el);
      });
    },

    async _buscarAmigo(el) {
      const input    = el.querySelector("#friend-search");
      const resultEl = el.querySelector("#friend-search-result");
      const username = input.value.trim().replace("@", "");
      if (!username) return;

      resultEl.innerHTML = `<p class="loading-text">Buscando...</p>`;
      const user = await FriendService.buscarPorUsername(username);

      if (!user) {
        resultEl.innerHTML = `<div class="friend-result not-found"><p>Usuário @${username} não encontrado.</p></div>`;
        return;
      }

      if (user.uid === App.user.uid) {
        resultEl.innerHTML = `<div class="friend-result"><p>Esse é você! 😄</p></div>`;
        return;
      }

      const jaAmigo   = (App.userData?.friends || []).includes(user.uid);
      const pedidoEnv = (user.friendRequests || []).includes(App.user.uid);

      resultEl.innerHTML = `
        <div class="friend-result">
          <div class="friend-avatar">${user.displayName[0].toUpperCase()}</div>
          <div class="friend-info">
            <strong>@${user.displayName}</strong>
          </div>
          <div class="friend-actions">
            ${jaAmigo
              ? `<span class="badge-amigo">✓ Amigo</span>`
              : pedidoEnv
              ? `<span class="badge-pendente">Pedido enviado</span>`
              : `<button class="btn-secondary" id="btn-add-friend" data-uid="${user.uid}">Adicionar</button>`
            }
          </div>
        </div>
      `;

      const btnAdd = resultEl.querySelector("#btn-add-friend");
      if (btnAdd) {
        btnAdd.addEventListener("click", async () => {
          btnAdd.disabled = true;
          btnAdd.textContent = "Enviando...";
          await FriendService.enviarPedido(App.user.uid, user.uid);
          btnAdd.textContent = "Pedido enviado!";
        });
      }
    },

    async _renderPedidos(el) {
      const pedidos = App.userData?.friendRequests || [];
      const section = el.querySelector("#pedidos-section");
      if (!section) return;

      if (pedidos.length === 0) {
        section.innerHTML = "";
        return;
      }

      const usuarios = await FriendService.getAmigos(pedidos);
      section.innerHTML = `
        <div class="subsection">
          <h3>Pedidos recebidos <span class="badge-count">${pedidos.length}</span></h3>
          <div class="friend-list">
            ${usuarios.map(u => `
              <div class="friend-item" data-uid="${u.uid}">
                <div class="friend-avatar">${u.displayName[0].toUpperCase()}</div>
                <div class="friend-info"><strong>@${u.displayName}</strong></div>
                <div class="friend-actions">
                  <button class="btn-primary btn-sm btn-aceitar" data-uid="${u.uid}">Aceitar</button>
                  <button class="btn-ghost btn-sm btn-recusar" data-uid="${u.uid}">Recusar</button>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      `;

      section.querySelectorAll(".btn-aceitar").forEach(btn => {
        btn.addEventListener("click", async () => {
          await FriendService.aceitarPedido(App.user.uid, btn.dataset.uid);
        });
      });
      section.querySelectorAll(".btn-recusar").forEach(btn => {
        btn.addEventListener("click", async () => {
          await FriendService.recusarPedido(App.user.uid, btn.dataset.uid);
        });
      });
    },

    async _renderAmigos(el) {
      const amigosUids = App.userData?.friends || [];
      const listEl     = el.querySelector("#amigos-list");
      if (!listEl) return;

      if (amigosUids.length === 0) {
        listEl.innerHTML = `
          <div class="empty-state">
            <span>👥</span>
            <p>Nenhum amigo ainda.<br>Busque pelo @username para adicionar.</p>
          </div>
        `;
        return;
      }

      const amigos = await FriendService.getAmigos(amigosUids);
      listEl.innerHTML = `
        <div class="subsection">
          <h3>Meus amigos <span class="badge-count">${amigos.length}</span></h3>
          <div class="friend-list">
            ${amigos.map(a => `
              <div class="friend-item" data-uid="${a.uid}">
                <div class="friend-avatar">${a.displayName[0].toUpperCase()}</div>
                <div class="friend-info">
                  <strong>@${a.displayName}</strong>
                </div>
                <div class="friend-actions">
                  <button class="btn-secondary btn-sm btn-trocas" data-uid="${a.uid}" data-name="${a.displayName}">Ver trocas</button>
                  <button class="btn-ghost btn-sm btn-remover" data-uid="${a.uid}">✕</button>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      `;

      listEl.querySelectorAll(".btn-trocas").forEach(btn => {
        btn.addEventListener("click", () => {
          App.navigate("trocas", { friendUid: btn.dataset.uid, friendName: btn.dataset.name });
        });
      });
      listEl.querySelectorAll(".btn-remover").forEach(btn => {
        btn.addEventListener("click", async () => {
          if (!confirm("Remover esse amigo?")) return;
          await FriendService.removerAmigo(App.user.uid, btn.dataset.uid);
        });
      });
    },
  },

  // ─────────────────────────────────────────────
  // TROCAS
  // ─────────────────────────────────────────────
  trocas: {
    async render(params = {}) {
      const el = document.getElementById("view-trocas");
      const { friendUid, friendName } = params;

      el.innerHTML = `
        <div class="trocas-page">
          <button class="btn-back" onclick="App.navigate('amigos')">← Voltar</button>
          <h2>Trocas com <span>@${friendName || "amigo"}</span></h2>
          <div id="trocas-content"><p class="loading-text">Calculando...</p></div>
        </div>
      `;

      if (!friendUid) return;

      const [minhaData, amigoData] = await Promise.all([
        Promise.resolve(App.stickerData),
        FriendService.getFigurinhasAmigo(friendUid),
      ]);

      const euPossoOferecer = Object.keys(minhaData.repetidas || {});
      const amigoOferece    = FriendService.calcTrocasPossiveis(minhaData, amigoData);

      const allFigs = getAllFigurinhas();
      const mapFigs = {};
      allFigs.forEach(f => { mapFigs[f.num] = f; });

      el.querySelector("#trocas-content").innerHTML = `
        <div class="trocas-summary">
          <div class="trocas-card">
            <div class="trocas-icon">🎁</div>
            <div class="trocas-num">${amigoOferece.length}</div>
            <div class="trocas-lbl">@${friendName} pode te dar</div>
          </div>
          <div class="trocas-card">
            <div class="trocas-icon">🔄</div>
            <div class="trocas-num">${euPossoOferecer.length}</div>
            <div class="trocas-lbl">Você pode oferecer</div>
          </div>
        </div>

        <div class="trocas-section">
          <h3>@${friendName} tem e você precisa (${amigoOferece.length})</h3>
          ${amigoOferece.length > 0
            ? `<div class="trocas-chips">${amigoOferece.map(n => `<span class="troca-chip green">${n}</span>`).join("")}</div>`
            : `<p class="empty-mini">Nenhuma troca possível no momento.</p>`}
        </div>

        <div class="trocas-section">
          <h3>Suas repetidas para oferecer (${euPossoOferecer.length})</h3>
          ${euPossoOferecer.length > 0
            ? `<div class="trocas-chips">${euPossoOferecer.map(n => `<span class="troca-chip blue">${n}</span>`).join("")}</div>`
            : `<p class="empty-mini">Você não tem repetidas ainda.</p>`}
        </div>
      `;
    },
  },

  // ─────────────────────────────────────────────
  // PERFIL
  // ─────────────────────────────────────────────
  perfil: {
    render() {
      const el    = document.getElementById("view-perfil");
      const u     = App.userData;
      const stats = StickerService.calcStats(App.stickerData, 980);

      el.innerHTML = `
        <div class="perfil-page">
          <div class="perfil-hero">
            <div class="perfil-avatar">${(u?.displayName || "U")[0].toUpperCase()}</div>
            <h2>${u?.displayName || "—"}</h2>
            <p class="perfil-username">@${u?.username || "—"}</p>
          </div>

          <div class="perfil-stats">
            <div class="ps-item">
              <div class="ps-val">${stats.tenho}</div>
              <div class="ps-lbl">Figurinhas</div>
            </div>
            <div class="ps-item">
              <div class="ps-val">${stats.pct}%</div>
              <div class="ps-lbl">Completo</div>
            </div>
            <div class="ps-item">
              <div class="ps-val">${(u?.friends || []).length}</div>
              <div class="ps-lbl">Amigos</div>
            </div>
          </div>

          <div class="perfil-code">
            <p>Seu código para adicionar amigos:</p>
            <div class="code-box" id="code-box">@${u?.username || "—"}</div>
            <button class="btn-ghost" onclick="Views.perfil._copiar()">📋 Copiar</button>
          </div>

          <button class="btn-danger" id="btn-logout">Sair da conta</button>
        </div>
      `;

      el.querySelector("#btn-logout").addEventListener("click", async () => {
        await AuthService.logout();
      });
    },

    _copiar() {
      const txt = document.querySelector("#code-box")?.textContent;
      if (txt) {
        navigator.clipboard.writeText(txt).then(() => {
          Toast.show("Username copiado!");
        });
      }
    },
  },
};

window.Views = Views;

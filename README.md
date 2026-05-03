# ⚽ Copa 2026 — Álbum de Figurinhas

Controle completo do álbum Panini da Copa do Mundo 2026, com sistema de amigos e trocas.

---

## Funcionalidades

- ✅ **980 figurinhas** mapeadas (todos os grupos, seleções, especiais e Coca-Cola)
- 📊 **Dashboard de stats** com progresso por grupo
- 👥 **Sistema de amigos** por @username
- 🔄 **Trocas inteligentes** — veja o que seu amigo tem e você precisa
- 🔐 **Firebase Auth + Firestore** — dados salvos por usuário
- 📱 **Mobile-first**, funciona perfeitamente no celular

---

## Configurar Firebase

1. Acesse [console.firebase.google.com](https://console.firebase.google.com)
2. Crie um projeto e ative **Authentication** (e-mail/senha) e **Firestore**
3. Abra `js/services/firebase.js` e substitua o objeto `firebaseConfig`:

```js
const firebaseConfig = {
  apiKey:            "SUA_API_KEY",
  authDomain:        "SEU_PROJETO.firebaseapp.com",
  projectId:         "SEU_PROJETO",
  storageBucket:     "SEU_PROJETO.appspot.com",
  messagingSenderId: "SEU_SENDER_ID",
  appId:             "SEU_APP_ID",
};
```

### Regras do Firestore (cole no console Firebase → Firestore → Regras)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == uid;
    }
    match /usernames/{username} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
    }
    match /stickers/{uid} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == uid;
    }
  }
}
```

---

## Como rodar

Basta abrir `index.html` no navegador (ou servir via servidor local):

```bash
# Opção 1 — abrir direto
open index.html

# Opção 2 — servidor local (Python)
python3 -m http.server 3000
# Acesse http://localhost:3000

# Opção 3 — Node.js
npx serve .
```

---

## Estrutura de pastas

```
copa2026-tracker/
├── index.html
├── css/
│   ├── base.css         # Variáveis, reset, tipografia
│   ├── layout.css       # Shell, header, nav, views
│   └── components.css   # Todos os componentes
├── js/
│   ├── data.js          # Dados das 980 figurinhas
│   ├── app.js           # Controller principal + roteamento
│   ├── views.js         # Todas as telas
│   ├── services/
│   │   └── firebase.js  # Auth + Firestore services
│   └── utils/
│       └── toast.js     # Notificações
└── README.md
```

---

## Stack

- **HTML/CSS/JS puro** — sem frameworks, sem bundler
- **Firebase 9 (compat)** — Auth + Firestore
- **Google Fonts** — Barlow Condensed + Nunito

---

Feito com ⚽ para a maior Copa do Mundo da história.

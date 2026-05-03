// ============================================================
// FIGURINHAS COPA 2026 — Dados completos extraídos do álbum
// Fonte: Tabela Mundo das Figurinhas / Panini oficial
// ============================================================

const COPA2026_DATA = {
  meta: {
    total: 980,
    especiais: 68,
    grupos: 12,
    selecoes: 48,
  },

  // Página inicial: FWC 00 (figurinha 00) + numerações 1-8 da capa/intro
  paginaInicial: {
    label: "Página Inicial",
    code: "FWC",
    figurinhas: [
      { num: "FWC00", label: "FWC 00 — Introdução" },
      { num: "FWC1",  label: "FWC 1" },
      { num: "FWC2",  label: "FWC 2" },
      { num: "FWC3",  label: "FWC 3" },
      { num: "FWC4",  label: "FWC 4" },
      { num: "FWC5",  label: "FWC 5" },
      { num: "FWC6",  label: "FWC 6" },
      { num: "FWC7",  label: "FWC 7" },
      { num: "FWC8",  label: "FWC 8" },
    ],
  },

  // FIFA World Cup History
  history: {
    label: "FIFA World Cup History",
    code: "FWC",
    figurinhas: [
      { num: "FWC9",  label: "History 9" },
      { num: "FWC10", label: "History 10" },
      { num: "FWC11", label: "History 11" },
      { num: "FWC12", label: "History 12" },
      { num: "FWC13", label: "History 13" },
      { num: "FWC14", label: "History 14" },
      { num: "FWC15", label: "History 15" },
      { num: "FWC16", label: "History 16" },
      { num: "FWC17", label: "History 17" },
      { num: "FWC18", label: "History 18" },
      { num: "FWC19", label: "History 19" },
    ],
  },

  // Figurinhas Coca-Cola (CC1 a CC14)
  cocaCola: {
    label: "Figurinhas da Coca-Cola",
    code: "CC",
    figurinhas: Array.from({ length: 14 }, (_, i) => ({
      num: `CC${i + 1}`,
      label: `Coca-Cola CC${i + 1}`,
      especial: true,
    })),
  },

  grupos: [
    {
      id: "A",
      selecoes: [
        { nome: "México",         code: "MEX", numInicio: 1 },
        { nome: "África do Sul",  code: "RSA", numInicio: 1 },
        { nome: "Coreia do Sul",  code: "KOR", numInicio: 1 },
        { nome: "Rep. Tcheca",    code: "CZE", numInicio: 1 },
      ],
    },
    {
      id: "B",
      selecoes: [
        { nome: "Canadá",  code: "CAN", numInicio: 1 },
        { nome: "Bósnia",  code: "BIH", numInicio: 1 },
        { nome: "Catar",   code: "QAT", numInicio: 1 },
        { nome: "Suíça",   code: "SUI", numInicio: 1 },
      ],
    },
    {
      id: "C",
      selecoes: [
        { nome: "Brasil",   code: "BRA", numInicio: 1 },
        { nome: "Marrocos", code: "MAR", numInicio: 1 },
        { nome: "Haiti",    code: "HAI", numInicio: 1 },
        { nome: "Escócia",  code: "SCO", numInicio: 1 },
      ],
    },
    {
      id: "D",
      selecoes: [
        { nome: "Estados Unidos", code: "USA", numInicio: 1 },
        { nome: "Paraguai",       code: "PAR", numInicio: 1 },
        { nome: "Austrália",      code: "AUS", numInicio: 1 },
        { nome: "Turquia",        code: "TUR", numInicio: 1 },
      ],
    },
    {
      id: "E",
      selecoes: [
        { nome: "Alemanha",       code: "GER", numInicio: 1 },
        { nome: "Curaçao",        code: "CUW", numInicio: 1 },
        { nome: "Costa do Marfim",code: "CIV", numInicio: 1 },
        { nome: "Equador",        code: "ECU", numInicio: 1 },
      ],
    },
    {
      id: "F",
      selecoes: [
        { nome: "Holanda", code: "NED", numInicio: 1 },
        { nome: "Japão",   code: "JPN", numInicio: 1 },
        { nome: "Suécia",  code: "SWE", numInicio: 1 },
        { nome: "Tunísia", code: "TUN", numInicio: 1 },
      ],
    },
    {
      id: "G",
      selecoes: [
        { nome: "Bélgica",      code: "BEL", numInicio: 1 },
        { nome: "Egito",        code: "EGY", numInicio: 1 },
        { nome: "Irã",          code: "IRN", numInicio: 1 },
        { nome: "Nova Zelândia",code: "NZL", numInicio: 1 },
      ],
    },
    {
      id: "H",
      selecoes: [
        { nome: "Espanha",       code: "ESP", numInicio: 1 },
        { nome: "Cabo Verde",    code: "CPV", numInicio: 1 },
        { nome: "Arábia Saudita",code: "KSA", numInicio: 1 },
        { nome: "Uruguai",       code: "URU", numInicio: 1 },
      ],
    },
    {
      id: "I",
      selecoes: [
        { nome: "França",   code: "FRA", numInicio: 1 },
        { nome: "Senegal",  code: "SEN", numInicio: 1 },
        { nome: "Iraque",   code: "IRQ", numInicio: 1 },
        { nome: "Noruega",  code: "NOR", numInicio: 1 },
      ],
    },
    {
      id: "J",
      selecoes: [
        { nome: "Argentina", code: "ARG", numInicio: 1 },
        { nome: "Argélia",   code: "ALG", numInicio: 1 },
        { nome: "Áustria",   code: "AUT", numInicio: 1 },
        { nome: "Jordânia",  code: "JOR", numInicio: 1 },
      ],
    },
    {
      id: "K",
      selecoes: [
        { nome: "Portugal",    code: "POR", numInicio: 1 },
        { nome: "Congo",       code: "COD", numInicio: 1 },
        { nome: "Uzbequistão", code: "UZB", numInicio: 1 },
        { nome: "Colômbia",    code: "COL", numInicio: 1 },
      ],
    },
    {
      id: "L",
      selecoes: [
        { nome: "Inglaterra", code: "ENG", numInicio: 1 },
        { nome: "Croácia",    code: "CRO", numInicio: 1 },
        { nome: "Gana",       code: "GHA", numInicio: 1 },
        { nome: "Panamá",     code: "PAN", numInicio: 1 },
      ],
    },
  ],
};

// Gera as figurinhas de cada seleção (1–20 padrão)
function gerarFigurinhasSel(code) {
  const figs = [];
  for (let i = 1; i <= 20; i++) {
    figs.push({ num: `${code}${i}`, label: `${code} ${i}` });
  }
  return figs;
}

// Monta lista plana de todas as figurinhas
function getAllFigurinhas() {
  const all = [];

  // Página inicial
  COPA2026_DATA.paginaInicial.figurinhas.forEach(f => all.push({ ...f, grupo: null, selecao: "Página Inicial", tipo: "especial" }));

  // Grupos e seleções
  COPA2026_DATA.grupos.forEach(g => {
    g.selecoes.forEach(s => {
      const figs = gerarFigurinhasSel(s.code);
      figs.forEach(f => all.push({ ...f, grupo: g.id, selecao: s.nome, code: s.code, tipo: "normal" }));
    });
  });

  // History
  COPA2026_DATA.history.figurinhas.forEach(f => all.push({ ...f, grupo: null, selecao: "FIFA WC History", tipo: "especial" }));

  // Coca-Cola
  COPA2026_DATA.cocaCola.figurinhas.forEach(f => all.push({ ...f, grupo: null, selecao: "Coca-Cola", tipo: "especial" }));

  return all;
}

window.COPA2026_DATA = COPA2026_DATA;
window.getAllFigurinhas = getAllFigurinhas;

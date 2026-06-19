/* =============================================================
   AgroManut — script.js
   Protótipo funcional (HTML + CSS + JS puro, sem frameworks)
   Sistema de Registro de Manutenção de Máquinas Agrícolas
   -------------------------------------------------------------
   Organização por módulos:
     1. Utils          → formatação e helpers de DOM/data
     2. Icons          → ícones SVG inline
     3. Data           → base mockada (máquinas, manutenções, eventos)
     4. State          → filtros/ordenação/paginação por tela
     5. UI Services    → toasts, modais, loading, confirmação
     6. Charts         → gráficos via Canvas API
     7. Views          → renderização de cada tela
     8. CRUD           → criar/editar/excluir/atualizar
     9. Router/Init    → navegação SPA e inicialização
   ============================================================= */
(function () {
  "use strict";

  /* Data de referência do protótipo (alinhada ao projeto: 06/2026) */
  const NOW = new Date(2026, 5, 16, 14, 30);

  /* =========================================================
     1. UTILS
     ========================================================= */
  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const pad = (n, len = 3) => String(n).padStart(len, "0");

  const fmtDate = (d) => {
    if (!d) return "—";
    const x = d instanceof Date ? d : new Date(d);
    return x.toLocaleDateString("pt-BR");
  };
  const fmtDateTime = (d) => {
    if (!d) return "—";
    const x = d instanceof Date ? d : new Date(d);
    return x.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
  };
  const fmtNum = (n) => Number(n || 0).toLocaleString("pt-BR");
  const fmtHours = (n) => fmtNum(Math.round(n)) + " h";
  const fmtMoney = (n) => "R$ " + Number(n || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const toInputDate = (d) => { const x = d ? new Date(d) : new Date(); return x.toISOString().slice(0, 10); };
  const initials = (name) => name.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("");
  const escapeHtml = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const debounce = (fn, ms = 200) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

  /* Cria um elemento a partir de string HTML */
  const elFromHTML = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };

  /* PRNG determinístico (mulberry32) → base de dados estável a cada carregamento */
  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rng = mulberry32(20260616);
  const rand = (min, max) => min + rng() * (max - min);
  const randInt = (min, max) => Math.floor(rand(min, max + 1));
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  const daysAgo = (n) => { const d = new Date(NOW); d.setDate(d.getDate() - n); return d; };

  /* =========================================================
     2. ICONS (SVG inline — sem dependências externas)
     ========================================================= */
  const ICON = {
    machine: '<svg viewBox="0 0 24 24"><path d="M20 8h-3V4H3a2 2 0 0 0-2 2v11h2a3 3 0 0 0 6 0h6a3 3 0 0 0 6 0h2v-5l-3-4zM6 18.5A1.5 1.5 0 1 1 7.5 17 1.5 1.5 0 0 1 6 18.5zm12 0A1.5 1.5 0 1 1 19.5 17 1.5 1.5 0 0 1 18 18.5zm1-6.5h-2V9.5h1.5l1.96 2.5z"/></svg>',
    wrench: '<svg viewBox="0 0 24 24"><path d="M22.7 19l-9.1-9.1a5.5 5.5 0 0 0-6.4-7.1l3.5 3.5-2.8 2.8-3.5-3.5A5.5 5.5 0 0 0 11.5 18l9.1 9.1 2-2z"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>',
    clock: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 11h-5v-2h3V7h2z"/></svg>',
    alert: '<svg viewBox="0 0 24 24"><path d="M1 21h22L12 2zm12-3h-2v-2h2zm0-4h-2v-4h2z"/></svg>',
    eye: '<svg viewBox="0 0 24 24"><path d="M12 4.5C7 4.5 2.7 7.6 1 12c1.7 4.4 6 7.5 11 7.5s9.3-3.1 11-7.5c-1.7-4.4-6-7.5-11-7.5zm0 12a4.5 4.5 0 1 1 4.5-4.5A4.5 4.5 0 0 1 12 16.5zm0-7A2.5 2.5 0 1 0 14.5 12 2.5 2.5 0 0 0 12 9.5z"/></svg>',
    edit: '<svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75z"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><path d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6zM19 4h-3.5l-1-1h-5l-1 1H5v2h14z"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6z"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>',
    download: '<svg viewBox="0 0 24 24"><path d="M19 9h-4V3H9v6H5l7 7zM5 18v2h14v-2z"/></svg>',
    pdf: '<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zm-1 7V3.5L18.5 9z"/></svg>',
    excel: '<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zm0 7V3.5L18.5 9z"/></svg>',
    report: '<svg viewBox="0 0 24 24"><path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zM9 17H7v-5h2zm4 0h-2V7h2zm4 0h-2v-8h2z"/></svg>',
    calendar: '<svg viewBox="0 0 24 24"><path d="M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 15H5V9h14z"/></svg>',
    filter: '<svg viewBox="0 0 24 24"><path d="M10 18h4v-2h-4zM3 6v2h18V6zm3 7h12v-2H6z"/></svg>',
    refresh: '<svg viewBox="0 0 24 24"><path d="M17.65 6.35A8 8 0 1 0 19.73 14h-2.08A6 6 0 1 1 12 6a5.9 5.9 0 0 1 4.2 1.8L13 11h7V4z"/></svg>',
    cog: '<svg viewBox="0 0 24 24"><path d="M19.4 13a7.8 7.8 0 0 0 0-2l2-1.6-2-3.4-2.4 1a7.6 7.6 0 0 0-1.7-1l-.4-2.5h-3.8l-.4 2.5a7.6 7.6 0 0 0-1.7 1l-2.4-1-2 3.4L4.6 11a7.8 7.8 0 0 0 0 2l-2 1.6 2 3.4 2.4-1a7.6 7.6 0 0 0 1.7 1l.4 2.5h3.8l.4-2.5a7.6 7.6 0 0 0 1.7-1l2.4 1 2-3.4zM12 15.5A3.5 3.5 0 1 1 15.5 12 3.5 3.5 0 0 1 12 15.5z"/></svg>',
    box: '<svg viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16zM12 4.15 18.5 8 12 11.85 5.5 8z"/></svg>',
    inbox: '<svg viewBox="0 0 24 24"><path d="M19 3H4.99C3.89 3 3 3.9 3 5l.01 14c0 1.1.89 2 1.99 2H19a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm0 12h-4a3 3 0 0 1-6 0H5V5h14z"/></svg>',
    money: '<svg viewBox="0 0 24 24"><path d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.2a4 4 0 0 0-3.2-3.78V3h-3v2.19c-1.95.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1H6.32C6.45 18.7 8.18 20 10 20.4V23h3v-2.6c1.96-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.95z"/></svg>',
    gauge: '<svg viewBox="0 0 24 24"><path d="M12 4a9 9 0 0 0-9 9 8.9 8.9 0 0 0 1.64 5.18A1 1 0 0 0 5.46 19h13.08a1 1 0 0 0 .82-.82A9 9 0 0 0 12 4zm0 12a2 2 0 0 1-2-2 2 2 0 0 1 .54-1.36L14 8.5l-1.27 4.6A2 2 0 0 1 12 16z"/></svg>',
    history: '<svg viewBox="0 0 24 24"><path d="M13 3a9 9 0 0 0-9 9H1l3.9 3.9.1.1L9 12H6a7 7 0 1 1 7 7 6.9 6.9 0 0 1-4.9-2L6.7 18.4A9 9 0 1 0 13 3zm-1 5v5l4.3 2.5.7-1.2-3.5-2.1V8z"/></svg>',
    user: '<svg viewBox="0 0 24 24"><path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5zm0 2c-3.3 0-10 1.7-10 5v3h20v-3c0-3.3-6.7-5-10-5z"/></svg>',
    location: '<svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 14.5 9 2.5 2.5 0 0 1 12 11.5z"/></svg>',
    chart: '<svg viewBox="0 0 24 24"><path d="M5 9.2h3V19H5zm5.6-4.2h3V19h-3zm5.6 8h3V19h-3z"/></svg>',
  };

  /* =========================================================
     3. DATA — base mockada em memória
     ========================================================= */
  const DATA = { machines: [], maintenances: [], events: [] };

  const TIPOS_MAQUINA = [
    { key: "Trator", prefix: "TRA", intervalo: 250 },
    { key: "Colheitadeira", prefix: "COL", intervalo: 200 },
    { key: "Pulverizador", prefix: "PUL", intervalo: 150 },
    { key: "Plantadeira", prefix: "PLA", intervalo: 300 },
    { key: "Retroescavadeira", prefix: "RET", intervalo: 250 },
  ];
  const MODELOS = {
    Trator: ["John Deere 6110J", "Massey Ferguson 7200", "New Holland T6.150", "Valtra BH180", "Case IH Farmall 80", "Fendt 720"],
    Colheitadeira: ["John Deere S540", "New Holland CR5.85", "Case IH Axial-Flow 4150", "Massey Ferguson 9470"],
    Pulverizador: ["Jacto Uniport 3030", "Stara Imperador 3.0", "Case IH Patriot 250", "John Deere M4030"],
    Plantadeira: ["John Deere DB40", "Stara Absoluta", "Tatu PD2335", "Massey Ferguson MF509"],
    Retroescavadeira: ["John Deere 310L", "Case 580N", "New Holland B90B"],
  };
  const FABRICANTES = { "John Deere": 1, "New Holland": 1, "Case IH": 1, "Massey Ferguson": 1, Valtra: 1, Jacto: 1, Stara: 1, Fendt: 1, Tatu: 1 };
  const SETORES = ["Plantio", "Colheita", "Pulverização", "Preparo de Solo", "Transporte", "Pátio / Oficina"];
  const RESPONSAVEIS = ["João Pereira", "Carlos Eduardo Silva", "Antônio Santos", "Marcos Oliveira", "Rafael Lima", "Bruno Costa", "Fernanda Souza", "Pedro Henrique", "José Carlos", "Luiz Fernando"];
  const ST_MAQ = ["Operacional", "Em Manutenção", "Aguardando Peça", "Parada"];
  const ST_MANUT = ["Aberta", "Em Andamento", "Aguardando Peça", "Concluída", "Cancelada"];
  const TIPOS_MANUT = ["Preventiva", "Corretiva", "Preditiva"];
  const PRIORIDADES = ["Baixa", "Média", "Alta"];

  const SERVICOS = {
    Preventiva: ["Troca de óleo do motor", "Troca de filtros (ar/óleo/combustível)", "Lubrificação geral", "Revisão programada", "Troca de óleo hidráulico", "Calibragem e rodízio de pneus"],
    Corretiva: ["Reparo no sistema hidráulico", "Substituição de embreagem", "Troca de mangueira rompida", "Reparo elétrico", "Troca de rolamento", "Conserto do sistema de freios", "Correção de vazamento de óleo"],
    Preditiva: ["Análise de óleo lubrificante", "Inspeção termográfica", "Análise de vibração", "Medição de desgaste de componentes"],
  };
  const PROBLEMAS = {
    "Troca de óleo do motor": "Horímetro atingiu o intervalo previsto para troca de óleo do motor.",
    "Troca de filtros (ar/óleo/combustível)": "Filtros saturados próximos do limite de uso recomendado.",
    "Lubrificação geral": "Pontos de graxa ressecados detectados na inspeção de rotina.",
    "Revisão programada": "Revisão preventiva agendada conforme plano de manutenção.",
    "Troca de óleo hidráulico": "Óleo hidráulico no fim da vida útil estimada.",
    "Calibragem e rodízio de pneus": "Desgaste irregular dos pneus observado pelo operador.",
    "Reparo no sistema hidráulico": "Perda de força no levante hidráulico durante a operação.",
    "Substituição de embreagem": "Embreagem patinando ao engatar marchas sob carga.",
    "Troca de mangueira rompida": "Mangueira hidráulica rompida com vazamento de óleo.",
    "Reparo elétrico": "Painel apresentando falhas intermitentes e luzes de alerta.",
    "Troca de rolamento": "Ruído anormal e folga detectados no rolamento.",
    "Conserto do sistema de freios": "Freio com baixa eficiência relatado pelo operador.",
    "Correção de vazamento de óleo": "Vazamento de óleo identificado sob o motor.",
    "Análise de óleo lubrificante": "Coleta de amostra de óleo para análise laboratorial preditiva.",
    "Inspeção termográfica": "Inspeção termográfica de componentes elétricos e rolamentos.",
    "Análise de vibração": "Monitoramento de vibração para detecção precoce de falhas.",
    "Medição de desgaste de componentes": "Medição preditiva do desgaste de componentes críticos.",
  };
  const SOLUCOES = {
    Preventiva: ["Serviço preventivo executado e horímetro registrado. Máquina liberada.", "Itens substituídos conforme especificação do fabricante. Próxima revisão programada.", "Manutenção preventiva concluída sem ocorrências."],
    Corretiva: ["Componente substituído e sistema testado em operação. Falha corrigida.", "Reparo concluído, máquina retornou à operação normal.", "Peça defeituosa trocada e funcionamento normalizado."],
    Preditiva: ["Análise concluída sem anomalias relevantes. Recomendado novo acompanhamento.", "Relatório preditivo emitido; tendência de desgaste dentro do esperado.", "Inspeção realizada; gerado alerta preventivo para acompanhamento."],
  };

  const FABRICANTE_KEYS = Object.keys(FABRICANTES);

  /* Gera a base inicial: 24 máquinas, ~60 manutenções e eventos de histórico */
  function generateData() {
    const fabricanteDoModelo = (modelo) => FABRICANTE_KEYS.find((f) => modelo.startsWith(f)) || pick(FABRICANTE_KEYS);
    const typeCount = {};

    // ---- Máquinas ----
    const TOTAL_MAQ = 24;
    for (let i = 0; i < TOTAL_MAQ; i++) {
      const tipo = i < 10 ? TIPOS_MAQUINA[0] : pick(TIPOS_MAQUINA); // mais tratores
      typeCount[tipo.prefix] = (typeCount[tipo.prefix] || 0) + 1;
      const modelo = pick(MODELOS[tipo.key]);
      const horimetro = randInt(600, 9800);
      const intervalo = tipo.intervalo;
      const horasDesde = Math.round(intervalo * rand(0.05, 1.25)); // alguns vencidos
      const ultima = Math.max(0, horimetro - horasDesde);
      DATA.machines.push({
        id: tipo.prefix + "-" + pad(typeCount[tipo.prefix]),
        nome: tipo.key + " " + modelo.split(" ").slice(-1)[0],
        tipo: tipo.key,
        modelo,
        fabricante: fabricanteDoModelo(modelo),
        setor: pick(SETORES),
        dataAquisicao: daysAgo(randInt(120, 2200)),
        horimetro,
        intervalo,
        horimetroUltimaManut: ultima,
        status: "Operacional",
        observacoes: rng() > 0.6 ? "Máquina em uso regular na safra atual." : "",
      });
    }

    // ---- Manutenções ----
    const TOTAL_MANUT = 60;
    const statusPool = [];
    const fill = (st, n) => { for (let k = 0; k < n; k++) statusPool.push(st); };
    fill("Concluída", 34); fill("Em Andamento", 8); fill("Aberta", 7); fill("Aguardando Peça", 6); fill("Cancelada", 5);

    for (let i = 0; i < TOTAL_MANUT; i++) {
      const maquina = pick(DATA.machines);
      const tipo = rng() < 0.5 ? "Preventiva" : rng() < 0.65 ? "Corretiva" : "Preditiva";
      const servico = pick(SERVICOS[tipo]);
      const status = statusPool[i] || pick(ST_MANUT);
      const abertura = daysAgo(randInt(1, 240));
      const prevista = new Date(abertura); prevista.setDate(prevista.getDate() + randInt(2, 12));
      const responsavel = pick(RESPONSAVEIS);
      const prioridade = tipo === "Corretiva" ? pick(["Média", "Alta", "Alta"]) : pick(PRIORIDADES);
      const custoBase = tipo === "Corretiva" ? rand(900, 6800) : tipo === "Preditiva" ? rand(180, 750) : rand(220, 1500);
      const concluida = status === "Concluída";
      let encerramento = null;
      if (concluida) {
        encerramento = new Date(prevista); encerramento.setDate(encerramento.getDate() + randInt(-2, 4));
        if (encerramento > NOW) encerramento = new Date(NOW);
      }
      DATA.maintenances.push({
        id: "MNT-2026-" + pad(i + 1, 4),
        maquinaId: maquina.id,
        tipo,
        servico,
        dataAbertura: abertura,
        dataPrevista: prevista,
        dataEncerramento: encerramento,
        responsavel,
        prioridade,
        horimetro: Math.max(0, maquina.horimetro - randInt(0, 400)),
        descricaoProblema: PROBLEMAS[servico] || "Manutenção registrada pelo responsável.",
        solucaoAplicada: concluida ? pick(SOLUCOES[tipo]) : "",
        custo: concluida || status === "Em Andamento" ? Math.round(custoBase) : Math.round(custoBase * 0.4),
        status,
      });
    }

    // ---- Reconcilia status das máquinas com manutenções abertas ----
    DATA.machines.forEach((m) => {
      const abertas = DATA.maintenances.filter((x) => x.maquinaId === m.id && !["Concluída", "Cancelada"].includes(x.status));
      if (!abertas.length) return;
      if (abertas.some((x) => x.status === "Em Andamento")) m.status = "Em Manutenção";
      else if (abertas.some((x) => x.status === "Aguardando Peça")) m.status = "Aguardando Peça";
      else if (abertas.some((x) => x.tipo === "Corretiva" && x.prioridade === "Alta")) m.status = "Parada";
      else m.status = "Em Manutenção";
    });

    // ---- Eventos de histórico ----
    DATA.maintenances.forEach((mt) => {
      const maq = machineById(mt.maquinaId);
      addEvent("manut_aberta", mt.dataAbertura, mt.responsavel, mt, maq);
      if (mt.status === "Em Andamento") addEvent("status_alterado", addH(mt.dataAbertura, 26), mt.responsavel, mt, maq, "Em Andamento");
      if (mt.status === "Aguardando Peça") addEvent("status_alterado", addH(mt.dataAbertura, 20), mt.responsavel, mt, maq, "Aguardando Peça");
      if (mt.status === "Concluída" && mt.dataEncerramento) addEvent("manut_concluida", mt.dataEncerramento, mt.responsavel, mt, maq);
      if (mt.status === "Cancelada") addEvent("manut_cancelada", addH(mt.dataAbertura, 30), mt.responsavel, mt, maq);
    });
    // Atualizações de horímetro recentes (dão "vida" ao histórico)
    for (let i = 0; i < 6; i++) {
      const maq = pick(DATA.machines);
      addEvent("horimetro", addH(NOW, -randInt(2, 60)), pick(RESPONSAVEIS), null, maq);
    }
    DATA.events.sort((a, b) => b.datetime - a.datetime);
  }

  const addH = (d, h) => { const x = new Date(d); x.setHours(x.getHours() + h); return x; };
  let _evtId = 1;
  function addEvent(tipo, datetime, user, mt, maq, extra) {
    DATA.events.push({ id: _evtId++, tipo, datetime: new Date(datetime), user, maintenanceId: mt ? mt.id : null, maquinaId: maq ? maq.id : null, extra });
  }

  /* Helpers de acesso */
  const machineById = (id) => DATA.machines.find((m) => m.id === id);
  const maintById = (id) => DATA.maintenances.find((m) => m.id === id);
  const maintPct = (m) => {
    const desde = m.horimetro - m.horimetroUltimaManut;
    return Math.max(0, (desde / m.intervalo) * 100);
  };
  const horasRestantes = (m) => (m.horimetroUltimaManut + m.intervalo) - m.horimetro;

  /* =========================================================
     4. STATE — filtros / ordenação / paginação por tela
     ========================================================= */
  const ui = {
    route: "dashboard",
    maquinas: { search: "", setor: "", tipo: "", status: "", sortKey: "id", sortDir: "asc", page: 1, perPage: 8 },
    manutencoes: { search: "", tipo: "", status: "", sortKey: "dataAbertura", sortDir: "desc", page: 1, perPage: 8 },
    historico: { filter: "", search: "", limit: 40 },
  };

  /* =========================================================
     5. UI SERVICES — toasts, loading, modais, confirmação
     ========================================================= */
  const Toast = {
    show(type, title, msg) {
      const root = $("#toast-root");
      const icons = { success: ICON.check, error: ICON.alert, warning: ICON.alert, info: ICON.inbox };
      const t = elFromHTML(`
        <div class="toast toast--${type}" role="alert">
          <span class="toast__icon">${icons[type] || icons.info}</span>
          <div>
            <div class="toast__title">${escapeHtml(title)}</div>
            ${msg ? `<div class="toast__msg">${escapeHtml(msg)}</div>` : ""}
          </div>
          <button class="toast__close" aria-label="Fechar">${ICON.close}</button>
        </div>`);
      root.appendChild(t);
      const remove = () => { t.classList.add("out"); setTimeout(() => t.remove(), 280); };
      t.querySelector(".toast__close").addEventListener("click", remove);
      setTimeout(remove, 4200);
    },
    success(t, m) { this.show("success", t, m); },
    error(t, m) { this.show("error", t, m); },
    warning(t, m) { this.show("warning", t, m); },
    info(t, m) { this.show("info", t, m); },
  };

  const Loading = {
    show(text = "Processando...") { $("#loadingText").textContent = text; $("#loadingOverlay").classList.remove("hidden"); },
    hide() { $("#loadingOverlay").classList.add("hidden"); },
    /* Executa uma ação após "carregamento" simulado */
    run(text, ms, done) { this.show(text); setTimeout(() => { this.hide(); done && done(); }, ms); },
  };

  const Modal = {
    open({ title, subtitle, body, footer, size }) {
      this.close();
      const overlay = elFromHTML(`
        <div class="modal-overlay" id="modalOverlay">
          <div class="modal ${size ? "modal--" + size : ""}" role="dialog" aria-modal="true">
            <div class="modal__head">
              <div>
                <h3>${escapeHtml(title)}</h3>
                ${subtitle ? `<p>${escapeHtml(subtitle)}</p>` : ""}
              </div>
              <button class="icon-btn" data-action="modal-close" aria-label="Fechar">${ICON.close}</button>
            </div>
            <div class="modal__body">${body}</div>
            ${footer ? `<div class="modal__foot">${footer}</div>` : ""}
          </div>
        </div>`);
      $("#modal-root").appendChild(overlay);
      overlay.addEventListener("mousedown", (e) => { if (e.target === overlay) this.close(); });
      return overlay;
    },
    close() { const o = $("#modalOverlay"); if (o) o.remove(); },
  };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") Modal.close(); });

  /* Confirmação (Promise) */
  function confirmDialog({ title, message, confirmText = "Confirmar", danger = true }) {
    return new Promise((resolve) => {
      const overlay = Modal.open({
        title, size: "sm",
        body: `
          <div style="text-align:center">
            <div class="confirm-icon ${danger ? "bg-danger c-danger" : "bg-warning c-warning"}" style="margin:0 auto 14px">${danger ? ICON.trash : ICON.alert}</div>
            <p style="color:var(--gray-600);font-size:14px">${message}</p>
          </div>`,
        footer: `
          <button class="btn btn--secondary" data-c="cancel">Cancelar</button>
          <button class="btn ${danger ? "btn--danger" : "btn--primary"}" data-c="ok">${escapeHtml(confirmText)}</button>`,
      });
      overlay.querySelector('[data-c="cancel"]').addEventListener("click", () => { Modal.close(); resolve(false); });
      overlay.querySelector('[data-c="ok"]').addEventListener("click", () => { Modal.close(); resolve(true); });
    });
  }

  /* =========================================================
     6. CHARTS — Canvas API
     ========================================================= */
  const PALETTE = ["#039855", "#2e90fa", "#f79009", "#f04438", "#7a5af8", "#06aed4", "#ee46bc", "#85a30c"];

  function setupCanvas(canvas, cssHeight) {
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth || canvas.parentElement.clientWidth || 300;
    canvas.style.height = cssHeight + "px";
    canvas.width = w * dpr;
    canvas.height = cssHeight * dpr;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h: cssHeight };
  }
  function animate(duration, draw) {
    const start = performance.now();
    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      const e = 1 - Math.pow(1 - t, 3); // easeOutCubic
      draw(e);
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  const roundRect = (ctx, x, y, w, h, r) => {
    r = Math.min(r, w / 2, h / 2); if (r < 0) r = 0;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  function drawDonut(canvas, segments, center) {
    const H = 220; const { ctx, w, h } = setupCanvas(canvas, H);
    const total = segments.reduce((s, x) => s + x.value, 0) || 1;
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 8, thick = 26;
    if (!canvas.isConnected) return;
    animate(800, (p) => {
      if (!canvas.isConnected) return;
      ctx.clearRect(0, 0, w, h);
      let start = -Math.PI / 2;
      ctx.lineWidth = thick; ctx.lineCap = "butt";
      segments.forEach((s) => {
        const ang = (s.value / total) * Math.PI * 2 * p;
        ctx.beginPath();
        ctx.strokeStyle = s.color;
        ctx.arc(cx, cy, R - thick / 2, start, start + ang);
        ctx.stroke();
        start += ang;
      });
      ctx.fillStyle = "#101828"; ctx.textAlign = "center";
      ctx.font = "800 26px " + getFont();
      ctx.fillText(Math.round((center ? center.value : total) * p), cx, cy + 2);
      ctx.fillStyle = "#667085"; ctx.font = "600 12px " + getFont();
      ctx.fillText(center ? center.label : "Total", cx, cy + 22);
    });
  }

  function drawVBars(canvas, labels, values, color) {
    const H = 260; const { ctx, w, h } = setupCanvas(canvas, H);
    const padL = 40, padB = 28, padT = 14, padR = 8;
    const cw = w - padL - padR, ch = h - padB - padT;
    const max = Math.max(...values, 1);
    const niceMax = Math.ceil(max / 4) * 4 || 4;
    if (!canvas.isConnected) return;
    animate(800, (p) => {
      if (!canvas.isConnected) return;
      ctx.clearRect(0, 0, w, h);
      // grid + eixo Y
      ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.font = "500 11px " + getFont();
      for (let i = 0; i <= 4; i++) {
        const y = padT + (ch / 4) * i;
        ctx.strokeStyle = "#eef0f3"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
        ctx.fillStyle = "#98a2b3"; ctx.fillText(Math.round(niceMax - (niceMax / 4) * i), padL - 8, y);
      }
      // barras
      const n = values.length, slot = cw / n, bw = Math.min(38, slot * 0.55);
      ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
      values.forEach((v, i) => {
        const bh = (v / niceMax) * ch * p;
        const x = padL + slot * i + (slot - bw) / 2, y = padT + ch - bh;
        const grad = ctx.createLinearGradient(0, y, 0, padT + ch);
        grad.addColorStop(0, color); grad.addColorStop(1, color + "bb");
        ctx.fillStyle = grad; roundRect(ctx, x, y, bw, bh, 6); ctx.fill();
        ctx.fillStyle = "#475467"; ctx.font = "600 11px " + getFont();
        ctx.fillText(labels[i], padL + slot * i + slot / 2, h - 10);
        if (p > 0.9 && v > 0) { ctx.fillStyle = "#101828"; ctx.font = "700 11px " + getFont(); ctx.fillText(v, x + bw / 2, y - 6); }
      });
    });
  }

  function drawArea(canvas, labels, values, color, fmt) {
    const H = 240; const { ctx, w, h } = setupCanvas(canvas, H);
    const padL = 52, padB = 26, padT = 14, padR = 12;
    const cw = w - padL - padR, ch = h - padB - padT;
    const max = Math.max(...values, 1), niceMax = Math.ceil(max / 4) * 4 || 4;
    const xAt = (i) => padL + (cw / (values.length - 1 || 1)) * i;
    const yAt = (v, p) => padT + ch - (v / niceMax) * ch * p;
    if (!canvas.isConnected) return;
    animate(850, (p) => {
      if (!canvas.isConnected) return;
      ctx.clearRect(0, 0, w, h);
      ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.font = "500 10px " + getFont();
      for (let i = 0; i <= 4; i++) {
        const y = padT + (ch / 4) * i;
        ctx.strokeStyle = "#eef0f3"; ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
        ctx.fillStyle = "#98a2b3"; ctx.fillText((fmt ? fmt(niceMax - (niceMax / 4) * i) : Math.round(niceMax - (niceMax / 4) * i)), padL - 8, y);
      }
      // área
      ctx.beginPath(); ctx.moveTo(xAt(0), yAt(values[0], p));
      values.forEach((v, i) => ctx.lineTo(xAt(i), yAt(v, p)));
      ctx.lineTo(xAt(values.length - 1), padT + ch); ctx.lineTo(xAt(0), padT + ch); ctx.closePath();
      const grad = ctx.createLinearGradient(0, padT, 0, padT + ch);
      grad.addColorStop(0, color + "33"); grad.addColorStop(1, color + "00");
      ctx.fillStyle = grad; ctx.fill();
      // linha
      ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.lineJoin = "round";
      values.forEach((v, i) => { const x = xAt(i), y = yAt(v, p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      ctx.stroke();
      // pontos + labels
      ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
      values.forEach((v, i) => {
        const x = xAt(i), y = yAt(v, p);
        ctx.beginPath(); ctx.fillStyle = "#fff"; ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 2.5; ctx.strokeStyle = color; ctx.stroke();
        ctx.fillStyle = "#667085"; ctx.font = "600 10px " + getFont(); ctx.fillText(labels[i], x, h - 8);
      });
    });
  }

  function drawHBars(canvas, items) {
    const rowH = 34, H = items.length * rowH + 10; const { ctx, w, h } = setupCanvas(canvas, H);
    const labelW = 110, valW = 44, padR = 8;
    const trackX = labelW, trackW = w - labelW - valW - padR;
    const max = Math.max(...items.map((i) => i.value), 1);
    if (!canvas.isConnected) return;
    animate(800, (p) => {
      if (!canvas.isConnected) return;
      ctx.clearRect(0, 0, w, h);
      items.forEach((it, i) => {
        const y = i * rowH + 6, bh = 12, by = y + (rowH - 12) / 2 - 6;
        ctx.fillStyle = "#475467"; ctx.font = "600 12px " + getFont(); ctx.textAlign = "left"; ctx.textBaseline = "middle";
        ctx.fillText(it.label, 0, y + rowH / 2 - 6);
        ctx.fillStyle = "#f2f4f7"; roundRect(ctx, trackX, by, trackW, bh, 6); ctx.fill();
        const fw = (it.value / max) * trackW * p;
        ctx.fillStyle = it.color || "#039855"; roundRect(ctx, trackX, by, fw, bh, 6); ctx.fill();
        ctx.fillStyle = "#101828"; ctx.font = "700 12px " + getFont(); ctx.textAlign = "right";
        ctx.fillText(Math.round(it.value), w - padR, y + rowH / 2 - 6);
      });
    });
  }
  const getFont = () => "-apple-system, 'Segoe UI', Roboto, Arial, sans-serif";

  /* =========================================================
     7. VIEWS
     ========================================================= */
  const ROUTES = {
    dashboard:   { title: "Dashboard",     crumb: "Início / Dashboard",        render: viewDashboard },
    maquinas:    { title: "Máquinas",      crumb: "Início / Máquinas",         render: viewMaquinas },
    manutencoes: { title: "Manutenções",   crumb: "Início / Manutenções",      render: viewManutencoes },
    historico:   { title: "Histórico",     crumb: "Início / Histórico",        render: viewHistorico },
    relatorios:  { title: "Relatórios",    crumb: "Início / Relatórios",       render: viewRelatorios },
  };

  /* ---- Badges helpers ---- */
  function machineStatusBadge(s) {
    const map = { Operacional: "success", "Em Manutenção": "warning", "Aguardando Peça": "info", Parada: "danger" };
    return `<span class="badge badge--${map[s] || "gray"}">${s}</span>`;
  }
  function maintStatusBadge(s) {
    const map = { Aberta: "info", "Em Andamento": "warning", "Aguardando Peça": "purple", Concluída: "success", Cancelada: "gray" };
    return `<span class="badge badge--${map[s] || "gray"}">${s}</span>`;
  }
  function tipoTag(t) {
    const map = { Preventiva: "prev", Corretiva: "corr", Preditiva: "pred" };
    return `<span class="tag tag--${map[t]}">${t}</span>`;
  }
  function priorityBadge(p) {
    const map = { Alta: "danger", "Média": "warning", Baixa: "gray" };
    return `<span class="badge badge--${map[p] || "gray"}">${p}</span>`;
  }
  function progressBar(m) {
    const pct = maintPct(m);
    const color = pct >= 100 ? "var(--danger)" : pct >= 80 ? "var(--warning)" : "var(--success)";
    const rest = horasRestantes(m);
    const txt = rest <= 0 ? `Vencida há ${fmtHours(-rest)}` : `${fmtHours(rest)} restantes`;
    return `<div class="hbar"><div class="hbar__track"><div class="hbar__fill" style="width:${Math.min(pct, 100)}%;background:${color}"></div></div><div class="hbar__txt">${txt}</div></div>`;
  }

  /* ---------- DASHBOARD ---------- */
  function viewDashboard() {
    const totalMaq = DATA.machines.length;
    const emManut = DATA.machines.filter((m) => m.status === "Em Manutenção").length;
    const concluidas = DATA.maintenances.filter((m) => m.status === "Concluída").length;
    const pendentes = DATA.maintenances.filter((m) => ["Aberta", "Em Andamento", "Aguardando Peça"].includes(m.status)).length;
    const proximas = DATA.machines.filter((m) => maintPct(m) >= 80).length;

    const kpis = [
      { label: "Máquinas cadastradas", value: totalMaq, icon: ICON.machine, cls: "brand", trend: "up", tv: "+3 no mês" },
      { label: "Em manutenção", value: emManut, icon: ICON.wrench, cls: "warning", trend: "flat", tv: "estável" },
      { label: "Manutenções concluídas", value: concluidas, icon: ICON.check, cls: "success", trend: "up", tv: "+12%" },
      { label: "Manutenções pendentes", value: pendentes, icon: ICON.clock, cls: "info", trend: "down", tv: "-2" },
      { label: "Preventivas próximas", value: proximas, icon: ICON.alert, cls: "danger", trend: "up", tv: "atenção" },
    ];

    const statusSeg = ST_MAQ.map((s, i) => ({ label: s, value: DATA.machines.filter((m) => m.status === s).length, color: ["#039855", "#f79009", "#2e90fa", "#f04438"][i] }));
    const tipoSeg = TIPOS_MANUT.map((t, i) => ({ label: t, value: DATA.maintenances.filter((m) => m.tipo === t).length, color: ["#2e90fa", "#f04438", "#7a5af8"][i] }));
    const setorItems = SETORES.map((s, i) => ({ label: s, value: DATA.machines.filter((m) => m.setor === s).length, color: PALETTE[i % PALETTE.length] }));

    // últimos 6 meses
    const months = []; for (let i = 5; i >= 0; i--) { const d = new Date(NOW.getFullYear(), NOW.getMonth() - i, 1); months.push(d); }
    const monthLabels = months.map((d) => d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", ""));
    const monthCounts = months.map((d) => DATA.maintenances.filter((m) => sameMonth(m.dataAbertura, d)).length);
    const monthCosts = months.map((d) => DATA.maintenances.filter((m) => sameMonth(m.dataAbertura, d)).reduce((s, m) => s + m.custo, 0));

    const proxList = DATA.machines.filter((m) => maintPct(m) >= 70).sort((a, b) => maintPct(b) - maintPct(a)).slice(0, 6);

    $("#view").innerHTML = `
      <div class="page-head">
        <div><h2>Visão Geral da Frota</h2><p>Acompanhe em tempo real o estado das máquinas e das manutenções.</p></div>
        <div class="page-head__actions">
          <button class="btn btn--secondary" data-action="refresh">${ICON.refresh} Atualizar</button>
          <button class="btn btn--primary" data-action="new-maintenance">${ICON.plus} Nova Manutenção</button>
        </div>
      </div>

      <div class="kpi-grid">
        ${kpis.map((k) => `
          <div class="kpi">
            <div class="kpi__top">
              <div class="kpi__icon bg-${k.cls} c-${k.cls}">${k.icon}</div>
              <span class="kpi__trend ${k.trend}">${k.tv}</span>
            </div>
            <div class="kpi__value">${k.value}</div>
            <div class="kpi__label">${k.label}</div>
          </div>`).join("")}
      </div>

      <div class="dash-grid">
        <div class="card">
          <div class="card__head"><div><h3>Manutenções por mês</h3><p>Últimos 6 meses</p></div>${ICON.chart}</div>
          <div class="card__body"><canvas id="chartMonths"></canvas></div>
        </div>
        <div class="card">
          <div class="card__head"><h3>Máquinas por status</h3></div>
          <div class="card__body">
            <canvas id="chartStatus"></canvas>
            <div class="legend">${statusSeg.map((s) => `<span class="legend__item"><span class="legend__dot" style="background:${s.color}"></span>${s.label}<span class="legend__val">${s.value}</span></span>`).join("")}</div>
          </div>
        </div>
      </div>

      <div class="dash-grid--3">
        <div class="card">
          <div class="card__head"><h3>Manutenções por tipo</h3></div>
          <div class="card__body">
            <canvas id="chartTipo"></canvas>
            <div class="legend">${tipoSeg.map((s) => `<span class="legend__item"><span class="legend__dot" style="background:${s.color}"></span>${s.label}<span class="legend__val">${s.value}</span></span>`).join("")}</div>
          </div>
        </div>
        <div class="card">
          <div class="card__head"><div><h3>Custo de manutenção</h3><p>R$ por mês</p></div>${ICON.money}</div>
          <div class="card__body"><canvas id="chartCost"></canvas></div>
        </div>
        <div class="card">
          <div class="card__head"><h3>Máquinas por setor</h3></div>
          <div class="card__body"><canvas id="chartSetor"></canvas></div>
        </div>
      </div>

      <div class="card" style="margin-bottom:18px">
        <div class="card__head"><div><h3>Próximas manutenções preventivas</h3><p>Máquinas que se aproximam do intervalo de horímetro</p></div>
          <button class="btn btn--secondary btn--sm" data-action="goto" data-route="maquinas">Ver todas</button></div>
        <div class="table-wrap" style="border:none;box-shadow:none;border-radius:0">
          <table class="data">
            <thead><tr><th>Máquina</th><th>Setor</th><th>Horímetro</th><th>Progresso até a manutenção</th><th></th></tr></thead>
            <tbody>
              ${proxList.map((m) => `
                <tr>
                  <td><div class="cell-strong">${m.id}</div><div class="cell-sub">${escapeHtml(m.modelo)}</div></td>
                  <td>${m.setor}</td>
                  <td class="cell-mono">${fmtHours(m.horimetro)}</td>
                  <td>${progressBar(m)}</td>
                  <td class="text-center"><button class="btn btn--secondary btn--sm" data-action="schedule-prev" data-id="${m.id}">${ICON.calendar} Programar</button></td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="dash-grid">
        <div class="card">
          <div class="card__head"><div><h3>Atividade recente</h3><p>Últimos eventos do sistema</p></div>
            <button class="btn btn--secondary btn--sm" data-action="goto" data-route="historico">Ver histórico</button></div>
          <div class="card__body">${recentActivityHTML(DATA.events.slice(0, 6))}</div>
        </div>
        <div class="card">
          <div class="card__head"><div><h3>Alertas de manutenção</h3><p>Itens que exigem atenção</p></div>${ICON.alert}</div>
          <div class="card__body">${alertsHTML()}</div>
        </div>
      </div>
    `;

    drawVBars($("#chartMonths"), monthLabels, monthCounts, "#039855");
    drawDonut($("#chartStatus"), statusSeg, { label: "Máquinas", value: totalMaq });
    drawDonut($("#chartTipo"), tipoSeg, { label: "Manut.", value: DATA.maintenances.length });
    drawArea($("#chartCost"), monthLabels, monthCosts, "#7a5af8", (v) => "R$" + Math.round(v / 1000) + "k");
    drawHBars($("#chartSetor"), setorItems);
  }
  const sameMonth = (d, ref) => { const x = new Date(d); return x.getFullYear() === ref.getFullYear() && x.getMonth() === ref.getMonth(); };

  function recentActivityHTML(events) {
    if (!events.length) return `<div class="empty-state">${ICON.inbox}<p>Sem atividade.</p></div>`;
    return `<div class="timeline">${events.map((e) => tlItem(e, false)).join("")}</div>`;
  }
  function alertsHTML() {
    const overdue = DATA.machines.filter((m) => maintPct(m) >= 100);
    const soon = DATA.machines.filter((m) => maintPct(m) >= 80 && maintPct(m) < 100);
    const items = [];
    overdue.slice(0, 4).forEach((m) => items.push({ cls: "danger", icon: ICON.alert, t: `${m.id} — manutenção vencida`, s: `${escapeHtml(m.nome)} · ${fmtHours(-horasRestantes(m))} acima do intervalo`, id: m.id }));
    soon.slice(0, 3).forEach((m) => items.push({ cls: "warning", icon: ICON.clock, t: `${m.id} — manutenção próxima`, s: `${escapeHtml(m.nome)} · faltam ${fmtHours(horasRestantes(m))}`, id: m.id }));
    if (!items.length) return `<div class="empty-state">${ICON.check}<p>Nenhum alerta no momento.</p></div>`;
    return items.map((a) => `
      <div class="search-result" data-action="open-machine" data-id="${a.id}" style="border-radius:10px;border-bottom:1px solid var(--gray-100);cursor:pointer">
        <div class="search-result__icon bg-${a.cls} c-${a.cls}">${a.icon}</div>
        <div><div class="search-result__title">${a.t}</div><div class="search-result__sub">${a.s}</div></div>
      </div>`).join("");
  }

  /* ---------- MÁQUINAS ---------- */
  function getFilteredMachines() {
    const s = ui.maquinas;
    let list = DATA.machines.filter((m) => {
      if (s.setor && m.setor !== s.setor) return false;
      if (s.tipo && m.tipo !== s.tipo) return false;
      if (s.status && m.status !== s.status) return false;
      if (s.search) {
        const q = s.search.toLowerCase();
        if (![m.id, m.nome, m.modelo, m.fabricante, m.setor].join(" ").toLowerCase().includes(q)) return false;
      }
      return true;
    });
    const dir = s.sortDir === "asc" ? 1 : -1;
    list.sort((a, b) => {
      let va = a[s.sortKey], vb = b[s.sortKey];
      if (s.sortKey === "horimetro") { va = +va; vb = +vb; }
      else { va = String(va).toLowerCase(); vb = String(vb).toLowerCase(); }
      return va < vb ? -1 * dir : va > vb ? 1 * dir : 0;
    });
    return list;
  }

  function viewMaquinas() {
    const s = ui.maquinas;
    const all = getFilteredMachines();
    const totalPages = Math.max(1, Math.ceil(all.length / s.perPage));
    if (s.page > totalPages) s.page = totalPages;
    const start = (s.page - 1) * s.perPage;
    const pageItems = all.slice(start, start + s.perPage);
    const th = (key, label) => `<th class="sortable ${s.sortKey === key ? "sort-" + s.sortDir : ""}" data-action="sort-maq" data-key="${key}">${label}<span class="sort-ico">${s.sortKey === key ? (s.sortDir === "asc" ? "▲" : "▼") : "↕"}</span></th>`;

    $("#view").innerHTML = `
      <div class="page-head">
        <div><h2>Cadastro de Máquinas</h2><p>${DATA.machines.length} máquinas na frota · gerencie equipamentos agrícolas.</p></div>
        <div class="page-head__actions"><button class="btn btn--primary" data-action="new-machine">${ICON.plus} Nova Máquina</button></div>
      </div>

      <div class="toolbar">
        <div class="toolbar__search"><svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.7.7l.27.28v.79l5 4.99L20.49 19zm-6 0A4.5 4.5 0 1 1 14 9.5 4.49 4.49 0 0 1 9.5 14z"/></svg>
          <input type="search" id="maqSearch" placeholder="Buscar por código, nome, modelo..." value="${escapeHtml(s.search)}"></div>
        <select class="select" id="maqTipo">${optionList(["", ...TIPOS_MAQUINA.map((t) => t.key)], s.tipo, "Todos os tipos")}</select>
        <select class="select" id="maqSetor">${optionList(["", ...SETORES], s.setor, "Todos os setores")}</select>
        <select class="select" id="maqStatus">${optionList(["", ...ST_MAQ], s.status, "Todos os status")}</select>
        ${(s.search || s.tipo || s.setor || s.status) ? `<button class="btn btn--ghost" data-action="clear-maq">${ICON.close} Limpar</button>` : ""}
      </div>

      <div class="table-wrap">
        <table class="data">
          <thead><tr>
            ${th("id", "Código")}${th("nome", "Máquina")}${th("setor", "Setor")}
            <th>Fabricante / Modelo</th>${th("horimetro", "Horímetro")}
            <th>Próx. manutenção</th>${th("status", "Status")}<th>Ações</th>
          </tr></thead>
          <tbody>
            ${pageItems.length ? pageItems.map((m) => `
              <tr>
                <td class="cell-mono cell-strong">${m.id}</td>
                <td><div class="cell-strong">${escapeHtml(m.nome)}</div><div class="cell-sub">${m.tipo}</div></td>
                <td>${m.setor}</td>
                <td><div>${escapeHtml(m.fabricante)}</div><div class="cell-sub">${escapeHtml(m.modelo)}</div></td>
                <td class="cell-mono">${fmtHours(m.horimetro)}</td>
                <td>${progressBar(m)}</td>
                <td>${machineStatusBadge(m.status)}</td>
                <td><div class="row-actions">
                  <button class="icon-btn brand" title="Detalhes" data-action="open-machine" data-id="${m.id}">${ICON.eye}</button>
                  <button class="icon-btn brand" title="Editar" data-action="edit-machine" data-id="${m.id}">${ICON.edit}</button>
                  <button class="icon-btn danger" title="Excluir" data-action="delete-machine" data-id="${m.id}">${ICON.trash}</button>
                </div></td>
              </tr>`).join("") : emptyRow(8)}
          </tbody>
        </table>
      </div>
      ${paginationHTML(all.length, s.page, totalPages, start, pageItems.length, "maq")}
    `;
    bindMaquinas();
  }

  /* ---------- MANUTENÇÕES ---------- */
  function getFilteredMaints() {
    const s = ui.manutencoes;
    let list = DATA.maintenances.filter((m) => {
      if (s.tipo && m.tipo !== s.tipo) return false;
      if (s.status && m.status !== s.status) return false;
      if (s.search) {
        const q = s.search.toLowerCase();
        const maq = machineById(m.maquinaId);
        if (![m.id, m.servico, m.responsavel, m.maquinaId, maq ? maq.nome : ""].join(" ").toLowerCase().includes(q)) return false;
      }
      return true;
    });
    const dir = s.sortDir === "asc" ? 1 : -1;
    list.sort((a, b) => {
      let va = a[s.sortKey], vb = b[s.sortKey];
      if (s.sortKey === "dataAbertura" || s.sortKey === "dataPrevista") { va = new Date(va).getTime(); vb = new Date(vb).getTime(); }
      else if (s.sortKey === "custo") { va = +va; vb = +vb; }
      else { va = String(va).toLowerCase(); vb = String(vb).toLowerCase(); }
      return va < vb ? -1 * dir : va > vb ? 1 * dir : 0;
    });
    return list;
  }

  function viewManutencoes() {
    const s = ui.manutencoes;
    const all = getFilteredMaints();
    const totalPages = Math.max(1, Math.ceil(all.length / s.perPage));
    if (s.page > totalPages) s.page = totalPages;
    const start = (s.page - 1) * s.perPage;
    const pageItems = all.slice(start, start + s.perPage);
    const th = (key, label) => `<th class="sortable ${s.sortKey === key ? "sort-" + s.sortDir : ""}" data-action="sort-mnt" data-key="${key}">${label}<span class="sort-ico">${s.sortKey === key ? (s.sortDir === "asc" ? "▲" : "▼") : "↕"}</span></th>`;

    $("#view").innerHTML = `
      <div class="page-head">
        <div><h2>Registro de Manutenções</h2><p>${DATA.maintenances.length} ordens registradas · abra, acompanhe e encerre serviços.</p></div>
        <div class="page-head__actions"><button class="btn btn--primary" data-action="new-maintenance">${ICON.plus} Abrir Manutenção</button></div>
      </div>

      <div class="toolbar">
        <div class="toolbar__search"><svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.7.7l.27.28v.79l5 4.99L20.49 19zm-6 0A4.5 4.5 0 1 1 14 9.5 4.49 4.49 0 0 1 9.5 14z"/></svg>
          <input type="search" id="mntSearch" placeholder="Buscar por nº, máquina, serviço..." value="${escapeHtml(s.search)}"></div>
        <select class="select" id="mntTipo">${optionList(["", ...TIPOS_MANUT], s.tipo, "Todos os tipos")}</select>
        <select class="select" id="mntStatus">${optionList(["", ...ST_MANUT], s.status, "Todos os status")}</select>
        ${(s.search || s.tipo || s.status) ? `<button class="btn btn--ghost" data-action="clear-mnt">${ICON.close} Limpar</button>` : ""}
      </div>

      <div class="table-wrap">
        <table class="data">
          <thead><tr>
            ${th("id", "Nº")}<th>Máquina</th>${th("tipo", "Tipo")}<th>Serviço</th>
            <th>Responsável</th>${th("dataAbertura", "Abertura")}${th("custo", "Custo")}${th("status", "Status")}<th>Ações</th>
          </tr></thead>
          <tbody>
            ${pageItems.length ? pageItems.map((m) => {
              const maq = machineById(m.maquinaId);
              const aberta = !["Concluída", "Cancelada"].includes(m.status);
              return `
              <tr>
                <td class="cell-mono cell-strong">${m.id}</td>
                <td><div class="cell-strong">${m.maquinaId}</div><div class="cell-sub">${maq ? escapeHtml(maq.nome) : "—"}</div></td>
                <td>${tipoTag(m.tipo)}</td>
                <td>${escapeHtml(m.servico)}</td>
                <td>${escapeHtml(m.responsavel)}</td>
                <td>${fmtDate(m.dataAbertura)}</td>
                <td class="cell-mono">${fmtMoney(m.custo)}</td>
                <td>${maintStatusBadge(m.status)}</td>
                <td><div class="row-actions">
                  <button class="icon-btn brand" title="Detalhes" data-action="open-maintenance" data-id="${m.id}">${ICON.eye}</button>
                  ${aberta ? `<button class="icon-btn brand" title="Atualizar status" data-action="advance-maintenance" data-id="${m.id}">${ICON.play}</button>
                  <button class="icon-btn" style="color:var(--success)" title="Encerrar" data-action="close-maintenance" data-id="${m.id}">${ICON.check}</button>` : `<button class="icon-btn brand" title="Editar" data-action="edit-maintenance" data-id="${m.id}">${ICON.edit}</button>`}
                  <button class="icon-btn danger" title="Excluir" data-action="delete-maintenance" data-id="${m.id}">${ICON.trash}</button>
                </div></td>
              </tr>`;
            }).join("") : emptyRow(9)}
          </tbody>
        </table>
      </div>
      ${paginationHTML(all.length, s.page, totalPages, start, pageItems.length, "mnt")}
    `;
    bindManutencoes();
  }

  /* ---------- HISTÓRICO ---------- */
  const EVENT_META = {
    maquina_cadastrada: { cls: "info", icon: ICON.machine, verb: "Máquina cadastrada" },
    manut_aberta: { cls: "warning", icon: ICON.wrench, verb: "Manutenção aberta" },
    status_alterado: { cls: "purple", icon: ICON.refresh, verb: "Status atualizado" },
    manut_concluida: { cls: "success", icon: ICON.check, verb: "Manutenção concluída" },
    manut_cancelada: { cls: "danger", icon: ICON.close, verb: "Manutenção cancelada" },
    horimetro: { cls: "info", icon: ICON.gauge, verb: "Horímetro atualizado" },
    maquina_editada: { cls: "info", icon: ICON.edit, verb: "Máquina editada" },
    maquina_excluida: { cls: "danger", icon: ICON.trash, verb: "Máquina excluída" },
  };
  function eventText(e) {
    const meta = EVENT_META[e.tipo];
    const maq = e.maquinaId || "";
    switch (e.tipo) {
      case "manut_aberta": return `<b>${meta.verb}</b> ${e.maintenanceId} para a máquina <b>${maq}</b>.`;
      case "manut_concluida": return `<b>${meta.verb}</b> ${e.maintenanceId} na máquina <b>${maq}</b>.`;
      case "manut_cancelada": return `<b>${meta.verb}</b> ${e.maintenanceId} (${maq}).`;
      case "status_alterado": return `${meta.verb} da manutenção ${e.maintenanceId} para <b>${e.extra}</b>.`;
      case "horimetro": return `${meta.verb} da máquina <b>${maq}</b>.`;
      case "maquina_cadastrada": return `<b>${meta.verb}:</b> ${maq}.`;
      case "maquina_editada": return `<b>${meta.verb}:</b> ${maq}.`;
      case "maquina_excluida": return `<b>${meta.verb}:</b> ${maq}.`;
      default: return meta ? meta.verb : "Evento";
    }
  }
  function tlItem(e, withDot = true) {
    const meta = EVENT_META[e.tipo] || EVENT_META.status_alterado;
    return `
      <div class="tl-item">
        <div class="tl-item__dot bg-${meta.cls} c-${meta.cls}">${meta.icon}</div>
        <div class="tl-item__body">
          <div class="tl-item__title">${eventText(e)}</div>
          <div class="tl-item__meta">
            <span class="who"><span class="mini-avatar">${initials(e.user)}</span>${escapeHtml(e.user)}</span>
            <span>🕒 ${fmtDateTime(e.datetime)}</span>
          </div>
        </div>
      </div>`;
  }
  function viewHistorico() {
    const s = ui.historico;
    let list = DATA.events.filter((e) => {
      if (s.filter && e.tipo !== s.filter) return false;
      if (s.search) {
        const q = s.search.toLowerCase();
        if (![e.maquinaId, e.maintenanceId, e.user, EVENT_META[e.tipo] && EVENT_META[e.tipo].verb].join(" ").toLowerCase().includes(q)) return false;
      }
      return true;
    });
    const total = list.length;
    list = list.slice(0, s.limit);

    // agrupa por data
    const groups = {};
    list.forEach((e) => { const k = e.datetime.toLocaleDateString("pt-BR"); (groups[k] = groups[k] || []).push(e); });

    $("#view").innerHTML = `
      <div class="page-head">
        <div><h2>Histórico de Eventos</h2><p>Linha do tempo completa das ações realizadas no sistema.</p></div>
      </div>
      <div class="toolbar">
        <div class="toolbar__search"><svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.7.7l.27.28v.79l5 4.99L20.49 19zm-6 0A4.5 4.5 0 1 1 14 9.5 4.49 4.49 0 0 1 9.5 14z"/></svg>
          <input type="search" id="histSearch" placeholder="Buscar por máquina, manutenção, usuário..." value="${escapeHtml(s.search)}"></div>
        <select class="select" id="histFilter">${optionList(["", ...Object.keys(EVENT_META)], s.filter, "Todos os eventos", (k) => EVENT_META[k].verb)}</select>
        ${(s.search || s.filter) ? `<button class="btn btn--ghost" data-action="clear-hist">${ICON.close} Limpar</button>` : ""}
      </div>
      <div class="card"><div class="card__body">
        ${total ? `<div class="timeline">${Object.entries(groups).map(([date, evs]) => `
            <div class="timeline__group-date">${dateGroupLabel(date)}</div>
            ${evs.map((e) => tlItem(e)).join("")}`).join("")}</div>
          ${total > s.limit ? `<div class="text-center" style="margin-top:16px"><button class="btn btn--secondary" data-action="hist-more">Carregar mais (${total - s.limit})</button></div>` : ""}`
        : `<div class="empty-state">${ICON.history}<h4>Nenhum evento encontrado</h4><p>Ajuste os filtros para ver mais resultados.</p></div>`}
      </div></div>
    `;
    bindHistorico();
  }
  function dateGroupLabel(dateStr) {
    const today = NOW.toLocaleDateString("pt-BR");
    const yd = daysAgo(1).toLocaleDateString("pt-BR");
    if (dateStr === today) return "Hoje";
    if (dateStr === yd) return "Ontem";
    return dateStr;
  }

  /* ---------- RELATÓRIOS ---------- */
  function viewRelatorios() {
    const totalCusto = DATA.maintenances.reduce((s, m) => s + m.custo, 0);
    const reports = [
      { key: "maquinas", icon: ICON.machine, cls: "brand", title: "Relatório de Máquinas", desc: `Inventário completo da frota com ${DATA.machines.length} máquinas, status e horímetro.` },
      { key: "manutencoes", icon: ICON.wrench, cls: "warning", title: "Relatório de Manutenções", desc: `Todas as ${DATA.maintenances.length} ordens de serviço com tipo, custo e responsável.` },
      { key: "periodo", icon: ICON.calendar, cls: "info", title: "Relatório por Período", desc: "Manutenções dentro do intervalo de datas selecionado." },
      { key: "status", icon: ICON.chart, cls: "purple", title: "Relatório por Status", desc: "Distribuição das manutenções por situação atual." },
    ];
    $("#view").innerHTML = `
      <div class="page-head">
        <div><h2>Relatórios</h2><p>Gere e exporte relatórios gerenciais da frota e das manutenções.</p></div>
      </div>

      <div class="export-bar">
        ${ICON.filter}
        <strong style="font-size:13px;color:var(--gray-700)">Filtros do período:</strong>
        <div class="field" style="flex-direction:row;align-items:center;gap:6px"><label style="margin:0">De</label><input type="date" id="repFrom" value="${toInputDate(daysAgo(180))}" style="height:38px"></div>
        <div class="field" style="flex-direction:row;align-items:center;gap:6px"><label style="margin:0">Até</label><input type="date" id="repTo" value="${toInputDate(NOW)}" style="height:38px"></div>
        <select class="select" id="repStatus" style="height:38px">${optionList(["", ...ST_MANUT], "", "Todos os status")}</select>
        <span style="margin-left:auto;font-size:13px;color:var(--gray-500)">Custo total acumulado: <strong style="color:var(--gray-800)">${fmtMoney(totalCusto)}</strong></span>
      </div>

      <div class="report-grid">
        ${reports.map((r) => `
          <div class="report-card">
            <div class="report-card__icon bg-${r.cls} c-${r.cls}">${r.icon}</div>
            <h3>${r.title}</h3>
            <p>${r.desc}</p>
            <div class="report-card__btns">
              <button class="btn btn--danger btn--sm" data-action="export" data-rep="${r.key}" data-fmt="pdf">${ICON.pdf} PDF</button>
              <button class="btn btn--primary btn--sm" data-action="export" data-rep="${r.key}" data-fmt="excel">${ICON.excel} Excel</button>
            </div>
          </div>`).join("")}
      </div>

      <div class="card">
        <div class="card__head"><div><h3>Pré-visualização — Resumo Executivo</h3><p>Indicadores consolidados da frota</p></div>
          <button class="btn btn--secondary btn--sm" data-action="export" data-rep="resumo" data-fmt="pdf">${ICON.download} Exportar resumo</button></div>
        <div class="card__body">
          <div class="detail-grid">
            <div class="detail-item"><span class="detail-item__label">Total de máquinas</span><span class="detail-item__value">${DATA.machines.length}</span></div>
            <div class="detail-item"><span class="detail-item__label">Operacionais</span><span class="detail-item__value">${DATA.machines.filter((m) => m.status === "Operacional").length}</span></div>
            <div class="detail-item"><span class="detail-item__label">Total de manutenções</span><span class="detail-item__value">${DATA.maintenances.length}</span></div>
            <div class="detail-item"><span class="detail-item__label">Concluídas</span><span class="detail-item__value">${DATA.maintenances.filter((m) => m.status === "Concluída").length}</span></div>
            <div class="detail-item"><span class="detail-item__label">Pendentes</span><span class="detail-item__value">${DATA.maintenances.filter((m) => ["Aberta", "Em Andamento", "Aguardando Peça"].includes(m.status)).length}</span></div>
            <div class="detail-item"><span class="detail-item__label">Custo total</span><span class="detail-item__value">${fmtMoney(totalCusto)}</span></div>
          </div>
        </div>
      </div>
    `;
    bindRelatorios();
  }

  /* =========================================================
     8. HELPERS DE RENDER (opções, paginação, etc.)
     ========================================================= */
  function optionList(values, selected, placeholder, labelFn) {
    return values.map((v) => {
      const label = v === "" ? placeholder : labelFn ? labelFn(v) : v;
      return `<option value="${escapeHtml(v)}" ${v === selected ? "selected" : ""}>${escapeHtml(label)}</option>`;
    }).join("");
  }
  function emptyRow(cols) {
    return `<tr><td colspan="${cols}"><div class="empty-state">${ICON.inbox}<h4>Nenhum registro encontrado</h4><p>Tente ajustar a busca ou os filtros.</p></div></td></tr>`;
  }
  function paginationHTML(total, page, totalPages, start, count, ns) {
    if (total === 0) return "";
    let pages = "";
    const add = (p, label, active, disabled) => { pages += `<button class="page-btn ${active ? "active" : ""}" ${disabled ? "disabled" : ""} data-action="page-${ns}" data-page="${p}">${label}</button>`; };
    add(page - 1, "‹", false, page === 1);
    const range = pageRange(page, totalPages);
    range.forEach((p) => { p === "..." ? (pages += `<span class="page-btn" style="border:none;background:none">…</span>`) : add(p, p, p === page, false); });
    add(page + 1, "›", false, page === totalPages);
    return `<div class="pagination">
      <span class="pagination__info">Mostrando <strong>${start + 1}–${start + count}</strong> de <strong>${total}</strong> registros</span>
      <div class="pagination__pages">${pages}</div></div>`;
  }
  function pageRange(cur, total) {
    const out = []; const win = 1;
    for (let p = 1; p <= total; p++) {
      if (p === 1 || p === total || (p >= cur - win && p <= cur + win)) out.push(p);
      else if (out[out.length - 1] !== "...") out.push("...");
    }
    return out;
  }

  /* =========================================================
     9. BIND (listeners por tela)
     ========================================================= */
  function bindMaquinas() {
    const s = ui.maquinas;
    const search = $("#maqSearch");
    if (search) {
      search.addEventListener("input", debounce((e) => { s.search = e.target.value; s.page = 1; viewMaquinas(); restoreFocus("maqSearch"); }, 250));
    }
    $("#maqTipo") && $("#maqTipo").addEventListener("change", (e) => { s.tipo = e.target.value; s.page = 1; viewMaquinas(); });
    $("#maqSetor") && $("#maqSetor").addEventListener("change", (e) => { s.setor = e.target.value; s.page = 1; viewMaquinas(); });
    $("#maqStatus") && $("#maqStatus").addEventListener("change", (e) => { s.status = e.target.value; s.page = 1; viewMaquinas(); });
  }
  function bindManutencoes() {
    const s = ui.manutencoes;
    const search = $("#mntSearch");
    if (search) search.addEventListener("input", debounce((e) => { s.search = e.target.value; s.page = 1; viewManutencoes(); restoreFocus("mntSearch"); }, 250));
    $("#mntTipo") && $("#mntTipo").addEventListener("change", (e) => { s.tipo = e.target.value; s.page = 1; viewManutencoes(); });
    $("#mntStatus") && $("#mntStatus").addEventListener("change", (e) => { s.status = e.target.value; s.page = 1; viewManutencoes(); });
  }
  function bindHistorico() {
    const s = ui.historico;
    const search = $("#histSearch");
    if (search) search.addEventListener("input", debounce((e) => { s.search = e.target.value; s.limit = 40; viewHistorico(); restoreFocus("histSearch"); }, 250));
    $("#histFilter") && $("#histFilter").addEventListener("change", (e) => { s.filter = e.target.value; s.limit = 40; viewHistorico(); });
  }
  function bindRelatorios() { /* listeners via delegação */ }

  function restoreFocus(id) {
    const el = $("#" + id); if (!el) return;
    el.focus(); const v = el.value; el.value = ""; el.value = v; // cursor ao fim
  }

  /* =========================================================
     10. CRUD — Máquinas
     ========================================================= */
  function machineForm(machine) {
    const isEdit = !!machine;
    const m = machine || {};
    const suggested = isEdit ? m.id : suggestMachineCode(TIPOS_MAQUINA[0].key);
    return `
      <form id="machineForm" novalidate>
        <div class="form-grid">
          <div class="field"><label>Código <span class="req">*</span></label><input name="id" value="${escapeHtml(m.id || suggested)}" ${isEdit ? "readonly" : ""}><div class="field__err">Informe o código.</div></div>
          <div class="field"><label>Nome <span class="req">*</span></label><input name="nome" value="${escapeHtml(m.nome || "")}" placeholder="Ex.: Trator 6110J"><div class="field__err">Informe o nome.</div></div>
          <div class="field"><label>Tipo <span class="req">*</span></label><select name="tipo">${optionList(TIPOS_MAQUINA.map((t) => t.key), m.tipo || "Trator")}</select></div>
          <div class="field"><label>Fabricante</label><select name="fabricante">${optionList(FABRICANTE_KEYS, m.fabricante || "John Deere")}</select></div>
          <div class="field"><label>Modelo <span class="req">*</span></label><input name="modelo" value="${escapeHtml(m.modelo || "")}" placeholder="Ex.: John Deere 6110J"><div class="field__err">Informe o modelo.</div></div>
          <div class="field"><label>Setor</label><select name="setor">${optionList(SETORES, m.setor || SETORES[0])}</select></div>
          <div class="field"><label>Data de aquisição</label><input type="date" name="dataAquisicao" value="${toInputDate(m.dataAquisicao || NOW)}"></div>
          <div class="field"><label>Status</label><select name="status">${optionList(ST_MAQ, m.status || "Operacional")}</select></div>
          <div class="field"><label>Horímetro atual (h) <span class="req">*</span></label><input type="number" min="0" name="horimetro" value="${m.horimetro != null ? m.horimetro : 0}"><div class="field__err">Valor inválido.</div></div>
          <div class="field"><label>Intervalo de manutenção (h)</label><input type="number" min="1" name="intervalo" value="${m.intervalo || 250}"><div class="field__hint">Horas entre manutenções preventivas.</div></div>
          <div class="field field--full"><label>Observações</label><textarea name="observacoes" placeholder="Anotações sobre a máquina...">${escapeHtml(m.observacoes || "")}</textarea></div>
        </div>
      </form>`;
  }
  function suggestMachineCode(tipoKey) {
    const t = TIPOS_MAQUINA.find((x) => x.key === tipoKey) || TIPOS_MAQUINA[0];
    const n = DATA.machines.filter((m) => m.id.startsWith(t.prefix)).length + 1;
    return t.prefix + "-" + pad(n);
  }

  function openMachineModal(machine) {
    const isEdit = !!machine;
    const overlay = Modal.open({
      title: isEdit ? "Editar Máquina" : "Nova Máquina",
      subtitle: isEdit ? machine.id : "Preencha os dados do equipamento agrícola",
      size: "lg",
      body: machineForm(machine),
      footer: `<button class="btn btn--secondary" data-action="modal-close">Cancelar</button>
               <button class="btn btn--primary" id="saveMachine">${ICON.check} ${isEdit ? "Salvar alterações" : "Cadastrar máquina"}</button>`,
    });
    // sugere código ao trocar o tipo (apenas em criação)
    const form = $("#machineForm", overlay);
    if (!isEdit) {
      form.tipo.addEventListener("change", (e) => { form.id.value = suggestMachineCode(e.target.value); });
    }
    $("#saveMachine", overlay).addEventListener("click", () => saveMachine(form, machine));
  }

  function saveMachine(form, original) {
    const f = form.elements;
    const required = ["id", "nome", "modelo"];
    let ok = true;
    required.forEach((name) => { const valid = f[name].value.trim() !== ""; setFieldValidity(f[name], valid); ok = ok && valid; });
    const horimetro = Number(f.horimetro.value);
    const horiOk = !isNaN(horimetro) && horimetro >= 0; setFieldValidity(f.horimetro, horiOk); ok = ok && horiOk;
    if (!ok) { Toast.error("Verifique os campos", "Há campos obrigatórios não preenchidos."); return; }

    if (!original && DATA.machines.some((m) => m.id === f.id.value.trim())) {
      setFieldValidity(f.id, false); Toast.error("Código duplicado", "Já existe uma máquina com este código."); return;
    }

    Loading.run(original ? "Salvando alterações..." : "Cadastrando máquina...", 650, () => {
      const payload = {
        id: f.id.value.trim(), nome: f.nome.value.trim(), tipo: f.tipo.value, fabricante: f.fabricante.value,
        modelo: f.modelo.value.trim(), setor: f.setor.value, dataAquisicao: new Date(f.dataAquisicao.value || NOW),
        status: f.status.value, horimetro, intervalo: Number(f.intervalo.value) || 250, observacoes: f.observacoes.value.trim(),
      };
      if (original) {
        Object.assign(original, payload);
        if (!original.horimetroUltimaManut && original.horimetroUltimaManut !== 0) original.horimetroUltimaManut = Math.max(0, horimetro - payload.intervalo);
        addEvent("maquina_editada", new Date(), CURRENT_USER, null, original);
        Toast.success("Máquina atualizada", `${payload.id} foi atualizada com sucesso.`);
      } else {
        payload.horimetroUltimaManut = Math.max(0, horimetro - Math.round(payload.intervalo * 0.3));
        DATA.machines.push(payload);
        addEvent("maquina_cadastrada", new Date(), CURRENT_USER, null, payload);
        Toast.success("Máquina cadastrada", `${payload.id} foi adicionada à frota.`);
      }
      DATA.events.sort((a, b) => b.datetime - a.datetime);
      Modal.close();
      renderRoute();
      refreshBell();
    });
  }

  async function deleteMachine(id) {
    const m = machineById(id); if (!m) return;
    const linked = DATA.maintenances.filter((x) => x.maquinaId === id).length;
    const ok = await confirmDialog({
      title: "Excluir máquina",
      message: `Deseja realmente excluir <b>${m.id} — ${escapeHtml(m.nome)}</b>?${linked ? `<br><br>Isso também removerá <b>${linked}</b> manutenção(ões) vinculada(s).` : ""}<br><br>Esta ação não pode ser desfeita.`,
      confirmText: "Excluir",
    });
    if (!ok) return;
    Loading.run("Excluindo...", 500, () => {
      DATA.machines = DATA.machines.filter((x) => x.id !== id);
      DATA.maintenances = DATA.maintenances.filter((x) => x.maquinaId !== id);
      addEvent("maquina_excluida", new Date(), CURRENT_USER, null, m);
      DATA.events.sort((a, b) => b.datetime - a.datetime);
      Toast.success("Máquina excluída", `${m.id} foi removida da frota.`);
      renderRoute(); refreshBell();
    });
  }

  function openMachineDetail(id) {
    const m = machineById(id); if (!m) return;
    const maints = DATA.maintenances.filter((x) => x.maquinaId === id).sort((a, b) => b.dataAbertura - a.dataAbertura);
    const pct = maintPct(m); const rest = horasRestantes(m);
    Modal.open({
      title: `${m.id} — ${m.nome}`, subtitle: `${m.tipo} · ${m.fabricante}`, size: "lg",
      body: `
        <div class="detail-grid">
          <div class="detail-item"><span class="detail-item__label">Modelo</span><span class="detail-item__value">${escapeHtml(m.modelo)}</span></div>
          <div class="detail-item"><span class="detail-item__label">Setor</span><span class="detail-item__value">${m.setor}</span></div>
          <div class="detail-item"><span class="detail-item__label">Status</span><span class="detail-item__value">${machineStatusBadge(m.status)}</span></div>
          <div class="detail-item"><span class="detail-item__label">Data de aquisição</span><span class="detail-item__value">${fmtDate(m.dataAquisicao)}</span></div>
          <div class="detail-item"><span class="detail-item__label">Horímetro atual</span><span class="detail-item__value">${fmtHours(m.horimetro)}</span></div>
          <div class="detail-item"><span class="detail-item__label">Intervalo de manutenção</span><span class="detail-item__value">${fmtHours(m.intervalo)}</span></div>
        </div>
        <div class="detail-section-title">Próxima manutenção preventiva</div>
        <div style="display:flex;align-items:center;gap:16px">
          <div style="flex:1"><div class="hbar__track" style="height:10px"><div class="hbar__fill" style="width:${Math.min(pct, 100)}%;background:${pct >= 100 ? "var(--danger)" : pct >= 80 ? "var(--warning)" : "var(--success)"}"></div></div></div>
          <strong style="color:${pct >= 100 ? "var(--danger)" : "var(--gray-700)"}">${rest <= 0 ? "Vencida há " + fmtHours(-rest) : fmtHours(rest) + " restantes"}</strong>
        </div>
        ${m.observacoes ? `<div class="detail-section-title">Observações</div><p style="color:var(--gray-600)">${escapeHtml(m.observacoes)}</p>` : ""}
        <div class="detail-section-title">Histórico de manutenções (${maints.length})</div>
        ${maints.length ? `<div class="table-wrap" style="box-shadow:none"><table class="data" style="min-width:0">
          <thead><tr><th>Nº</th><th>Tipo</th><th>Serviço</th><th>Abertura</th><th>Status</th></tr></thead>
          <tbody>${maints.slice(0, 8).map((x) => `<tr><td class="cell-mono">${x.id}</td><td>${tipoTag(x.tipo)}</td><td>${escapeHtml(x.servico)}</td><td>${fmtDate(x.dataAbertura)}</td><td>${maintStatusBadge(x.status)}</td></tr>`).join("")}</tbody>
        </table></div>` : `<p style="color:var(--gray-500)">Nenhuma manutenção registrada.</p>`}
      `,
      footer: `<button class="btn btn--secondary" data-action="modal-close">Fechar</button>
               <button class="btn btn--secondary" data-action="schedule-prev" data-id="${m.id}">${ICON.calendar} Programar preventiva</button>
               <button class="btn btn--primary" data-action="edit-machine" data-id="${m.id}">${ICON.edit} Editar</button>`,
    });
  }

  /* =========================================================
     11. CRUD — Manutenções
     ========================================================= */
  function maintForm(maint, prefillMachine) {
    const isEdit = !!maint;
    const m = maint || {};
    const tipo = m.tipo || "Preventiva";
    const maqId = m.maquinaId || prefillMachine || (DATA.machines[0] && DATA.machines[0].id);
    return `
      <form id="maintForm" novalidate>
        <div class="form-grid">
          <div class="field"><label>Nº da manutenção</label><input value="${escapeHtml(m.id || nextMaintNumber())}" readonly></div>
          <div class="field"><label>Máquina <span class="req">*</span></label><select name="maquinaId">${DATA.machines.map((x) => `<option value="${x.id}" ${x.id === maqId ? "selected" : ""}>${x.id} — ${escapeHtml(x.nome)}</option>`).join("")}</select></div>
          <div class="field"><label>Tipo <span class="req">*</span></label><select name="tipo" id="mfTipo">${optionList(TIPOS_MANUT, tipo)}</select></div>
          <div class="field"><label>Serviço <span class="req">*</span></label><select name="servico" id="mfServico">${optionList(SERVICOS[tipo], m.servico || SERVICOS[tipo][0])}</select></div>
          <div class="field"><label>Responsável <span class="req">*</span></label><select name="responsavel">${optionList(RESPONSAVEIS, m.responsavel || RESPONSAVEIS[0])}</select></div>
          <div class="field"><label>Prioridade</label><select name="prioridade">${optionList(PRIORIDADES, m.prioridade || "Média")}</select></div>
          <div class="field"><label>Data de abertura</label><input type="date" name="dataAbertura" value="${toInputDate(m.dataAbertura || NOW)}"></div>
          <div class="field"><label>Data prevista</label><input type="date" name="dataPrevista" value="${toInputDate(m.dataPrevista || addDays(NOW, 5))}"></div>
          <div class="field"><label>Horímetro (h)</label><input type="number" min="0" name="horimetro" value="${m.horimetro != null ? m.horimetro : (machineById(maqId) ? machineById(maqId).horimetro : 0)}"></div>
          <div class="field"><label>Status</label><select name="status">${optionList(ST_MANUT, m.status || "Aberta")}</select></div>
          <div class="field field--full"><label>Descrição do problema <span class="req">*</span></label><textarea name="descricaoProblema" placeholder="Descreva o problema ou serviço...">${escapeHtml(m.descricaoProblema || "")}</textarea><div class="field__err">Descreva o problema.</div></div>
          <div class="field field--full"><label>Solução aplicada</label><textarea name="solucaoAplicada" placeholder="Preenchida ao concluir a manutenção...">${escapeHtml(m.solucaoAplicada || "")}</textarea></div>
          <div class="field"><label>Custo (R$)</label><input type="number" min="0" step="0.01" name="custo" value="${m.custo != null ? m.custo : 0}"></div>
        </div>
      </form>`;
  }
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  function nextMaintNumber() {
    let max = 0;
    DATA.maintenances.forEach((m) => { const n = parseInt(m.id.split("-").pop(), 10); if (n > max) max = n; });
    return "MNT-2026-" + pad(max + 1, 4);
  }

  function openMaintModal(maint, prefillMachine) {
    if (!DATA.machines.length) { Toast.warning("Sem máquinas", "Cadastre uma máquina antes de abrir manutenções."); return; }
    const isEdit = !!maint;
    const overlay = Modal.open({
      title: isEdit ? "Editar Manutenção" : "Abrir Manutenção",
      subtitle: isEdit ? maint.id : "Registre uma nova ordem de serviço",
      size: "lg",
      body: maintForm(maint, prefillMachine),
      footer: `<button class="btn btn--secondary" data-action="modal-close">Cancelar</button>
               <button class="btn btn--primary" id="saveMaint">${ICON.check} ${isEdit ? "Salvar" : "Abrir manutenção"}</button>`,
    });
    const form = $("#maintForm", overlay);
    // serviço depende do tipo
    form.tipo.addEventListener("change", (e) => {
      const serv = $("#mfServico", overlay);
      serv.innerHTML = optionList(SERVICOS[e.target.value], SERVICOS[e.target.value][0]);
    });
    $("#saveMaint", overlay).addEventListener("click", () => saveMaint(form, maint));
  }

  function saveMaint(form, original) {
    const f = form.elements;
    let ok = true;
    const descOk = f.descricaoProblema.value.trim() !== ""; setFieldValidity(f.descricaoProblema, descOk); ok = ok && descOk;
    if (!ok) { Toast.error("Verifique os campos", "A descrição do problema é obrigatória."); return; }

    Loading.run(original ? "Salvando manutenção..." : "Abrindo manutenção...", 650, () => {
      const status = f.status.value;
      const payload = {
        maquinaId: f.maquinaId.value, tipo: f.tipo.value, servico: f.servico.value, responsavel: f.responsavel.value,
        prioridade: f.prioridade.value, dataAbertura: new Date(f.dataAbertura.value), dataPrevista: new Date(f.dataPrevista.value),
        horimetro: Number(f.horimetro.value) || 0, status, descricaoProblema: f.descricaoProblema.value.trim(),
        solucaoAplicada: f.solucaoAplicada.value.trim(), custo: Number(f.custo.value) || 0,
      };
      payload.dataEncerramento = status === "Concluída" ? (original && original.dataEncerramento ? original.dataEncerramento : new Date()) : null;

      if (original) {
        const prevStatus = original.status;
        Object.assign(original, payload);
        if (prevStatus !== status) addEvent("status_alterado", new Date(), CURRENT_USER, original, machineById(original.maquinaId), status);
        Toast.success("Manutenção atualizada", `${original.id} foi salva.`);
        syncMachineStatus(original.maquinaId);
      } else {
        payload.id = nextMaintNumber();
        DATA.maintenances.push(payload);
        addEvent("manut_aberta", new Date(), CURRENT_USER, payload, machineById(payload.maquinaId));
        Toast.success("Manutenção aberta", `${payload.id} registrada com sucesso.`);
        syncMachineStatus(payload.maquinaId);
      }
      DATA.events.sort((a, b) => b.datetime - a.datetime);
      Modal.close(); renderRoute(); refreshBell();
    });
  }

  /* Atualiza status da manutenção (fluxo de avanço) */
  function openAdvanceModal(id) {
    const m = maintById(id); if (!m) return;
    const overlay = Modal.open({
      title: "Atualizar status da manutenção", subtitle: `${m.id} · ${m.servico}`, size: "sm",
      body: `
        <div class="field"><label>Status atual</label><div>${maintStatusBadge(m.status)}</div></div>
        <div class="field" style="margin-top:14px"><label>Novo status <span class="req">*</span></label>
          <select id="advStatus">${optionList(ST_MANUT, m.status)}</select></div>
        <div class="field" style="margin-top:14px"><label>Observação</label><textarea id="advNote" placeholder="Comentário sobre a atualização (opcional)..."></textarea></div>`,
      footer: `<button class="btn btn--secondary" data-action="modal-close">Cancelar</button>
               <button class="btn btn--primary" id="advSave">${ICON.refresh} Atualizar</button>`,
    });
    $("#advSave", overlay).addEventListener("click", () => {
      const novo = $("#advStatus", overlay).value;
      if (novo === "Concluída" && !m.solucaoAplicada) {
        Modal.close(); openCloseModal(id); return; // exige solução → vai ao encerramento
      }
      Loading.run("Atualizando status...", 500, () => {
        m.status = novo;
        if (novo === "Concluída") m.dataEncerramento = new Date();
        addEvent("status_alterado", new Date(), CURRENT_USER, m, machineById(m.maquinaId), novo);
        DATA.events.sort((a, b) => b.datetime - a.datetime);
        syncMachineStatus(m.maquinaId);
        Toast.success("Status atualizado", `${m.id} agora está "${novo}".`);
        Modal.close(); renderRoute(); refreshBell();
      });
    });
  }

  /* Encerramento de manutenção */
  function openCloseModal(id) {
    const m = maintById(id); if (!m) return;
    const overlay = Modal.open({
      title: "Encerrar Manutenção", subtitle: `${m.id} · ${machineById(m.maquinaId) ? machineById(m.maquinaId).nome : ""}`,
      body: `
        <div class="form-grid">
          <div class="field field--full"><label>Solução aplicada <span class="req">*</span></label><textarea id="clSol" placeholder="Descreva o serviço executado...">${escapeHtml(m.solucaoAplicada || "")}</textarea><div class="field__err">Informe a solução aplicada.</div></div>
          <div class="field"><label>Custo final (R$)</label><input type="number" min="0" step="0.01" id="clCusto" value="${m.custo || 0}"></div>
          <div class="field"><label>Data de encerramento</label><input type="date" id="clData" value="${toInputDate(NOW)}"></div>
          <div class="field"><label>Horímetro no encerramento (h)</label><input type="number" min="0" id="clHori" value="${machineById(m.maquinaId) ? machineById(m.maquinaId).horimetro : m.horimetro}"></div>
        </div>`,
      footer: `<button class="btn btn--secondary" data-action="modal-close">Cancelar</button>
               <button class="btn btn--primary" id="clSave">${ICON.check} Concluir manutenção</button>`,
    });
    $("#clSave", overlay).addEventListener("click", () => {
      const sol = $("#clSol", overlay);
      if (!sol.value.trim()) { sol.closest(".field").classList.add("invalid"); Toast.error("Campo obrigatório", "Informe a solução aplicada."); return; }
      Loading.run("Encerrando manutenção...", 700, () => {
        m.solucaoAplicada = sol.value.trim();
        m.custo = Number($("#clCusto", overlay).value) || m.custo;
        m.status = "Concluída";
        m.dataEncerramento = new Date($("#clData", overlay).value || NOW);
        const maq = machineById(m.maquinaId);
        // Manutenção preventiva concluída reinicia a contagem do horímetro
        if (maq) {
          const hori = Number($("#clHori", overlay).value);
          if (!isNaN(hori) && hori > 0) maq.horimetro = hori;
          if (m.tipo === "Preventiva") maq.horimetroUltimaManut = maq.horimetro;
        }
        addEvent("manut_concluida", m.dataEncerramento, CURRENT_USER, m, maq);
        DATA.events.sort((a, b) => b.datetime - a.datetime);
        syncMachineStatus(m.maquinaId);
        Toast.success("Manutenção concluída", `${m.id} foi encerrada com sucesso.`);
        Modal.close(); renderRoute(); refreshBell();
      });
    });
  }

  async function deleteMaint(id) {
    const m = maintById(id); if (!m) return;
    const ok = await confirmDialog({ title: "Excluir manutenção", message: `Deseja excluir a ordem <b>${m.id}</b>?<br><br>Esta ação não pode ser desfeita.`, confirmText: "Excluir" });
    if (!ok) return;
    Loading.run("Excluindo...", 450, () => {
      DATA.maintenances = DATA.maintenances.filter((x) => x.id !== id);
      syncMachineStatus(m.maquinaId);
      Toast.success("Manutenção excluída", `${m.id} foi removida.`);
      renderRoute(); refreshBell();
    });
  }

  function openMaintDetail(id) {
    const m = maintById(id); if (!m) return;
    const maq = machineById(m.maquinaId);
    const aberta = !["Concluída", "Cancelada"].includes(m.status);
    Modal.open({
      title: `Manutenção ${m.id}`, subtitle: `${m.tipo} · ${m.servico}`, size: "lg",
      body: `
        <div class="detail-grid">
          <div class="detail-item"><span class="detail-item__label">Máquina</span><span class="detail-item__value">${m.maquinaId} — ${maq ? escapeHtml(maq.nome) : "—"}</span></div>
          <div class="detail-item"><span class="detail-item__label">Tipo</span><span class="detail-item__value">${tipoTag(m.tipo)}</span></div>
          <div class="detail-item"><span class="detail-item__label">Status</span><span class="detail-item__value">${maintStatusBadge(m.status)}</span></div>
          <div class="detail-item"><span class="detail-item__label">Prioridade</span><span class="detail-item__value">${priorityBadge(m.prioridade)}</span></div>
          <div class="detail-item"><span class="detail-item__label">Responsável</span><span class="detail-item__value">${escapeHtml(m.responsavel)}</span></div>
          <div class="detail-item"><span class="detail-item__label">Horímetro</span><span class="detail-item__value">${fmtHours(m.horimetro)}</span></div>
          <div class="detail-item"><span class="detail-item__label">Data de abertura</span><span class="detail-item__value">${fmtDate(m.dataAbertura)}</span></div>
          <div class="detail-item"><span class="detail-item__label">Data prevista</span><span class="detail-item__value">${fmtDate(m.dataPrevista)}</span></div>
          <div class="detail-item"><span class="detail-item__label">Encerramento</span><span class="detail-item__value">${fmtDate(m.dataEncerramento)}</span></div>
          <div class="detail-item"><span class="detail-item__label">Custo</span><span class="detail-item__value">${fmtMoney(m.custo)}</span></div>
        </div>
        <div class="detail-section-title">Descrição do problema</div>
        <p style="color:var(--gray-600)">${escapeHtml(m.descricaoProblema) || "—"}</p>
        <div class="detail-section-title">Solução aplicada</div>
        <p style="color:var(--gray-600)">${m.solucaoAplicada ? escapeHtml(m.solucaoAplicada) : "<em>Ainda não preenchida.</em>"}</p>
      `,
      footer: `<button class="btn btn--secondary" data-action="modal-close">Fechar</button>
        ${aberta ? `<button class="btn btn--secondary" data-action="advance-maintenance" data-id="${m.id}">${ICON.play} Atualizar status</button>
        <button class="btn btn--primary" data-action="close-maintenance" data-id="${m.id}">${ICON.check} Encerrar</button>`
        : `<button class="btn btn--primary" data-action="edit-maintenance" data-id="${m.id}">${ICON.edit} Editar</button>`}`,
    });
  }

  /* Recalcula o status da máquina conforme manutenções abertas */
  function syncMachineStatus(maqId) {
    const maq = machineById(maqId); if (!maq) return;
    const abertas = DATA.maintenances.filter((x) => x.maquinaId === maqId && !["Concluída", "Cancelada"].includes(x.status));
    if (!abertas.length) { if (maq.status !== "Parada") maq.status = "Operacional"; return; }
    if (abertas.some((x) => x.status === "Em Andamento")) maq.status = "Em Manutenção";
    else if (abertas.some((x) => x.status === "Aguardando Peça")) maq.status = "Aguardando Peça";
    else if (abertas.some((x) => x.tipo === "Corretiva" && x.prioridade === "Alta")) maq.status = "Parada";
    else maq.status = "Em Manutenção";
  }

  function setFieldValidity(input, valid) {
    const field = input.closest(".field"); if (!field) return;
    field.classList.toggle("invalid", !valid);
  }

  /* =========================================================
     12. RELATÓRIOS — exportação (Excel real via .xls / PDF via impressão)
     ========================================================= */
  function getReportData(rep) {
    const from = $("#repFrom") ? new Date($("#repFrom").value) : null;
    const to = $("#repTo") ? new Date($("#repTo").value + "T23:59:59") : null;
    const st = $("#repStatus") ? $("#repStatus").value : "";
    const inPeriod = (d) => (!from || d >= from) && (!to || d <= to);

    if (rep === "maquinas") {
      return {
        title: "Relatório de Máquinas",
        columns: ["Código", "Nome", "Tipo", "Fabricante", "Modelo", "Setor", "Horímetro (h)", "Status"],
        rows: DATA.machines.map((m) => [m.id, m.nome, m.tipo, m.fabricante, m.modelo, m.setor, m.horimetro, m.status]),
      };
    }
    let maints = DATA.maintenances.slice();
    if (rep === "periodo") maints = maints.filter((m) => inPeriod(new Date(m.dataAbertura)));
    if (rep === "status" && st) maints = maints.filter((m) => m.status === st);
    const title = rep === "periodo" ? `Relatório por Período (${fmtDate(from)} a ${fmtDate(to)})` : rep === "status" ? `Relatório por Status${st ? " — " + st : ""}` : "Relatório de Manutenções";
    return {
      title,
      columns: ["Nº", "Máquina", "Tipo", "Serviço", "Responsável", "Abertura", "Prevista", "Custo (R$)", "Status"],
      rows: maints.map((m) => [m.id, m.maquinaId, m.tipo, m.servico, m.responsavel, fmtDate(m.dataAbertura), fmtDate(m.dataPrevista), m.custo.toFixed(2), m.status]),
    };
  }

  function exportReport(rep, fmt) {
    if (rep === "resumo") rep = "manutencoes";
    const data = getReportData(rep);
    if (!data.rows.length) { Toast.warning("Sem dados", "Nenhum registro para os filtros selecionados."); return; }
    Loading.run(`Gerando ${fmt.toUpperCase()}...`, 900, () => {
      if (fmt === "excel") exportExcel(data);
      else exportPDF(data);
      Toast.success("Relatório gerado", `${data.title} exportado em ${fmt.toUpperCase()}.`);
    });
  }

  /* Excel: gera um arquivo .xls (tabela HTML) reconhecido pelo Excel */
  function exportExcel(data) {
    const head = data.columns.map((c) => `<th style="background:#039855;color:#fff;border:1px solid #ccc;padding:6px">${escapeHtml(c)}</th>`).join("");
    const body = data.rows.map((r) => `<tr>${r.map((c) => `<td style="border:1px solid #ccc;padding:6px">${escapeHtml(c)}</td>`).join("")}</tr>`).join("");
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"></head>
      <body><h3>AgroManut — ${escapeHtml(data.title)}</h3><table>${`<tr>${head}</tr>`}${body}</table></body></html>`;
    downloadBlob(html, `${slugify(data.title)}.xls`, "application/vnd.ms-excel");
  }

  /* PDF: abre uma janela de impressão formatada (Salvar como PDF) */
  function exportPDF(data) {
    const win = window.open("", "_blank");
    if (!win) { Toast.warning("Pop-up bloqueado", "Permita pop-ups para exportar em PDF."); return; }
    const head = data.columns.map((c) => `<th>${escapeHtml(c)}</th>`).join("");
    const body = data.rows.map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join("")}</tr>`).join("");
    win.document.write(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>${escapeHtml(data.title)}</title>
      <style>
        body{font-family:Arial,sans-serif;color:#1d2939;padding:32px}
        .hd{display:flex;align-items:center;gap:12px;border-bottom:3px solid #039855;padding-bottom:14px;margin-bottom:20px}
        .logo{width:42px;height:42px;background:#039855;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:22px}
        h1{font-size:20px;margin:0;color:#05603a} .sub{color:#667085;font-size:13px}
        table{width:100%;border-collapse:collapse;font-size:12px;margin-top:14px}
        th{background:#039855;color:#fff;text-align:left;padding:8px;border:1px solid #d0d5dd}
        td{padding:7px 8px;border:1px solid #e4e7ec}
        tr:nth-child(even) td{background:#f9fafb}
        .ft{margin-top:24px;font-size:11px;color:#98a2b3;text-align:center}
        @media print{ .noprint{display:none} }
      </style></head><body>
      <div class="hd"><div class="logo">🚜</div><div><h1>AgroManut</h1><div class="sub">${escapeHtml(data.title)} · Emitido em ${fmtDateTime(NOW)}</div></div></div>
      <p class="sub">Total de registros: <b>${data.rows.length}</b></p>
      <table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>
      <div class="ft">AgroManut — Gestão de Manutenção de Máquinas Agrícolas · Relatório gerado automaticamente</div>
      <div class="noprint" style="text-align:center;margin-top:20px"><button onclick="window.print()" style="padding:10px 20px;background:#039855;color:#fff;border:none;border-radius:8px;font-weight:600;cursor:pointer">Imprimir / Salvar PDF</button></div>
      </body></html>`);
    win.document.close();
    setTimeout(() => { try { win.focus(); win.print(); } catch (e) {} }, 400);
  }

  function downloadBlob(content, filename, type) {
    const blob = new Blob(["﻿", content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = filename; document.body.appendChild(a); a.click();
    document.body.removeChild(a); setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  const slugify = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  /* =========================================================
     13. BUSCA GLOBAL & ALERTAS
     ========================================================= */
  function bindGlobalSearch() {
    const input = $("#globalSearch"); const box = $("#searchResults");
    const run = debounce(() => {
      const q = input.value.trim().toLowerCase();
      if (!q) { box.classList.remove("show"); return; }
      const maqs = DATA.machines.filter((m) => [m.id, m.nome, m.modelo, m.setor].join(" ").toLowerCase().includes(q)).slice(0, 4);
      const mts = DATA.maintenances.filter((m) => [m.id, m.servico, m.responsavel, m.maquinaId].join(" ").toLowerCase().includes(q)).slice(0, 4);
      let html = "";
      if (maqs.length) html += maqs.map((m) => `<div class="search-result" data-action="open-machine" data-id="${m.id}"><div class="search-result__icon bg-brand c-brand">${ICON.machine}</div><div><div class="search-result__title">${m.id} — ${escapeHtml(m.nome)}</div><div class="search-result__sub">Máquina · ${m.setor}</div></div></div>`).join("");
      if (mts.length) html += mts.map((m) => `<div class="search-result" data-action="open-maintenance" data-id="${m.id}"><div class="search-result__icon bg-warning c-warning">${ICON.wrench}</div><div><div class="search-result__title">${m.id} — ${escapeHtml(m.servico)}</div><div class="search-result__sub">Manutenção · ${m.maquinaId}</div></div></div>`).join("");
      if (!html) html = `<div class="search-result__empty">Nenhum resultado para "${escapeHtml(q)}"</div>`;
      box.innerHTML = html; box.classList.add("show");
    }, 200);
    input.addEventListener("input", run);
    input.addEventListener("focus", () => { if (input.value.trim()) run(); });
    document.addEventListener("click", (e) => { if (!e.target.closest(".header__search")) box.classList.remove("show"); });
  }

  function refreshBell() {
    const count = DATA.machines.filter((m) => maintPct(m) >= 80).length;
    const badge = $("#bellBadge");
    badge.textContent = count;
    badge.style.display = count ? "grid" : "none";
  }
  function openAlertsModal() {
    const overdue = DATA.machines.filter((m) => maintPct(m) >= 100).sort((a, b) => maintPct(b) - maintPct(a));
    const soon = DATA.machines.filter((m) => maintPct(m) >= 80 && maintPct(m) < 100).sort((a, b) => maintPct(b) - maintPct(a));
    const item = (m, cls, icon, txt) => `<div class="search-result" data-action="open-machine" data-id="${m.id}" style="cursor:pointer">
        <div class="search-result__icon bg-${cls} c-${cls}">${icon}</div>
        <div><div class="search-result__title">${m.id} — ${escapeHtml(m.nome)}</div><div class="search-result__sub">${txt}</div></div></div>`;
    Modal.open({
      title: "Alertas de Manutenção", subtitle: `${overdue.length + soon.length} máquina(s) precisam de atenção`,
      body: `
        ${overdue.length ? `<div class="detail-section-title" style="margin-top:0">Vencidas (${overdue.length})</div>${overdue.map((m) => item(m, "danger", ICON.alert, `Vencida há ${fmtHours(-horasRestantes(m))}`)).join("")}` : ""}
        ${soon.length ? `<div class="detail-section-title">Próximas (${soon.length})</div>${soon.map((m) => item(m, "warning", ICON.clock, `Faltam ${fmtHours(horasRestantes(m))}`)).join("")}` : ""}
        ${!overdue.length && !soon.length ? `<div class="empty-state">${ICON.check}<h4>Tudo em dia!</h4><p>Nenhuma manutenção pendente de atenção.</p></div>` : ""}`,
      footer: `<button class="btn btn--secondary" data-action="modal-close">Fechar</button>`,
    });
  }

  /* =========================================================
     14. ROUTER & DELEGAÇÃO DE EVENTOS
     ========================================================= */
  const CURRENT_USER = "Alexssander Castro";

  function renderRoute() {
    const route = ROUTES[ui.route] ? ui.route : "dashboard";
    const r = ROUTES[route];
    $("#pageTitle").textContent = r.title;
    $("#breadcrumb").textContent = r.crumb;
    $$(".nav__item").forEach((a) => a.classList.toggle("active", a.dataset.route === route));
    r.render();
  }

  function navigate(route) {
    if (location.hash !== "#/" + route) location.hash = "#/" + route;
    else handleHash();
  }
  function handleHash() {
    const route = (location.hash.replace(/^#\//, "") || "dashboard").split("?")[0];
    ui.route = ROUTES[route] ? route : "dashboard";
    renderRoute();
    if (window.innerWidth <= 920) $("#layout").classList.remove("sidebar-open");
    window.scrollTo(0, 0);
  }

  /* Delegação global de cliques por data-action */
  function bindGlobalActions() {
    document.addEventListener("click", (e) => {
      const t = e.target.closest("[data-action]");
      if (!t) return;
      const id = t.dataset.id;
      const action = t.dataset.action;
      switch (action) {
        case "modal-close": Modal.close(); break;
        case "goto": navigate(t.dataset.route); break;
        case "refresh": Loading.run("Atualizando dados...", 600, () => { renderRoute(); Toast.info("Atualizado", "Indicadores recalculados."); }); break;

        case "new-machine": Modal.close(); openMachineModal(null); break;
        case "edit-machine": Modal.close(); openMachineModal(machineById(id)); break;
        case "open-machine": Modal.close(); $("#searchResults").classList.remove("show"); openMachineDetail(id); break;
        case "delete-machine": deleteMachine(id); break;

        case "new-maintenance": Modal.close(); openMaintModal(null); break;
        case "edit-maintenance": Modal.close(); openMaintModal(maintById(id)); break;
        case "open-maintenance": Modal.close(); $("#searchResults").classList.remove("show"); openMaintDetail(id); break;
        case "advance-maintenance": Modal.close(); openAdvanceModal(id); break;
        case "close-maintenance": Modal.close(); openCloseModal(id); break;
        case "delete-maintenance": deleteMaint(id); break;
        case "schedule-prev": Modal.close(); openMaintModal(null, id); break;

        case "sort-maq": toggleSort(ui.maquinas, t.dataset.key, viewMaquinas); break;
        case "sort-mnt": toggleSort(ui.manutencoes, t.dataset.key, viewManutencoes); break;
        case "page-maq": ui.maquinas.page = +t.dataset.page; viewMaquinas(); break;
        case "page-mnt": ui.manutencoes.page = +t.dataset.page; viewManutencoes(); break;

        case "clear-maq": Object.assign(ui.maquinas, { search: "", setor: "", tipo: "", status: "", page: 1 }); viewMaquinas(); break;
        case "clear-mnt": Object.assign(ui.manutencoes, { search: "", tipo: "", status: "", page: 1 }); viewManutencoes(); break;
        case "clear-hist": Object.assign(ui.historico, { search: "", filter: "", limit: 40 }); viewHistorico(); break;
        case "hist-more": ui.historico.limit += 40; viewHistorico(); break;

        case "export": exportReport(t.dataset.rep, t.dataset.fmt); break;
      }
    });
  }
  function toggleSort(state, key, rerender) {
    if (state.sortKey === key) state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
    else { state.sortKey = key; state.sortDir = "asc"; }
    rerender();
  }

  /* =========================================================
     15. INIT
     ========================================================= */
  function bindChrome() {
    // Recolher / abrir sidebar
    $("#menuToggle").addEventListener("click", () => {
      if (window.innerWidth <= 920) $("#layout").classList.toggle("sidebar-open");
      else $("#layout").classList.toggle("collapsed");
    });
    $("#sidebarBackdrop").addEventListener("click", () => $("#layout").classList.remove("sidebar-open"));
    $("#bellBtn").addEventListener("click", openAlertsModal);
    $("#userChip").addEventListener("click", () => Toast.info("Sessão ativa", "Alexssander Castro · Gestor de Frota"));

    // navegação por links da sidebar (hashchange cuida do resto)
    window.addEventListener("hashchange", handleHash);

    // re-render responsivo dos gráficos
    window.addEventListener("resize", debounce(() => { if (ui.route === "dashboard") renderRoute(); }, 220));

    // atalho "/" foca a busca
    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
        e.preventDefault(); $("#globalSearch").focus();
      }
    });
  }

  function init() {
    generateData();
    bindChrome();
    bindGlobalActions();
    bindGlobalSearch();
    refreshBell();
    if (!location.hash) location.hash = "#/dashboard";
    handleHash();
  }

  document.addEventListener("DOMContentLoaded", init);
})();

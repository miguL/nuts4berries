// ---------- Configuração ----------
const WHATSAPP = '351916359892';
// Folha Google publicada na Web em CSV (Ficheiro > Partilhar > Publicar na Web).
const FOLHA_CSV = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vT0GDtXS1laJ3zTZbh9rEYPPvfNsyOMBnG8iO-mlpeftoNagniQu0DVpAEcwepQYg/pub?gid=479634458&single=true&output=csv';

// ---------- Textos que mudam com o idioma da página ----------
const EN = document.documentElement.lang === 'en';
const TXT = EN ? {
  menu: 'Menu', fechar: 'Close',
  rotuloTrabalhar: 'Have you done harvest work before? (optional)', rotuloComprar: 'Which fruit, and how much? (optional)',
  msgTrabalhar: 'Hello, I would like to work on the harvest.', msgComprar: 'Hello, I would like to buy fruit.',
  nome: 'Name: ', telefone: 'Phone: ',
  enviado: 'Now just press send in WhatsApp. If it didn’t open, call +351 916 359 892.',
  ate: ' to ', deAno: ' ',
  foraTitulo: 'Want to work with us next harvest?', foraBotao: 'Tell me when it opens'
} : {
  menu: 'Menu', fechar: 'Fechar',
  rotuloTrabalhar: 'Já trabalhou na colheita? (opcional)', rotuloComprar: 'Que fruta e que quantidade? (opcional)',
  msgTrabalhar: 'Olá, gostaria de trabalhar na colheita.', msgComprar: 'Olá, gostaria de comprar fruta.',
  nome: 'Nome: ', telefone: 'Telefone: ',
  enviado: 'Falta só carregar em enviar no WhatsApp. Se não abriu, ligue para 916 359 892.',
  ate: ' a ', deAno: ' de ',
  foraTitulo: 'Quer trabalhar connosco na próxima colheita?', foraBotao: 'Avisem-me quando abrir'
};
const MESES = { janeiro: 'January', fevereiro: 'February', março: 'March', abril: 'April', maio: 'May', junho: 'June', julho: 'July', agosto: 'August', setembro: 'September', outubro: 'October', novembro: 'November', dezembro: 'December' };
const mes = (m) => EN ? MESES[(m || '').toLowerCase()] || m : m;

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

// ---------- Menu ----------
const menu = $('#menu');
const botaoMenu = $('.menu-botao');
function abrirMenu(aberto) {
  menu.classList.toggle('aberto', aberto);
  botaoMenu.setAttribute('aria-expanded', aberto);
  botaoMenu.textContent = aberto ? TXT.fechar : TXT.menu;
}
botaoMenu.addEventListener('click', () => abrirMenu(!menu.classList.contains('aberto')));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) abrirMenu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') abrirMenu(false); });

// ---------- Formulário: abre o WhatsApp com a mensagem escrita ----------
const form = $('#formulario');
function atualizarFormulario() {
  $('#rotulo-mensagem').textContent = form.motivo.value === 'trabalhar'
    ? TXT.rotuloTrabalhar : TXT.rotuloComprar;
}
form.addEventListener('change', atualizarFormulario);
$$('[data-motivo]').forEach((b) => b.addEventListener('click', () => {
  form.motivo.value = b.dataset.motivo;
  atualizarFormulario();
}));
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const inicio = form.motivo.value === 'trabalhar'
    ? TXT.msgTrabalhar : TXT.msgComprar;
  const texto = [inicio, TXT.nome + form.nome.value.trim(), TXT.telefone + form.telefone.value.trim(), form.mensagem.value.trim()]
    .filter(Boolean).join('\n');
  window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
  $('#estado').textContent = TXT.enviado;
});

// ---------- Calendário em forma de laranja ----------
const NOMES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
// Valores de reserva, usados enquanto a folha Google não responde
let epocas = { framboesa: [2, 11], amora: [3, 9], recrutamento: null };
let escolhido = new Date().getMonth();
const dentro = (m, e) => !!e && (e[0] <= e[1] ? m >= e[0] && m <= e[1] : m >= e[0] || m <= e[1]);
function desenharCalendario() {
  $$('.mes').forEach((g) => {
    const m = +g.dataset.mes, f = dentro(m, epocas.framboesa), a = dentro(m, epocas.amora);
    g.classList.toggle('tem-framboesa', f);
    g.classList.toggle('tem-amora', a);
    g.classList.toggle('escolhido', m === escolhido);
    g.setAttribute('aria-pressed', m === escolhido);
    g.setAttribute('aria-label', NOMES[m] + ': ' + ([f && 'framboesas', a && 'amoras'].filter(Boolean).join(' e ') || 'sem fruta'));
  });
  const f = dentro(escolhido, epocas.framboesa), a = dentro(escolhido, epocas.amora);
  const fruta = [f && 'framboesas', a && 'amoras'].filter(Boolean).join(' e ');
  $('#resposta').textContent = 'Em ' + NOMES[escolhido] + (fruta ? ' há ' + fruta : ' as plantas descansam')
    + (dentro(escolhido, epocas.recrutamento) ? ', e precisamos de gente para a colheita.' : '.');
}
$$('.mes').forEach((g) => {
  const escolher = () => { escolhido = +g.dataset.mes; desenharCalendario(); };
  g.addEventListener('click', escolher);
  g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); escolher(); } });
});
desenharCalendario();

// ---------- Dados da folha Google ----------
function lerCSV(texto) {
  const linhas = [];
  let linha = [], campo = '', aspas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (aspas) {
      if (c !== '"') campo += c;
      else if (texto[i + 1] === '"') { campo += '"'; i++; }
      else aspas = false;
    } else if (c === '"') aspas = true;
    else if (c === ',') { linha.push(campo); campo = ''; }
    else if (c === '\n') { linha.push(campo); linhas.push(linha); linha = []; campo = ''; }
    else if (c !== '\r') campo += c;
  }
  linha.push(campo);
  linhas.push(linha);
  return linhas;
}

function lerFolha(texto) {
  const linhas = lerCSV(texto).map((l) => l.map((c) => c.trim()));
  const eChave = (c) => c.toLowerCase().startsWith('chave');
  const topo = linhas.findIndex((l) => l.includes('Valor') && l.some(eChave));
  if (topo < 0) throw new Error('Cabeçalho da folha não encontrado');
  const valor = linhas[topo].indexOf('Valor'), chave = linhas[topo].findIndex(eChave);
  return Object.fromEntries(linhas.slice(topo + 1).filter((l) => l[chave]).map((l) => [l[chave], l[valor] || '']));
}

function aplicar(d) {
  const periodo = (nome) => {
    const a = d[nome + '_mes_inicio'], b = d[nome + '_mes_fim'];
    return a && b ? mes(a) + TXT.ate + mes(b) : '';
  };
  const recruta = !/^n[aã]o$/i.test(d.recrutamento || '');
  const valores = {
    framboesa_periodo: periodo('framboesa'), framboesa_variedades: d.framboesa_variedades,
    amora_periodo: periodo('amora'), amora_variedades: d.amora_variedades,
    recrutamento_periodo: recruta && periodo('recrutamento')
      ? periodo('recrutamento') + (d.campanha_ano ? TXT.deAno + d.campanha_ano : '') : ''
  };
  $$('[data-folha]').forEach((el) => {
    const v = valores[el.dataset.folha];
    if (!v) return;
    el.textContent = v[0].toUpperCase() + v.slice(1);
    el.parentElement.hidden = false;
  });
  const meses = (nome) => {
    const e = [d[nome + '_mes_inicio'], d[nome + '_mes_fim']].map((m) => NOMES.indexOf((m || '').toLowerCase()));
    return e.includes(-1) ? null : e;
  };
  epocas = { framboesa: meses('framboesa') || epocas.framboesa, amora: meses('amora') || epocas.amora, recrutamento: recruta ? meses('recrutamento') : null };
  desenharCalendario();
  if (!recruta) {
    $('#trabalho-titulo').textContent = TXT.foraTitulo;
    $('#trabalho-botao').textContent = TXT.foraBotao;
  }
}

fetch(FOLHA_CSV)
  .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
  .then((t) => aplicar(lerFolha(t)))
  .catch((erro) => console.warn('Folha Google indisponível:', erro));

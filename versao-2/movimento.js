// Movimento suave ao descer a página. O site não depende deste ficheiro:
// sem ele, ou com "reduzir movimento" ligado no sistema, fica tudo parado no sítio certo.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const entre = (v, a, b) => Math.min(b, Math.max(a, v));
  const todos = (s) => [...document.querySelectorAll(s)];

  // Cada item diz onde devia estar (0 a 1) e como se desenha
  const itens = [];
  const juntar = (el, zona, alvo, pintar) => itens.push({ el, zona, alvo, pintar, v: null });

  // Quanto do ecrã a zona já atravessou: 0 ao entrar por baixo, 1 ao sair por cima
  const travessia = (r, h) => entre((h - r.top) / (h + r.height), 0, 1);

  // Fotos e gravuras: a imagem desliza devagar dentro da sua moldura
  const moldura = (img, centro) => juntar(img, img, travessia, (v) => {
    const folga = Math.max(0, img.offsetWidth * img.naturalHeight / (img.naturalWidth || 1) - img.offsetHeight);
    const lugar = entre(centro + (v - .5) * .9, 0, 1);
    img.style.objectPosition = '50% ' + Math.round(-folga * lugar) + 'px';
  });
  todos('.revenda img').forEach((i) => moldura(i, .42));
  todos('.trabalho img').forEach((i) => moldura(i, .6));
  todos('.camada img').forEach((i) => moldura(i, .4));

  // Abertura: a framboesa fica um pouco para trás
  todos('.abertura-fruta').forEach((i) => juntar(i, i.parentElement,
    (r) => entre(-r.top / r.height, 0, 1),
    (v) => { i.style.translate = '0 ' + Math.round(v * 90) + 'px'; }));

  // A mão e as plantas saem da terra
  const terra = document.querySelector('.superficie');
  const nascer = (atraso) => (r, h) => {
    const t = entre((h - r.bottom + r.height * .55) / (h * .55) - atraso, 0, 1);
    return 1 - (1 - t) * (1 - t);
  };
  todos('.mao').forEach((i) => juntar(i, terra, nascer(0), (v) => { i.style.translate = '0 ' + ((1 - v) * 26).toFixed(2) + '%'; }));
  todos('.plantas img').forEach((i, n) => juntar(i, terra, nascer(.12 + n % 3 * .1),
    (v) => { i.style.translate = '0 ' + ((1 - v) * 105).toFixed(2) + '%'; }));

  // A raiz cresce à medida que se escava
  todos('.raiz').forEach((r) => juntar(r, r, (c, h) => entre((h * .78 - c.top) / c.height, 0, 1),
    (v) => { r.style.clipPath = 'inset(-20px -60% ' + ((1 - v) * 100).toFixed(2) + '% -60%)'; }));

  // O ramo de amendoeira balança; as mãos chegam-se à frente
  todos('.amendoal img').forEach((i) => juntar(i, i.parentElement, travessia, (v) => {
    i.style.transformOrigin = '50% 100%';
    i.style.rotate = ((v - .5) * 7).toFixed(2) + 'deg';
  }));
  todos('.maos').forEach((i) => juntar(i, i.parentElement, (r, h) => entre((h - r.top) / r.height, 0, 1),
    (v) => { i.style.translate = '0 ' + Math.round((1 - v) * 60) + 'px'; }));

  let pedido = 0;
  function quadro() {
    pedido = 0;
    const h = innerHeight;
    let falta = false;
    const zonas = new Map();
    itens.forEach((i) => { if (!zonas.has(i.zona)) zonas.set(i.zona, i.zona.getBoundingClientRect()); });
    itens.forEach((i) => {
      const r = zonas.get(i.zona);
      const alvo = i.alvo(r, h);
      const perto = r.bottom > -h && r.top < 2 * h;
      // Aproxima-se aos poucos do sítio certo, para não andar aos saltos com a roda do rato
      const novo = i.v === null || !perto || Math.abs(alvo - i.v) < .0015 ? alvo : i.v + (alvo - i.v) * .14;
      if (novo !== i.v) { i.v = novo; i.pintar(novo); }
      if (novo !== alvo) falta = true;
    });
    if (falta) pedir();
  }
  function pedir() { pedido = pedido || requestAnimationFrame(quadro); }
  const refazer = () => { itens.forEach((i) => { i.v = null; }); pedir(); };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', refazer);
  addEventListener('load', refazer);
  todos('.revenda img, .trabalho img, .camada img').forEach((i) => i.addEventListener('load', refazer));
  quadro();
})();

// A história da terra, contada do princípio para o fim: cada época assenta por cima da anterior.
// No fim rebentam as plantas e a mão.
// Com "reduzir movimento" ligado mostra-se logo o corte completo. Sem este ficheiro ficam só os textos.
(() => {
  const seccao = document.getElementById('terra');
  if (!seccao) return;
  const palco = seccao.querySelector('.palco');
  const passos = [...seccao.querySelectorAll('.passos > li')];
  const solo = seccao.querySelector('.solo');
  const camadas = [...solo.querySelectorAll('.camada')];
  const desenhos = camadas.map((c) => c.querySelector('img'));
  const nomes = [...solo.querySelectorAll('.nomes span')];
  const canteiro = solo.querySelector('.rebentos');
  const rebentos = [...canteiro.querySelectorAll('img')];
  const parada = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FIM = passos.length - 1;
  seccao.classList.add('montada', parada ? 'parada' : 'animada');

  // Altura de cada camada em cada passo, em fração do ecrã, da mais antiga para a mais recente
  const ESTREITO = [
    [.30, 0, 0, 0],
    [.50, 0, 0, 0],
    [.085, .45, 0, 0],
    [.08, .08, .42, 0],
    [.075, .075, .075, .38],
    [.12, .12, .12, .12]
  ];
  // No computador a terra tem uma coluna só para ela, e as gravuras abrem quase por inteiro
  const LARGO = [
    [.52, 0, 0, 0],
    [.88, 0, 0, 0],
    [.13, .75, 0, 0],
    [.10, .11, .67, 0],
    [.09, .09, .10, .60],
    [.13, .13, .13, .13]
  ];
  const computador = matchMedia('(min-width: 861px)');
  // Que parte da gravura se vê no topo da camada: aberta e já assente
  const VISTA = [[.07, .15], [.07, .13], [.03, .15], [.07, .19]];

  const entre = (v, a, b) => Math.min(b, Math.max(a, v));
  const mistura = (a, b, t) => a + (b - a) * t;
  let alto = 0, largo = 0, alturas = ESTREITO;

  function medir() {
    alto = solo.offsetHeight;
    largo = desenhos[0].offsetWidth;
    // Em ecrãs baixos a terra encolhe, para nunca tapar o texto
    alturas = (computador.matches && !parada ? LARGO : ESTREITO).map((linha, i) => {
      if (parada || computador.matches) return linha;
      const soma = linha.reduce((a, b) => a + b, 0);
      const texto = passos[i].offsetTop + passos[i].offsetHeight + 44;
      return linha.map((v) => v * Math.min(1, (1 - texto / alto) / soma));
    });
    solo.style.setProperty('--chao', (alturas[FIM].reduce((a, b) => a + b, 0) * alto) + 'px');
  }

  function pintar(p) {
    const k = Math.min(FIM - 1, Math.floor(p));
    const bruto = computador.matches ? p - k : entre((p - k - .3) / .55, 0, 1);
    const t = bruto * bruto * (3 - 2 * bruto);
    let topo = alto;
    camadas.forEach((c, i) => {
      const h = mistura(alturas[k][i], alturas[k + 1][i], t) * alto;
      topo -= h;
      const nova = 1 - entre(h / (alto * .08), 0, 1);
      c.style.transform = `translateY(${(topo + nova * 40).toFixed(1)}px)`;
      const aberta = entre((h / alto - .12) / .26, 0, 1);
      desenhos[i].style.transform = `translate(-50%, ${(-mistura(VISTA[i][1], VISTA[i][0], aberta) * largo).toFixed(1)}px)`;
      // O nome aparece quando a camada já tem outra por cima, ou no corte final
      const tapada = i < 3 && mistura(alturas[k][i + 1], alturas[k + 1][i + 1], t) > .2;
      nomes[i].style.transform = `translateY(${topo.toFixed(1)}px)`;
      nomes[i].classList.toggle('visto', p > FIM - .4 || (tapada && aberta < .25));
    });
    const nasce = entre((p - FIM + .45) / .45, 0, 1);
    canteiro.style.visibility = nasce ? 'visible' : 'hidden';
    rebentos.forEach((r, i) => {
      const n = entre(nasce * 1.5 - i % 4 * .16, 0, 1);
      r.style.transform = `translateY(${((1 - n) * (1 - n) * 112).toFixed(1)}%)`;
    });
    const ativo = Math.round(computador.matches ? p : p - .08);
    passos.forEach((li, i) => li.classList.toggle('ativo', i === ativo));
  }

  if (parada) {
    const montar = () => { medir(); pintar(FIM); };
    montar();
    addEventListener('resize', montar);
    return;
  }

  let agora = null, pedido = 0, antes = 0;
  function quadro(hora) {
    pedido = 0;
    const r = seccao.getBoundingClientRect();
    // Chega ao fim um pouco antes de a secção acabar, para o último passo ter tempo de ser visto
    const p = Math.min(FIM, entre(-r.top / (r.height - alto), 0, 1) * (FIM + .7));
    const longe = r.bottom < 0 || r.top > innerHeight;
    // No telemóvel as camadas seguem o dedo. No computador cada época faz a passagem completa
    // e para, porque a roda do rato anda aos saltos e deixava-as a meio.
    const alvo = computador.matches ? Math.round(p) : p;
    if (agora === null || longe) agora = alvo;
    else if (computador.matches) {
      // Num salto grande mostra só a última passagem
      if (Math.abs(alvo - agora) > 2) agora = alvo - Math.sign(alvo - agora);
      const passo = Math.min(50, antes ? hora - antes : 16) / 1000 * Math.max(1.15, Math.abs(alvo - agora) * 1.6);
      agora = Math.abs(alvo - agora) <= passo ? alvo : agora + Math.sign(alvo - agora) * passo;
    } else agora = Math.abs(alvo - agora) < .003 ? alvo : agora + (alvo - agora) * .16;
    pintar(agora);
    antes = agora !== alvo ? hora : 0;
    if (agora !== alvo) pedir();
  }
  function pedir() { pedido = pedido || requestAnimationFrame(quadro); }
  const refazer = () => { medir(); agora = null; pedir(); };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', refazer);
  document.fonts?.ready.then(refazer);
  medir();
  quadro(0);
})();

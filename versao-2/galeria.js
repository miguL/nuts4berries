// ---------- Galeria ----------
// O site não depende deste ficheiro: sem ele, ou sem fotos, a secção não aparece.
//
// Para usar fotos verdadeiras: criar na folha Google um separador "Galeria" com as colunas
// Foto | Legenda | Legenda EN, publicá-lo em CSV e colar o link aqui.
const GALERIA_CSV = '';

(() => {
  const seccao = document.getElementById('galeria');
  if (!seccao) return;
  const pasta = new URL('galeria/', document.currentScript.src).href;
  const en = document.documentElement.lang === 'en';
  const T = en
    ? { abrir: 'Open photo: ', foto: 'Photo', fechar: 'Close', antes: 'Previous photo', depois: 'Next photo' }
    : { abrir: 'Abrir foto: ', foto: 'Foto', fechar: 'Fechar', antes: 'Foto anterior', depois: 'Foto seguinte' };

  // Fotos da pasta "galeria". Deixam de ser usadas quando GALERIA_CSV tiver um link.
  const FOTOS = [
    ['familia.jpg', 'Os mais novos também vêm ver a fruta', 'The youngest come to see the fruit too'],
    ['baldes.jpg', 'Dois baldes cheios', 'Two full buckets'],
    ['produtor.jpg', 'Escondido entre as framboesas', 'Hidden among the raspberries'],
    ['mao.jpg', 'Acabada de colher', 'Just picked'],
    ['framboesa.jpg', 'Mesmo no ponto', 'Just right'],
    ['estufa.jpg', 'O corredor das framboesas', 'The raspberry aisle'],
    ['copo.jpg', 'Da planta para o copo', 'From the plant to the cup'],
    ['caixas.jpg', 'Prontas para seguir', 'Ready to go'],
    ['cacho.jpg', 'Umas maduras, outras quase', 'Some ripe, some nearly there']
  ].map(([f, pt, ing]) => ({ url: pasta + f, legenda: en ? ing : pt }));

  // Os links de partilha do Google Drive não são imagens; isto transforma-os
  function endereco(link) {
    const id = /drive\.google\.com/.test(link) && (link.match(/\/d\/([\w-]+)/) || link.match(/[?&]id=([\w-]+)/));
    if (id) return 'https://drive.google.com/thumbnail?id=' + id[1] + '&sz=w1600';
    return /^https:\/\//.test(link) ? link : '';
  }

  // lerCSV vem do site.js
  function lerLista(texto) {
    const linhas = lerCSV(texto).map((l) => l.map((c) => c.trim()));
    const topo = linhas.findIndex((l) => l.includes('Foto'));
    if (topo < 0) return [];
    const col = (nome) => linhas[topo].indexOf(nome);
    return linhas.slice(topo + 1).map((l) => ({
      url: endereco(l[col('Foto')] || ''),
      legenda: (en && l[col('Legenda EN')]) || l[col('Legenda')] || ''
    })).filter((f) => f.url);
  }

  const criar = (tag, classe, texto) => {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto) e.textContent = texto;
    return e;
  };
  const botao = (classe, texto, nome, acao) => {
    const b = criar('button', classe, texto);
    b.type = 'button';
    b.setAttribute('aria-label', nome);
    b.addEventListener('click', acao);
    return b;
  };

  function mostrar(fotos) {
    if (!fotos.length) return;
    const tira = criar('ul', 'galeria-tira');

    // Foto em grande
    const janela = criar('dialog', 'galeria-janela');
    const grande = criar('img');
    const texto = criar('p');
    let atual = 0;
    const ver = (i) => {
      atual = (i + fotos.length) % fotos.length;
      grande.src = fotos[atual].url;
      grande.alt = fotos[atual].legenda || T.foto;
      texto.textContent = fotos[atual].legenda;
    };
    janela.append(grande, texto,
      botao('galeria-antes', '‹', T.antes, () => ver(atual - 1)),
      botao('galeria-depois', '›', T.depois, () => ver(atual + 1)),
      botao('galeria-fechar', '×', T.fechar, () => janela.close()));
    janela.addEventListener('click', (e) => { if (e.target === janela) janela.close(); });
    janela.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') ver(atual - 1);
      if (e.key === 'ArrowRight') ver(atual + 1);
    });

    fotos.slice().forEach((foto) => {
      const li = criar('li');
      const img = criar('img');
      img.loading = 'lazy';
      img.alt = '';
      // Uma foto que falhe sai da galeria; se falharem todas, sai a secção
      img.addEventListener('error', () => {
        li.remove();
        fotos.splice(fotos.indexOf(foto), 1);
        if (!fotos.length) seccao.hidden = true;
      });
      img.src = foto.url;
      const abrir = botao('', '', T.abrir + (foto.legenda || T.foto), () => { ver(fotos.indexOf(foto)); janela.showModal(); });
      abrir.append(img);
      if (foto.legenda) abrir.append(criar('span', 'galeria-legenda', foto.legenda));
      li.append(abrir, criar('i', 'mola'), criar('i', 'mola'));
      tira.append(li);
    });

    const andar = (s) => () => tira.scrollBy({ left: s * tira.clientWidth * .8, behavior: 'smooth' });
    const setas = criar('div', 'galeria-setas');
    setas.append(botao('', '‹', T.antes, andar(-1)), botao('', '›', T.depois, andar(1)));
    seccao.querySelector('.galeria-topo').append(setas);
    seccao.append(tira, janela);
    seccao.hidden = false;
    // A corda abana quando se passam as fotos
    let antes = 0, vento = 0, pedido = 0;
    const abanar = () => {
      const v = Math.max(-5, Math.min(5, (tira.scrollLeft - antes) * .16));
      antes = tira.scrollLeft;
      vento += (v - vento) * .14;
      tira.style.setProperty('--vento', vento.toFixed(2) + 'deg');
      pedido = Math.abs(vento) > .02 || v ? requestAnimationFrame(abanar) : 0;
    };
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      tira.addEventListener('scroll', () => { pedido = pedido || requestAnimationFrame(abanar); }, { passive: true });
    }

    // Com o rato também se pode arrastar
    let inicio = null, arrastou = false;
    tira.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && !e.button) { inicio = [e.clientX, tira.scrollLeft]; arrastou = false; } });
    addEventListener('pointermove', (e) => {
      if (!inicio) return;
      if (Math.abs(e.clientX - inicio[0]) > 5) { arrastou = true; tira.classList.add('a-arrastar'); }
      if (arrastou) tira.scrollLeft = inicio[1] - (e.clientX - inicio[0]);
    });
    addEventListener('pointerup', () => { inicio = null; tira.classList.remove('a-arrastar'); });
    tira.addEventListener('dragstart', (e) => e.preventDefault());
    tira.addEventListener('click', (e) => { if (arrastou) { e.preventDefault(); e.stopPropagation(); arrastou = false; } }, true);

    const cabeTudo = () => { setas.hidden = tira.scrollWidth <= tira.clientWidth + 2; };
    cabeTudo();
    addEventListener('resize', cabeTudo);
  }

  if (!GALERIA_CSV) mostrar(FOTOS);
  else fetch(GALERIA_CSV)
    .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
    .then((t) => mostrar(lerLista(t)))
    .catch((erro) => console.warn('Galeria indisponível:', erro));
})();

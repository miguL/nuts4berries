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

  // Exemplos, só para mostrar como fica. Deixam de ser usados quando GALERIA_CSV tiver um link.
  const EXEMPLOS = [
    ['exemplo-estufa.jpg', 'O corredor das framboesas', 'The raspberry aisle'],
    ['exemplo-equipa.jpg', 'Exemplo: a equipa', 'Example: the team'],
    ['exemplo-caixas.jpg', 'Prontas para seguir', 'Ready to go'],
    ['exemplo-retrato.jpg', 'Exemplo: um retrato', 'Example: a portrait'],
    ['exemplo-framboesa.jpg', 'Ainda verdes, quase no ponto', 'Still green, almost there'],
    ['exemplo-mesa.jpg', 'Exemplo: a família', 'Example: the family'],
    ['exemplo-amendoa.jpg', 'Amendoeira em flor', 'Almond tree in bloom']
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
      li.append(abrir);
      if (foto.legenda) li.append(criar('p', '', foto.legenda));
      tira.append(li);
    });

    const andar = (s) => () => tira.scrollBy({ left: s * tira.clientWidth * .8, behavior: 'smooth' });
    const setas = criar('div', 'galeria-setas');
    setas.append(botao('', '‹', T.antes, andar(-1)), botao('', '›', T.depois, andar(1)));
    seccao.querySelector('.galeria-topo').append(setas);
    seccao.append(tira, janela);
    seccao.hidden = false;
    const cabeTudo = () => { setas.hidden = tira.scrollWidth <= tira.clientWidth + 2; };
    cabeTudo();
    addEventListener('resize', cabeTudo);
  }

  if (!GALERIA_CSV) mostrar(EXEMPLOS);
  else fetch(GALERIA_CSV)
    .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
    .then((t) => mostrar(lerLista(t)))
    .catch((erro) => console.warn('Galeria indisponível:', erro));
})();

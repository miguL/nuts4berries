// História animada: as gravuras transformam-se à medida que se desce a página.
// Sem JavaScript, ou com "reduzir movimento" ligado, fica a grelha normal das quatro gravuras.
(() => {
  const seccao = document.querySelector('#sobre');
  const lista = seccao.querySelector('.historia');
  const passos = [...lista.children];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !CSS.supports('mask-image', 'radial-gradient(#000, #000)')) return;

  // Monta o palco: gravuras empilhadas de um lado, textos do outro
  const quadro = document.createElement('div');
  quadro.className = 'quadro';
  passos.forEach((li) => { const img = li.querySelector('img'); img.loading = 'eager'; quadro.append(img); });
  const foto = new Image();
  foto.src = seccao.dataset.fotoFinal;
  foto.alt = '';
  quadro.append(foto);
  const imagens = [...quadro.children];

  const palco = document.createElement('div');
  palco.className = 'palco';
  const percurso = document.createElement('div');
  percurso.className = 'percurso';
  percurso.style.setProperty('--passos', imagens.length - 1);
  lista.replaceWith(percurso);
  palco.append(quadro, lista);
  percurso.append(palco);
  seccao.classList.add('animada');

  const entre = (v, a, b) => Math.min(b, Math.max(a, v));
  let pedido = 0;
  function desenhar() {
    pedido = 0;
    const r = percurso.getBoundingClientRect();
    const topo = parseFloat(getComputedStyle(palco).top) || 0;
    const curso = r.height - palco.offsetHeight;
    const p = entre((topo - r.top) / curso, 0, 1) * (imagens.length - 1);
    // Cada imagem nasce no fundo do caminho e cresce até encher o quadro
    imagens.forEach((img, i) => {
      if (!i) return;
      const t = entre((p - (i - 1) - 0.22) / 0.62, 0, 1);
      const raio = t * t * (3 - 2 * t) * 112;
      img.style.visibility = t ? 'visible' : 'hidden';
      const m = t >= 1 ? 'none' : `radial-gradient(circle farthest-corner at 50% 26%, #000 ${raio - 7}%, transparent ${raio}%)`;
      img.style.webkitMaskImage = m;
      img.style.maskImage = m;
    });
    const ativo = Math.min(passos.length - 1, Math.floor(p + 0.45));
    passos.forEach((li, i) => li.classList.toggle('ativo', i === ativo));
    lista.style.setProperty('--avanco', entre(p / (passos.length - 1), 0, 1));
  }
  const pedir = () => { pedido = pedido || requestAnimationFrame(desenhar); };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  desenhar();
})();

// Camada de demonstração Diferent Spots, etiqueta e troca de versões.
// É tudo provisório. Para tirar: apagar a pasta "demonstracao" e, em cada página, as duas linhas que a chamam.
(function () {
  // Data limite da demonstração, por exemplo '31 de janeiro de 2027'. Vazia, a frase não aparece.
  var DISPONIVEL_ATE = '';
  var DISPONIVEL_ATE_EN = '';

  var CHAVE = 'ds-demo-nuts4berries';
  var guiao = document.currentScript;
  var base = guiao.src.replace(/demonstracao\/[^\/]*$/, '');
  var versao = guiao.dataset.versao;
  var doc = document.documentElement;
  var en = doc.lang === 'en';
  var ate = en ? DISPONIVEL_ATE_EN : DISPONIVEL_ATE;
  var T = en ? {
    camada: 'Demonstration site', etiqueta: 'Demonstration', titulo: 'A website proposal for <span>Nuts 4 Berries</span>',
    nota: 'Not the official website.' + (ate ? ' Available until ' + ate + '.' : ''), por: 'Made by', ver: 'View the demo', de: 'by Diferent Spots',
    versao: 'Version ', versoes: 'Versions', rodape: 'This is a demonstration, not the official Nuts 4 Berries website.', form: 'This is a demonstration: the form doesn\u2019t send anything yet.'
  } : {
    camada: 'Site de demonstração', etiqueta: 'Demonstração', titulo: 'Proposta de site para a <span>Nuts 4 Berries</span>',
    nota: 'Não é o site oficial.' + (ate ? ' Disponível até ' + ate + '.' : ''), por: 'Criado por', ver: 'Ver a demonstração', de: 'por Diferent Spots',
    versao: 'Versão ', versoes: 'Versões', rodape: 'Isto é uma demonstração, não é o site oficial da Nuts 4 Berries.', form: 'Isto é uma demonstração: o formulário ainda não envia.'
  };

  // Pede ao Google que não mostre estas páginas
  var robots = document.createElement('meta');
  robots.name = 'robots';
  robots.content = 'noindex, nofollow';
  document.head.appendChild(robots);

  // ---------- Camada de abertura, uma vez por sessão ----------
  var vista = false;
  try { vista = !!sessionStorage.getItem(CHAVE); } catch (e) {}
  if (!vista) {
    doc.classList.add('intro');
    guiao.insertAdjacentHTML('afterend',
      '<div class="intro-layer" role="dialog" aria-modal="true" aria-label="' + T.camada + '">'
      + '<div class="intro-spots" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>'
      + '<div class="intro-box"><p class="intro-tag">' + T.etiqueta + '</p><p class="intro-title">' + T.titulo + '</p><p class="intro-note">' + T.nota + '</p>'
      + '<div class="intro-foot"><p class="intro-by"><span class="by">' + T.por + '</span><span class="dslogo" role="img" aria-label="Diferent Spots"><b>d<span class="i">ı<span class="dot"></span></span><span class="f"><span class="ghost" aria-hidden="true">f</span><span>f</span></span>erent</b><span class="l"> spots</span></span></p>'
      + '<button type="button" class="intro-go">' + T.ver + '</button></div></div>'
      + '<div class="intro-bar" aria-hidden="true"></div></div><div class="intro-band" aria-hidden="true"></div>');
    var camada = document.querySelector('.intro-layer');
    var faixa = document.querySelector('.intro-band');
    var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var saiu = false;
    var tecla = function (e) { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); sair(); } };
    var sair = function () {
      if (saiu) return;
      saiu = true;
      document.removeEventListener('keydown', tecla);
      camada.classList.add('out');
      faixa.classList.add('out');
      try { sessionStorage.setItem(CHAVE, '1'); } catch (e) {}
      setTimeout(function () { doc.classList.remove('intro'); }, calmo ? 0 : 420);
      setTimeout(function () { camada.remove(); faixa.remove(); }, 1500);
    };
    camada.addEventListener('click', sair);
    document.addEventListener('keydown', tecla);
    camada.querySelector('.intro-go').focus({ preventScroll: true });
    setTimeout(sair, 4700);
  }

  document.addEventListener('DOMContentLoaded', function () {
    // ---------- Etiqueta e troca de versões ----------
    var outra = versao === '1' ? '2' : '1';
    var destino = base + 'versao-' + outra + (en ? '/en' : '') + '/index.html';
    var barra = document.createElement('div');
    barra.className = 'demo-barra';
    var item = function (v) {
      return v === versao ? '<span aria-current="true">' + T.versao + v + '</span>' : '<a href="' + destino + '">' + T.versao + v + '</a>';
    };
    barra.innerHTML = '<a class="demo-tag" href="https://diferentspots.com" target="_blank" rel="noopener"><i></i><span>' + T.etiqueta + '</span><span class="by">' + T.de + '</span></a>'
      + '<nav class="demo-versoes" aria-label="' + T.versoes + '">' + item('1') + item('2') + '</nav>';
    document.body.appendChild(barra);

    // Abre a outra versão na secção que está agora no ecrã
    var pares = [['inicio', 'inicio'], ['sobre', 'terra'], ['producao', 'fruta'], ['trabalho', 'trabalho'], ['galeria', 'galeria'], ['contactos', 'contactos']];
    barra.querySelector('.demo-versoes a').addEventListener('click', function () {
      var alvo = 'inicio', topo = -Infinity;
      pares.forEach(function (p) {
        var s = document.getElementById(versao === '1' ? p[0] : p[1]);
        if (!s || s.hidden) return;
        var y = s.getBoundingClientRect().top;
        if (y <= innerHeight / 2 && y > topo) { topo = y; alvo = versao === '1' ? p[1] : p[0]; }
      });
      this.href = destino + (alvo === 'inicio' ? '' : '#' + alvo);
    });

    // ---------- Nota no rodapé e formulário desligado ----------
    var nota = document.createElement('span');
    nota.className = 'demo-nota';
    nota.textContent = T.rodape;
    document.querySelector('.legal').appendChild(nota);
    document.getElementById('formulario').addEventListener('submit', function (e) {
      e.preventDefault();
      e.stopImmediatePropagation();
      document.getElementById('estado').textContent = T.form;
    }, true);
  });
})();

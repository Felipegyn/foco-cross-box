/*
 * TARGET LOCK — FOCO NO ALVO  (v2 · Cinematic Performance Experience)
 * Abertura do portal FOCO CROSS BOX com o próprio símbolo da academia.
 * Evolução da v1 (05/11/2026): mesma geometria oficial, mesmas camadas SVG,
 * agora em ~3 s e com avanço automático para o Hero (sem clique obrigatório).
 *
 *   Cena 01 Expectativa      — fundo industrial com foto real do FOCO em baixa opacidade
 *   Cena 02 Formação do alvo — anéis desenhados por SVG (externo laranja, internos brancos)
 *   Cena 03 Trajetória       — a flecha oficial entra pela diagonal superior direita
 *   Cena 04 Impacto          — pulso, onda de energia, luz laranja, vibração discreta e poucas partículas
 *   Cena 05 Formação da marca— o alvo vai para a posição do logotipo e FOCO CROSSBOX surge na horizontal
 *   Cena 06 Transição        — o Hero (vídeo real) se abre num círculo a partir do centro do alvo
 *
 * Web Animations API nativa, sem dependências. Tempos, curvas e intensidades em
 * FOCO_CONFIG.portal (assets/js/config.js). O estado final de cada animação é exatamente
 * o logotipo original (transformações nulas).
 */
(function () {
  "use strict";

  var PADRAO = {
    autoAvancar: true,          // ao terminar, abre o conteúdo sozinho (não bloqueia o visitante)
    pausaFinal: 120,            // respiro entre a marca formada e a transição (ms)
    escalaInicial: { desktop: 1.3, celular: 1.6 },
    cena1: { fotoOpacidade: 0.24, fotoDuracao: 900, zoomDe: 1.1 },
    aneis: { inicio: 120, duracao: 620, intervalo: 90, easing: "cubic-bezier(.6, 0, .2, 1)" },
    flecha: { atraso: 40, duracao: 480, distancia: 520, easing: "cubic-bezier(.55, 0, .1, 1)" },
    impacto: {
      pulsoDuracao: 520, pulsoEscala: 10,
      ondaDuracao: 760, ondaEscala: 17,
      luzDuracao: 480, luzIntensidade: 0.55,
      vibracao: 2, vibracaoDuracao: 200,
      particulas: 8, particulasDistancia: [30, 96], particulasDuracao: 520,
    },
    marca: { atraso: 160, duracao: 620, easing: "cubic-bezier(.7, 0, .2, 1)" },
    nome: { atraso: 180, duracao: 560, easing: "cubic-bezier(.2, .7, .2, 1)" },
    textos: { atraso: 380, intervalo: 120, duracao: 450 },
    transicao: { duracao: 600, easing: "cubic-bezier(.7, 0, .25, 1)" },
  };
  function mesclar(a, b) {
    var r = {}, k;
    for (k in a) r[k] = (a[k] && typeof a[k] === "object" && !Array.isArray(a[k])) ? mesclar(a[k], (b && b[k]) || {}) : (b && b[k] !== undefined ? b[k] : a[k]);
    return r;
  }
  var P = mesclar(PADRAO, (window.FOCO_CONFIG || {}).portal);

  // geometria do logotipo oficial (unidades do viewBox 38 202 604 190)
  var CENTRO_ALVO = { x: 545.5, y: 296.5 };
  var CENTRO_LOGO = { x: 340, y: 297 };
  var NS = "http://www.w3.org/2000/svg";

  function TargetLock(raiz) {
    this.raiz = raiz;
    this.svg = raiz.querySelector(".logo-portal");
    var q = function (n) { return raiz.querySelector('[data-tl="' + n + '"]'); };
    this.el = {
      nome: q("nome"), simbolo: q("simbolo"), impacto: q("impacto"),
      anelExterno: q("anel-externo"), anelMedio: q("anel-medio"), anelInterno: q("anel-interno"),
      flecha: q("flecha"), haste: q("haste"), ponta: q("ponta"),
      pulso: q("pulso"), onda: q("onda"), particulas: q("particulas"),
      chamada: q("chamada"), local: q("local"), cta: q("cta"),
      textura: raiz.querySelector(".portal__textura"),
      foto: raiz.querySelector(".portal__foto"),
      luz: raiz.querySelector(".portal__luz"),
    };
    this.anims = [];
    this.tocou = false;
    this.rodando = false;
  }

  TargetLock.prototype._a = function (el, quadros, inicio, duracao, easing, preenchimento) {
    if (!el || !el.animate) return null;
    var an = el.animate(quadros, { delay: Math.max(0, inicio), duration: Math.max(1, duracao), easing: easing || "linear", fill: preenchimento || "both" });
    this.anims.push(an);
    return an;
  };

  // Duração total prevista da abertura (sem a transição), em ms.
  TargetLock.prototype.duracaoPrevista = function () {
    var tB = P.aneis.inicio + 2 * P.aneis.intervalo + P.aneis.duracao * 0.7 + P.flecha.atraso;
    var tD = tB + P.flecha.duracao + P.marca.atraso;
    return Math.max(tD + P.marca.duracao, tD + P.nome.atraso + P.nome.duracao, tD + P.textos.atraso + P.textos.duracao);
  };

  // Executa a sequência completa. Retorna uma Promise resolvida ao final (ou ao pular).
  // opcoes.comCta: anima também local + botão (portal estático); no modo automático eles ficam ocultos.
  TargetLock.prototype.tocar = function (opcoes) {
    var e = this.el, self = this, comCta = !!(opcoes && opcoes.comCta);
    if (!this.svg || !this.svg.animate) return Promise.resolve();
    this.cancelar();
    this.tocou = true; this.rodando = true;

    var celular = window.matchMedia("(max-width: 640px)").matches;
    var escala = celular ? P.escalaInicial.celular : P.escalaInicial.desktop;
    var dx = CENTRO_LOGO.x - CENTRO_ALVO.x;
    var centralizado = "translate(" + dx + "px, 0px) scale(" + escala + ")";

    // ---- Cena 01. Expectativa: foto real ao fundo, em baixa opacidade, com aproximação lenta
    var total = this.duracaoPrevista() + P.pausaFinal + P.transicao.duracao;
    this._a(e.foto, [{ opacity: 0.1, transform: "scale(" + P.cena1.zoomDe + ")" }, { opacity: P.cena1.fotoOpacidade, offset: 0.3 }, { opacity: P.cena1.fotoOpacidade, transform: "scale(1)" }], 0, total, "cubic-bezier(.2, .6, .3, 1)");

    // ---- Cena 02. Formação do alvo
    var tA = P.aneis.inicio;
    [e.anelExterno, e.anelMedio, e.anelInterno].forEach(function (anel, i) {
      var ini = tA + i * P.aneis.intervalo;
      self._a(anel, [{ strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: 0.9, opacity: 1, offset: 0.1 }, { strokeDashoffset: 0, opacity: 1 }], ini, P.aneis.duracao, P.aneis.easing);
    });

    // ---- Cena 03. Trajetória da flecha (diagonal superior direita → posição oficial)
    var tB = tA + 2 * P.aneis.intervalo + P.aneis.duracao * 0.7 + P.flecha.atraso;
    var d = P.flecha.distancia / Math.SQRT2;
    this._a(e.flecha, [
      { transform: "translate(" + d + "px, " + -d + "px)", opacity: 0 },
      { opacity: 1, offset: 0.16 },
      { transform: "translate(0px, 0px)", opacity: 1 },
    ], tB, P.flecha.duracao, P.flecha.easing);

    // símbolo começa centralizado e ampliado (escala uniforme: sem deformação)
    var tC = tB + P.flecha.duracao;
    var tD = tC + P.marca.atraso;
    this._a(e.simbolo, [{ transform: centralizado }, { transform: centralizado }], 0, tD, "linear");

    // ---- Cena 04. Impacto: pulso, onda de energia, luz laranja, vibração e partículas (efeitos somem rápido)
    var I = P.impacto, v = I.vibracao;
    this._a(e.pulso, [{ transform: "scale(1)", opacity: 0.95 }, { transform: "scale(" + I.pulsoEscala + ")", opacity: 0 }], tC, I.pulsoDuracao, "cubic-bezier(.1, .6, .3, 1)", "forwards");
    this._a(e.onda, [{ transform: "scale(1)", opacity: 0.5 }, { transform: "scale(" + I.ondaEscala + ")", opacity: 0 }], tC + 60, I.ondaDuracao, "cubic-bezier(.05, .55, .25, 1)", "forwards");
    this._a(e.luz, [{ opacity: 0 }, { opacity: I.luzIntensidade, offset: 0.18 }, { opacity: 0 }], tC, I.luzDuracao, "ease-out", "forwards");
    this._a(e.impacto, [
      { transform: "translate(0px, 0px)" },
      { transform: "translate(" + v + "px, " + (-v * 0.6) + "px)" },
      { transform: "translate(" + (-v * 0.8) + "px, " + (v * 0.5) + "px)" },
      { transform: "translate(" + (v * 0.4) + "px, " + (v * 0.25) + "px)" },
      { transform: "translate(0px, 0px)" },
    ], tC, I.vibracaoDuracao, "linear");
    this._particulas(tC);

    // ---- Cena 05. Formação da marca
    this._a(e.simbolo, [{ transform: centralizado }, { transform: "translate(0px, 0px) scale(1)" }], tD, P.marca.duracao, P.marca.easing);
    this._a(e.nome, [
      { clipPath: "inset(-20% 100% -20% -2%)", transform: "translateX(-40px)", opacity: 0 },
      { opacity: 1, offset: 0.25 },
      { clipPath: "inset(-20% 0% -20% -2%)", transform: "translateX(0px)", opacity: 1 },
    ], tD + P.nome.atraso, P.nome.duracao, P.nome.easing);
    this._a(e.textura, [{ opacity: 0.4 }, { opacity: 1 }], tD, P.marca.duracao * 1.2, "ease");
    var tT = tD + P.textos.atraso;
    var textos = comCta ? [e.chamada, e.local, e.cta] : [e.chamada];
    textos.forEach(function (el, i) {
      self._a(el, [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], tT + i * P.textos.intervalo, P.textos.duracao, "cubic-bezier(.2, .7, .2, 1)");
    });
    if (!comCta) [e.local, e.cta].forEach(function (el) { self._a(el, [{ opacity: 0 }, { opacity: 0 }], 0, 1, "linear", "forwards"); });

    var fim = this.anims.reduce(function (m, an) {
      var t = an.effect.getComputedTiming(); return an.effect.target === e.foto ? m : Math.max(m, t.endTime || 0);
    }, 0);
    this.fimPrevisto = fim;
    return new Promise(function (ok) {
      self._fimTimer = setTimeout(function () { self.rodando = false; ok(); }, fim + 20);
      self._resolver = ok;
    });
  };

  TargetLock.prototype._particulas = function (inicio) {
    var g = this.el.particulas, I = P.impacto, self = this;
    if (!g) return;
    g.textContent = "";
    for (var i = 0; i < I.particulas; i++) {
      var c = document.createElementNS(NS, "circle");
      c.setAttribute("cx", CENTRO_ALVO.x); c.setAttribute("cy", CENTRO_ALVO.y);
      c.setAttribute("r", (1.2 + Math.random() * 1.6).toFixed(2));
      c.setAttribute("fill", i % 3 ? "#ffd2b0" : "#ffffff"); c.setAttribute("opacity", "0");
      g.appendChild(c);
      // leque voltado para o lado oposto à entrada da flecha (inferior esquerdo)
      var ang = (Math.PI * 0.75) + (Math.random() - 0.5) * Math.PI * 1.2;
      var dist = I.particulasDistancia[0] + Math.random() * (I.particulasDistancia[1] - I.particulasDistancia[0]);
      var x = Math.cos(ang) * dist, y = Math.sin(ang) * dist;
      self._a(c, [
        { transform: "translate(0px, 0px) scale(1)", opacity: 0 },
        { opacity: 0.9, offset: 0.06 },
        { transform: "translate(" + x.toFixed(1) + "px, " + y.toFixed(1) + "px) scale(0.3)", opacity: 0 },
      ], inicio, I.particulasDuracao * (0.7 + Math.random() * 0.5), "cubic-bezier(.15, .7, .3, 1)", "forwards");
    }
  };

  // Leva todas as animações ao estado final (logotipo completo).
  TargetLock.prototype.pular = function () {
    if (!this.rodando) return;
    this.anims.forEach(function (an) { try { an.finish(); } catch (err) { /* animação já removida */ } });
    this.rodando = false;
    clearTimeout(this._fimTimer);
    if (this._resolver) this._resolver();
  };

  TargetLock.prototype.cancelar = function () {
    this.anims.forEach(function (an) { an.cancel(); });
    this.anims = [];
    if (this.el.particulas) this.el.particulas.textContent = "";
    this.rodando = false;
  };

  // Centro geométrico do alvo em coordenadas da tela (origem da transição circular).
  TargetLock.prototype.centroNaTela = function () {
    var m = this.svg && this.svg.getScreenCTM && this.svg.getScreenCTM();
    if (!m) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    var p = this.svg.createSVGPoint(); p.x = CENTRO_ALVO.x; p.y = CENTRO_ALVO.y;
    p = p.matrixTransform(m);
    return { x: p.x, y: p.y };
  };

  // Cena 06. Transição circular: o conteúdo (Hero com vídeo real) se abre a partir do centro do alvo.
  // antes(): prepara o DOM (conteúdo visível sob o portal fixo); depois(): limpa e foca.
  TargetLock.prototype.abrir = function (conteudo, palco, antes, depois, rapido) {
    var c = this.centroNaTela();
    var w = window.innerWidth, h = window.innerHeight;
    var raio = Math.ceil(Math.max(Math.hypot(c.x, c.y), Math.hypot(w - c.x, c.y), Math.hypot(c.x, h - c.y), Math.hypot(w - c.x, h - c.y)) * 1.04);
    var pos = " at " + c.x.toFixed(1) + "px " + c.y.toFixed(1) + "px";
    antes();
    var T = P.transicao, dur = rapido ? Math.round(T.duracao * 0.6) : T.duracao;
    var revela = conteudo.animate([{ clipPath: "circle(0px" + pos + ")" }, { clipPath: "circle(" + raio + "px" + pos + ")" }], { duration: dur, easing: T.easing });
    var zoom = palco && palco.animate([
      { transform: "scale(1)", opacity: 1 },
      { transform: "scale(1.16)", opacity: 0.3 },
    ], { duration: dur, easing: T.easing });
    if (palco) palco.style.transformOrigin = c.x.toFixed(1) + "px " + c.y.toFixed(1) + "px";
    var concluido = false;
    var concluir = function () {
      if (concluido) return; concluido = true;
      revela.cancel(); if (zoom) zoom.cancel();
      if (palco) palco.style.transformOrigin = "";
      depois();
    };
    revela.onfinish = concluir;
    setTimeout(concluir, dur + 250); // segurança: nunca prende o visitante no portal
  };

  window.FocoTargetLock = TargetLock;
  window.FocoTargetLock.config = P;
})();

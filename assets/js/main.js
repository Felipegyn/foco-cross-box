/*
 * FOCO CROSS BOX — comportamento do site (v2 · Cinematic Performance Experience)
 * Padrão NEXO: portal de marca (#inicio) + conteúdo principal (#estrutura) no mesmo documento.
 *
 * Fluxo v2: na primeira visita da sessão, a abertura TARGET LOCK toca (~2,5 s) e abre o Hero sozinha,
 * pelo centro do alvo. "Pular abertura", toque, rolagem ou tecla adiantam. Links diretos (#secao),
 * visitas seguintes da mesma sessão e movimento reduzido abrem o conteúdo na hora.
 * Sem JavaScript: portal e conteúdo aparecem um abaixo do outro e tudo continua acessível.
 */
(function () {
  "use strict";

  var C = window.FOCO_CONFIG || {};
  var d = document, html = d.documentElement, body = d.body;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var reduzido = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fx = html.classList.contains("fx");
  var temIO = "IntersectionObserver" in window;

  // ================================================================ VERSÃO E HOMOLOGAÇÃO
  if (C.homologacao === false) html.classList.add("publicacao");
  $$("[data-versao]").forEach(function (el) { if (C.versao) el.textContent = C.versao; });

  // ================================================================ CONFIGURAÇÃO → LINKS
  function linkWhats(chave) {
    var msg = (C.mensagens && C.mensagens[chave]) || (C.mensagens && C.mensagens.geral) || "";
    return "https://wa.me/" + C.contato.whatsapp + (msg ? "?text=" + encodeURIComponent(msg) : "");
  }
  var LINKS = {
    instagram: C.social && C.social.instagram,
    maps: C.google && C.google.maps,
    rotas: C.google && C.google.rotas,
    avaliar: C.google && C.google.avaliar,
    wellhub: C.parceiros && C.parceiros.wellhub,
    totalpass: C.parceiros && C.parceiros.totalpass,
    nexo: C.nexo && C.nexo.url,
  };
  if (C.contato && C.contato.whatsapp) {
    $$("[data-wa]").forEach(function (a) { a.href = linkWhats(a.getAttribute("data-wa")); });
  }
  $$("[data-link]").forEach(function (a) {
    var url = LINKS[a.getAttribute("data-link")];
    if (url) { a.href = url; a.hidden = false; }
    else if (a.getAttribute("data-link") === "avaliar") a.hidden = true;
  });
  var ano = $("[data-ano]"); if (ano) ano.textContent = new Date().getFullYear();

  // Horários, planos, convênios, campanhas e vagas: assets/js/comercial.js (fonte: config.js).

  // ================================================================ RASTREAMENTO (desativado por padrão)
  var utm = {};
  try {
    var q = new URLSearchParams(location.search);
    ["utm_source", "utm_medium", "utm_campaign", "utm_content"].forEach(function (k) { if (q.get(k)) utm[k] = q.get(k); });
    if (Object.keys(utm).length) sessionStorage.setItem("foco_utm", JSON.stringify(utm));
    else utm = JSON.parse(sessionStorage.getItem("foco_utm") || "{}");
  } catch (e) { /* armazenamento indisponível: segue sem origem */ }

  var A = C.analise || {};
  var analiseAtiva = !!(A.habilitado && (A.ga4 || A.gtm));
  if (analiseAtiva) {
    window.dataLayer = window.dataLayer || [];
    if (A.gtm) {
      window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      var s = d.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(A.gtm); d.head.appendChild(s);
    } else if (A.ga4) {
      var g = d.createElement("script"); g.async = true; g.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(A.ga4); d.head.appendChild(g);
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date()); window.gtag("config", A.ga4);
    }
  }
  function registrar(evento, dados) {
    if (!analiseAtiva) return; // nenhum evento é disparado sem IDs autorizados
    var payload = Object.assign({ event: evento }, utm, dados || {});
    if (A.gtm || !window.gtag) window.dataLayer.push(payload);
    else window.gtag("event", evento, Object.assign({}, utm, dados || {}));
  }
  d.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a");
    if (!a) return;
    if (a.hasAttribute("data-wa")) registrar("whatsapp_click", { tipo_mensagem: a.getAttribute("data-wa") });
    else if (/instagram\.com/.test(a.href)) registrar("instagram_click", { destino: a.href });
    else if (a.getAttribute("data-link") === "rotas") registrar("maps_directions_click");
    else if (a.getAttribute("data-link") === "maps") registrar("maps_open_click");
    else if (a.hasAttribute("data-galeria-abrir")) registrar("galeria_evento_open", { galeria: a.getAttribute("href").slice(1) });
  });

  // ================================================================ MENU
  var botaoMenu = $(".topo__menu-botao"), menu = $("#menu-principal");
  if (botaoMenu && menu) {
    botaoMenu.hidden = false;
    var fecharMenu = function (devolverFoco) {
      botaoMenu.setAttribute("aria-expanded", "false"); menu.classList.remove("aberto");
      if (devolverFoco) botaoMenu.focus();
    };
    botaoMenu.addEventListener("click", function () {
      var aberto = botaoMenu.getAttribute("aria-expanded") === "true";
      botaoMenu.setAttribute("aria-expanded", String(!aberto)); menu.classList.toggle("aberto", !aberto);
    });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) fecharMenu(false); });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.classList.contains("aberto")) fecharMenu(true); });
  }

  // ================================================================ HERO CINEMATOGRÁFICO (vídeo real + montagem)
  var M = C.midia || {};
  var hero = $("[data-hero]"), video = $("[data-hero-video]"), bHero = $("[data-hero-pausa]");
  var conexao = navigator.connection || {};
  var economia = !!(conexao.saveData || /(^|-)2g$/.test(conexao.effectiveType || ""));
  var heroPausado = false, heroVisivel = true, videoPreparado = false;
  function fonteVideo() {
    var dpr = window.devicePixelRatio || 1;
    var largura = window.matchMedia("(min-width: 900px)").matches ? 340 : window.innerWidth;
    return (largura * dpr > 620 ? M.heroVideo720 : M.heroVideo540) || M.heroVideo720 || M.heroVideo540;
  }
  function prepararVideo() { // baixa sem tocar (durante a abertura) para a transição já encontrar o vídeo
    if (!video || videoPreparado || reduzido || economia || !fonteVideo()) return;
    videoPreparado = true;
    video.preload = "auto"; video.muted = true; video.defaultMuted = true;
    video.src = fonteVideo();
  }
  function tocarVideo() {
    if (!video) return;
    prepararVideo();
    if (!videoPreparado || heroPausado || !heroVisivel || d.hidden) return;
    var p = video.play(); if (p && p.catch) p.catch(function () { /* autoplay bloqueado: o pôster continua */ });
  }
  function pararVideo() { if (video && !video.paused) video.pause(); }
  function rotular(botao, pausado, textoPausar, textoContinuar) {
    botao.setAttribute("aria-pressed", String(pausado));
    var r = $("[data-rotulo]", botao); if (r) r.textContent = pausado ? textoContinuar : textoPausar;
  }
  if (hero && fx && bHero) {
    bHero.hidden = false;
    bHero.addEventListener("click", function () {
      heroPausado = !heroPausado;
      hero.classList.toggle("pausado", heroPausado);
      rotular(bHero, heroPausado, "Pausar vídeo e fotos do topo", "Continuar vídeo e fotos do topo");
      if (heroPausado) pararVideo(); else tocarVideo();
    });
  }
  if (hero && temIO) {
    new IntersectionObserver(function (ent) {
      heroVisivel = ent[0].isIntersecting;
      hero.classList.toggle("fora", !heroVisivel);
      body.classList.toggle("hero-na-tela", ent[0].intersectionRatio > 0.35);
      if (heroVisivel) tocarVideo(); else pararVideo();
    }, { threshold: [0, 0.05, 0.35, 0.6] }).observe(hero);
  }
  d.addEventListener("visibilitychange", function () { if (d.hidden) pararVideo(); else tocarVideo(); });

  // ================================================================ DOIS ESTADOS + TARGET LOCK v2
  var portal = $("#inicio");
  var palco = $(".portal__palco");
  var estrutura = $("#estrutura");
  var acesso = $(".portal__acesso");
  var bPular = $("[data-pular]");
  var tl = (fx && portal && window.FocoTargetLock) ? new window.FocoTargetLock(portal) : null;
  var P = (window.FocoTargetLock && window.FocoTargetLock.config) || {};

  function jaVisto() { try { return sessionStorage.getItem("foco_tl") === "1"; } catch (e) { return false; } }
  function marcarVisto() { try { sessionStorage.setItem("foco_tl", "1"); } catch (e) { /* sem armazenamento */ } }
  function emPortal() { return body.classList.contains("em-portal"); }
  function alvoNaEstrutura(id) {
    if (!id || !estrutura) return null;
    if (id === "estrutura") return estrutura;
    var el = null; try { el = d.getElementById(decodeURIComponent(id)); } catch (e) { el = null; }
    return el && estrutura.contains(el) ? el : null;
  }
  function irPara(el) {
    if (!el || el === estrutura) { window.scrollTo(0, 0); return; }
    if (getComputedStyle(el).position === "fixed") return; // galerias de eventos (sobreposição)
    var antes = html.style.scrollBehavior; html.style.scrollBehavior = "auto";
    el.scrollIntoView(); html.style.scrollBehavior = antes;
  }
  function focar(el) {
    if (!el) return;
    if (!el.hasAttribute("tabindex") && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  }
  function urlSemHash() { return location.pathname + location.search; }

  var transicionando = false, limparInteracao = null;
  // historico: "push" (clique), "replace" (fim automático da abertura) ou false (Voltar/Avançar)
  function abrirEstrutura(id, historico, rapido) {
    var alvo = alvoNaEstrutura(id) || estrutura;
    var hashAlvo = "#" + (alvo === estrutura ? "estrutura" : alvo.id);
    if (historico === "push") history.pushState({ foco: "estrutura" }, "", hashAlvo);
    else if (historico === "replace") history.replaceState({ foco: "estrutura" }, "", location.hash === "#inicio" ? hashAlvo : urlSemHash());
    if (limparInteracao) limparInteracao();
    if (!emPortal()) { if (!transicionando) { irPara(alvo); focar(alvo); } return; }
    if (transicionando) return;
    var concluir = function () {
      transicionando = false;
      body.classList.remove("em-portal", "transicao", "abrindo");
      body.classList.add("explorando");
      if (bPular) bPular.hidden = true;
      irPara(alvo);
      focar(alvo === estrutura ? ($("#hero") || estrutura) : alvo);
      observarRevelacoes();
      tocarVideo();
    };
    if (!tl) { concluir(); return; } // movimento reduzido ou sem suporte: passagem imediata
    tl.pular(); // se a abertura ainda estiver rodando, forma o logotipo na hora
    transicionando = true;
    tl.abrir(estrutura, palco, function () {
      window.scrollTo(0, 0);
      body.classList.remove("em-portal");
      body.classList.add("transicao");
      tocarVideo(); // Cena 06: o vídeo real já roda enquanto o círculo se abre
    }, concluir, rapido);
  }

  function tocarAbertura() {
    if (!tl) return;
    marcarVisto();
    body.classList.add("abrindo");
    if (bPular) bPular.hidden = false;
    setTimeout(prepararVideo, 400);
    tl.tocar({ comCta: false }).then(function () {
      if (!emPortal() || transicionando || !P.autoAvancar) return;
      setTimeout(function () { if (emPortal() && !transicionando) abrirEstrutura("estrutura", "replace"); }, P.pausaFinal || 0);
    });
    // qualquer interação adianta: ninguém fica preso esperando a animação
    var adiantar = function (ev) {
      if (ev.type === "keydown") {
        if (/^(Shift|Control|Alt|Meta|Tab|CapsLock)$/.test(ev.key)) return;
        if ((ev.key === "Enter" || ev.key === " ") && d.activeElement && d.activeElement.closest && d.activeElement.closest("a, button")) return; // o próprio botão age
      }
      abrirEstrutura("estrutura", "replace", true);
    };
    var tipos = ["pointerdown", "wheel", "touchstart"];
    limparInteracao = function () {
      tipos.forEach(function (tp) { portal.removeEventListener(tp, adiantar); });
      window.removeEventListener("keydown", adiantar);
      limparInteracao = null;
    };
    tipos.forEach(function (tp) { portal.addEventListener(tp, adiantar, { passive: true }); });
    window.addEventListener("keydown", adiantar);
  }

  function mostrarPortal() {
    body.classList.remove("explorando", "transicao");
    body.classList.add("em-portal");
    if (menu) { menu.classList.remove("aberto"); if (botaoMenu) botaoMenu.setAttribute("aria-expanded", "false"); }
    pararVideo();
    window.scrollTo(0, 0);
    if (tl) tocarAbertura();          // "rever a abertura": toca de novo e avança sozinha
    else if (acesso) acesso.focus({ preventScroll: true }); // movimento reduzido: portal estático com botão
  }

  if (bPular) bPular.addEventListener("click", function () { abrirEstrutura("estrutura", "replace", true); });

  if (portal && estrutura) {
    var hashInicial = location.hash.slice(1);
    if (alvoNaEstrutura(hashInicial)) {
      // link direto (#estrutura, #agendar, campanhas, bio): abre o conteúdo sem a abertura
      body.classList.add("explorando");
      html.classList.remove("portal-inicial");
      var mexeu = false, marcar = function () { mexeu = true; };
      ["wheel", "touchstart", "keydown", "pointerdown"].forEach(function (ev) { window.addEventListener(ev, marcar, { once: true, passive: true }); });
      var posicionar = function () { if (!mexeu && location.hash.slice(1) === hashInicial) irPara(alvoNaEstrutura(hashInicial)); };
      requestAnimationFrame(posicionar);
      if (d.fonts && d.fonts.ready) d.fonts.ready.then(posicionar);
      window.addEventListener("load", posicionar);
      tocarVideo();
    } else if (hashInicial === "inicio" || (!hashInicial && tl && !jaVisto())) {
      body.classList.add("em-portal");
      if (tl) tocarAbertura();                // define os estados iniciais antes de liberar a pintura
      html.classList.remove("portal-inicial");
    } else {
      // raiz numa visita seguinte da sessão, ou movimento reduzido: conteúdo direto, sem repetir a abertura
      body.classList.add("explorando");
      html.classList.remove("portal-inicial");
      tocarVideo();
    }

    d.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      var id = a.getAttribute("href").slice(1);
      if (id === "inicio") {
        e.preventDefault();
        history.pushState({ foco: "portal" }, "", "#inicio");
        mostrarPortal(); return;
      }
      if (emPortal() && alvoNaEstrutura(id)) { e.preventDefault(); abrirEstrutura(id, "push"); }
    });
    // Voltar / Avançar
    window.addEventListener("popstate", function () {
      var id = location.hash.slice(1);
      if (id === "inicio") { if (!emPortal()) mostrarPortal(); }
      else if (!id) { if (emPortal()) abrirEstrutura("estrutura", false); }
      else if (alvoNaEstrutura(id)) abrirEstrutura(id, false);
    });
  }

  html.classList.remove("conteudo-inicial"); // a partir daqui as classes do body controlam portal × conteúdo

  // ================================================================ REVELAÇÕES POR ROLAGEM
  var io = null;
  function observarRevelacoes() {
    if (!fx || !temIO) { $$(".cinetico, .faixa").forEach(function (el) { el.classList.add("visto"); }); return; }
    if (!io) io = new IntersectionObserver(function (ent) {
      ent.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.08 });
    $$(".revela:not(.revela-pronta)").forEach(function (el) { el.classList.add("revela-pronta"); io.observe(el); });
    $$(".explosivo:not(.revela-pronta)").forEach(function (el) { el.classList.add("revela-pronta"); io.observe(el); });
    $$(".cinetico:not(.visto), .faixa:not(.visto)").forEach(function (el) { io.observe(el); });
  }
  if (!emPortal()) observarRevelacoes();

  // ================================================================ LIVING GALLERY (crossfade + Ken Burns)
  var viva = $("[data-viva]");
  if (viva) {
    var quadros = $$(".viva__quadro", viva);
    var palcoViva = $("[data-viva-palco]", viva), contador = $("[data-viva-contador]", viva);
    var bVivaPausa = $("[data-viva-pausa]", viva);
    var atual = 0, timer = 0, vivaPausada = !fx, vivaVisivel = false;
    var intervalo = (C.galeria && C.galeria.intervalo) || 5500;
    viva.classList.add("viva--ativa");
    $("[data-viva-controles]", viva).hidden = false;
    if (!fx && bVivaPausa) bVivaPausa.hidden = true; // movimento reduzido: troca só manual
    var mostrar = function (i) {
      quadros[atual].classList.remove("ativo");
      atual = (i + quadros.length) % quadros.length;
      quadros[atual].classList.add("ativo");
      quadros.forEach(function (q, j) { q.setAttribute("aria-hidden", String(j !== atual)); });
      if (contador) contador.textContent = (atual + 1) + " / " + quadros.length;
      var prox = quadros[(atual + 1) % quadros.length].querySelector("img"); // pré-carrega a próxima
      if (prox && prox.loading === "lazy") prox.loading = "eager";
    };
    var agendar = function () {
      clearTimeout(timer);
      if (vivaPausada || !vivaVisivel || d.hidden) return;
      timer = setTimeout(function () { mostrar(atual + 1); agendar(); }, intervalo);
    };
    var manual = function (passo) { mostrar(atual + passo); palcoViva.setAttribute("aria-live", "polite"); agendar(); };
    $("[data-viva-anterior]", viva).addEventListener("click", function () { manual(-1); });
    $("[data-viva-proxima]", viva).addEventListener("click", function () { manual(1); });
    if (bVivaPausa) bVivaPausa.addEventListener("click", function () {
      vivaPausada = !vivaPausada;
      rotular(bVivaPausa, vivaPausada, "Pausar a troca automática de fotos", "Retomar a troca automática de fotos");
      palcoViva.setAttribute("aria-live", vivaPausada ? "polite" : "off");
      agendar();
    });
    viva.addEventListener("focusin", function () { clearTimeout(timer); }); // não troca a foto sob o foco do teclado
    viva.addEventListener("focusout", function () { agendar(); });
    if (temIO) new IntersectionObserver(function (ent) { vivaVisivel = ent[0].isIntersecting; agendar(); }, { threshold: 0.25 }).observe(viva);
    d.addEventListener("visibilitychange", agendar);
    mostrar(0);
  }

  // ================================================================ COMMUNITY MOTION WALL
  var mural = $("[data-mural]");
  if (mural && fx) {
    var linha = $(".mural__linha", mural);
    $$("li", linha).forEach(function (li) { // cópia decorativa para o laço contínuo
      var c = li.cloneNode(true); c.setAttribute("aria-hidden", "true");
      var im = c.querySelector("img"); if (im) im.alt = "";
      linha.appendChild(c);
    });
    mural.classList.add("pronto");
    var bMural = $("[data-mural-pausa]", mural);
    if (bMural) {
      bMural.hidden = false;
      bMural.addEventListener("click", function () {
        var p = !mural.classList.contains("pausado");
        mural.classList.toggle("pausado", p);
        rotular(bMural, p, "Pausar o mural de fotos", "Retomar o mural de fotos");
      });
    }
    if (temIO) new IntersectionObserver(function (ent) { mural.classList.toggle("fora", !ent[0].isIntersecting); }).observe(mural);
  }

  // ================================================================ GALERIAS DOS EVENTOS (:target + foco, Esc e retorno)
  var gatilhoGaleria = null, galeriaPorClique = false;
  function galeriaAberta() {
    var id = location.hash.slice(1), g = null;
    try { g = id && d.getElementById(decodeURIComponent(id)); } catch (e) { g = null; }
    return g && g.classList.contains("galeria-evento") ? g : null;
  }
  function fecharGaleria() {
    if (!galeriaAberta()) return;
    if (galeriaPorClique) history.back(); else location.hash = "eventos";
  }
  d.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-galeria-abrir]");
    if (a) { gatilhoGaleria = a; galeriaPorClique = true; return; }
    var f = e.target.closest && e.target.closest("[data-galeria-fechar]");
    if (f) { e.preventDefault(); fecharGaleria(); }
  });
  d.addEventListener("keydown", function (e) {
    var g = galeriaAberta(); if (!g) return;
    if (e.key === "Escape") { e.preventDefault(); fecharGaleria(); }
    else if (e.key === "Tab") { // mantém o foco dentro da sobreposição
      var f = $$("a[href], button:not([hidden])", g).filter(function (el) { return el.offsetParent !== null; });
      if (!f.length) return;
      var i = f.indexOf(d.activeElement), n = e.shiftKey ? i - 1 : i + 1;
      e.preventDefault(); f[(n + f.length) % f.length].focus();
    }
  });
  window.addEventListener("hashchange", function () {
    var g = galeriaAberta();
    if (g) { var x = $("[data-galeria-fechar]", g); setTimeout(function () { (x || g).focus({ preventScroll: true }); }, 30); }
    else if (gatilhoGaleria) { gatilhoGaleria.focus({ preventScroll: true }); gatilhoGaleria = null; galeriaPorClique = false; }
  });

  // ================================================================ MAGNETIC CTA (somente mouse)
  if (fx && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    $$(".magnetico").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * .18, y = (e.clientY - r.top - r.height / 2) * .28;
        el.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
  }

  // ================================================================ WOD TIMER (demonstrativo)
  var wod = $("[data-wod]");
  if (wod) {
    var visor = $("[data-wod-tempo]", wod), modoSel = $("[data-wod-modo]", wod), bIni = $("[data-wod-iniciar]", wod), bZer = $("[data-wod-zerar]", wod), anuncio = $("[data-wod-anuncio]", wod);
    var DUR = 600, rodando = false, inicio = 0, acumulado = 0, tick = 0, ultimoMin = -1;
    var fmt = function (s) { s = Math.max(0, Math.floor(s)); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
    var decorrido = function () { return acumulado + (rodando ? (Date.now() - inicio) / 1000 : 0); };
    var desenhar = function () {
      var m = modoSel.value, e = decorrido(), mostrado = m === "fortime" ? e : DUR - e;
      if (m !== "fortime" && e >= DUR) { pausar(); acumulado = DUR; mostrado = 0; anuncio.textContent = "Tempo encerrado."; }
      if (m === "emom") { var min = Math.floor(e / 60); if (rodando && min !== ultimoMin && min > 0 && e < DUR) { anuncio.textContent = "Minuto " + (min + 1) + "."; visor.classList.add("alerta"); setTimeout(function () { visor.classList.remove("alerta"); }, 900); } ultimoMin = min; }
      visor.textContent = fmt(mostrado);
    };
    function pausar() { if (!rodando) return; acumulado = decorrido(); rodando = false; clearInterval(tick); bIni.textContent = "Continuar"; }
    function zerar() { pausar(); acumulado = 0; ultimoMin = -1; bIni.textContent = "Iniciar"; anuncio.textContent = ""; desenhar(); }
    bIni.addEventListener("click", function () {
      if (rodando) { pausar(); anuncio.textContent = "Pausado em " + visor.textContent + "."; return; }
      if (modoSel.value !== "fortime" && acumulado >= DUR) zerar();
      rodando = true; inicio = Date.now(); bIni.textContent = "Pausar"; anuncio.textContent = "Cronômetro iniciado.";
      tick = setInterval(desenhar, 250); desenhar();
    });
    bZer.addEventListener("click", zerar);
    modoSel.addEventListener("change", zerar);
    zerar();
  }

  // ================================================================ MAPA sob demanda
  var mapa = $("[data-mapa]"), bMapa = $("[data-mapa-carregar]");
  if (mapa && bMapa && C.google && C.google.mapaEmbed) {
    bMapa.hidden = false;
    bMapa.addEventListener("click", function () {
      var f = d.createElement("iframe");
      f.src = C.google.mapaEmbed; f.title = "Mapa: FOCO CROSS BOX, Rua Adélia Cabús, 250, Candeias";
      f.loading = "lazy"; f.referrerPolicy = "no-referrer-when-downgrade"; f.allowFullscreen = true;
      mapa.innerHTML = ""; mapa.appendChild(f); f.focus();
      registrar("maps_embed_load");
    });
  }
})();

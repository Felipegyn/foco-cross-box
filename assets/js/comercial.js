/*
 * FOCO CROSS BOX — módulos comerciais (v2.1)
 * Horários (FOCO Training Schedule) · Planos (FOCO Membership) · Convênios ·
 * Campanhas (FOCO ALL ACCESS e futuras) · Oportunidades (FOCO Careers) · Modalidades.
 *
 * Fonte única: window.FOCO_CONFIG (assets/js/config.js). Nada aqui guarda valores próprios.
 * Regra de exibição:
 *   - homologacao: true  → tudo aparece com selo de status (prévia interna, nunca "ativa" sem autorização);
 *   - homologacao: false → só aparece o que estiver validado (horários/planos), ATIVA + autorizada (campanhas)
 *                          ou ABERTA (vagas), dentro das datas. O restante sai do site sem reconstrução.
 * Fuso de referência: America/Recife. Horários = programação, nunca vagas disponíveis.
 */
(function () {
  "use strict";

  var C = window.FOCO_CONFIG || {};
  var d = document;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var HOMOLOG = C.homologacao !== false;
  var FUSO = (C.horarios && C.horarios.fusoHorario) || "America/Recife";
  var fx = d.documentElement.classList.contains("fx");
  var WA = (C.contato && C.contato.whatsapp) || "";

  // ---------------------------------------------------------------- utilitários
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function agora() { return window.FOCO_AGORA ? new Date(window.FOCO_AGORA) : new Date(); } // FOCO_AGORA: só para testes
  function linkWhats(texto, numero) { return "https://wa.me/" + (numero || WA) + "?text=" + encodeURIComponent(texto); }
  function modelo(chave, dados) { var t = (C.mensagens && C.mensagens[chave]) || ""; return t.replace(/\{(\w+)\}/g, function (m, k) { return dados[k] != null ? dados[k] : m; }); }
  var moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  function real(v, centavos) { return centavos ? moeda.format(v) : "R$ " + Number(v).toLocaleString("pt-BR"); }
  var NOMES = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];
  var ABREV = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  var ORDEM = [1, 2, 3, 4, 5, 6, 0];
  var PERIODOS = [["manha", "Manhã"], ["tarde", "Tarde"], ["noite", "Noite"]];
  var DIA_MS = 86400000;

  // Data/hora "de parede" em Recife, independente do fuso do aparelho do visitante.
  function partesRecife(data) {
    var p = {};
    new Intl.DateTimeFormat("en-US", { timeZone: FUSO, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false, weekday: "short" })
      .formatToParts(data).forEach(function (x) { p[x.type] = x.value; });
    var hora = +p.hour % 24;
    return { iso: p.year + "-" + p.month + "-" + p.day, diaSemana: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday), minutos: hora * 60 + (+p.minute), dia: p.day, mes: p.month };
  }
  function minutosDe(hhmm) { var a = hhmm.split(":"); return +a[0] * 60 + (+a[1]); }
  function horariosDoDia(dia) { var D = (C.horarios && C.horarios.dias && C.horarios.dias[dia]) || {}; return PERIODOS.reduce(function (l, p) { return l.concat(D[p[0]] || []); }, []); }
  function feriadoEm(iso) { return ((C.horarios && C.horarios.feriados) || []).filter(function (f) { return f.data === iso; })[0] || null; }

  // Próximo horário PROGRAMADO a partir de "quando" (pula feriados: nesses dias vale consultar os horários especiais).
  function proximoHorario(quando) {
    quando = quando || agora();
    var hoje = partesRecife(quando), feriadosPulados = [];
    for (var k = 0; k < 9; k++) {
      var data = new Date(quando.getTime() + k * DIA_MS), p = partesRecife(data);
      var fer = feriadoEm(p.iso);
      if (fer) { feriadosPulados.push(fer); continue; }
      var lista = horariosDoDia(p.diaSemana).filter(function (h) { return k > 0 || minutosDe(h) > hoje.minutos; });
      if (lista.length) return { diaSemana: p.diaSemana, horario: lista[0], emDias: k, iso: p.iso, dia: p.dia, mes: p.mes, feriadosPulados: feriadosPulados };
    }
    return null;
  }

  // ---------------------------------------------------------------- ciclo de vida (campanhas e vagas)
  function inicioDoDia(iso) { return iso ? new Date(iso + "T00:00:00-03:00") : null; }
  function fimDoDia(iso) { return iso ? new Date(iso + "T23:59:59-03:00") : null; }
  function estadoCampanha(c, q) {
    q = q || agora();
    var s = c.status, ini = inicioDoDia(c.inicio), fim = fimDoDia(c.fim);
    if (s === "PROGRAMADA" && ini && q >= ini) s = "ATIVA";
    if ((s === "ATIVA" || s === "PROGRAMADA") && fim && q > fim) s = "ENCERRADA"; // retirada automática na data oficial
    return s;
  }
  function campanhaPublica(c, q) {
    q = q || agora();
    var ini = inicioDoDia(c.inicio);
    return estadoCampanha(c, q) === "ATIVA" && c.autorizacaoComercial === true && (!ini || q >= ini);
  }
  function campanhaVisivel(c, q) {
    var e = estadoCampanha(c, q);
    return campanhaPublica(c, q) || (HOMOLOG && e !== "ENCERRADA" && e !== "ARQUIVADA");
  }
  function vagaPublica(v, q) {
    q = q || agora();
    var ini = inicioDoDia(v.abertura), fim = fimDoDia(v.encerramento);
    return v.status === "ABERTA" && (!ini || q >= ini) && (!fim || q <= fim);
  }
  function vagaVisivel(v, q) { return vagaPublica(v, q) || (HOMOLOG && v.status !== "ENCERRADA"); }
  function campanhaPara(posicao) {
    return ((C.campanhas || []).filter(function (c) { return (c.posicoes || []).indexOf(posicao) >= 0 && campanhaVisivel(c); })
      .sort(function (a, b) { return (a.prioridade || 99) - (b.prioridade || 99); }))[0] || null;
  }
  function seloStatus(estado, autorizado, rotuloPublico) {
    if (!HOMOLOG) return "";
    return '<p class="selo-status" data-status="' + esc(estado) + '"><span>Prévia de homologação</span> · status: <strong>' + esc(estado) + "</strong>" +
      (autorizado ? "" : " · vigência e autorização " + esc(rotuloPublico || "comercial") + " não confirmadas") + "</p>";
  }

  // ---------------------------------------------------------------- visibilidade de blocos validados
  function bloqueado(bloco) { return !HOMOLOG && !(C[bloco] && C[bloco].validado === true); }
  function substituirPorContato(sec, texto, chave) {
    if (!sec) return;
    $$("[data-agenda-app], [data-planos-app], .peca-oficial, details, .convenios, [data-campanha-planos]", sec).forEach(function (el) { el.hidden = true; });
    var p = d.createElement("p"); p.className = "contato-alternativo";
    p.innerHTML = esc(texto) + ' <a class="botao botao--primario" target="_blank" rel="noopener" href="' + esc(linkWhats((C.mensagens || {})[chave] || "")) + '">Falar com a equipe</a>';
    $(".conteiner", sec).appendChild(p);
  }

  // ================================================================ FOCO TRAINING SCHEDULE
  var appAgenda = $("[data-agenda-app]");
  if (appAgenda && C.horarios && C.horarios.dias) {
    if (bloqueado("horarios")) substituirPorContato($("#horarios"), "Os horários das turmas são informados direto pela equipe.", "horarios");
    else montarAgenda(appAgenda);
  }
  function montarAgenda(raiz) {
    var hojeP = partesRecife(agora()), hoje = hojeP.diaSemana, ferHoje = feriadoEm(hojeP.iso);
    var abas = ORDEM.map(function (dia) {
      return '<button type="button" role="tab" class="agenda__aba' + (dia === hoje ? " agenda__aba--hoje" : "") + '" id="aba-dia-' + dia + '" data-dia="' + dia + '" aria-controls="painel-dia" aria-selected="false" tabindex="-1">' +
        '<span class="agenda__abrev" aria-hidden="true">' + ABREV[dia] + '</span><span class="sr-only">' + NOMES[dia] + "</span>" + (dia === hoje ? '<span class="agenda__hoje">hoje</span>' : "") + "</button>";
    }).join("");
    raiz.innerHTML =
      '<div class="agenda__dias" role="tablist" aria-label="Dias da semana">' + abas + "</div>" +
      '<div class="agenda__painel" role="tabpanel" id="painel-dia" tabindex="0"></div>' +
      '<div class="agenda__proximo" data-proximo aria-live="polite"></div>' +
      '<div class="agenda__acoes"><button type="button" class="botao botao--contorno botao--pequeno" data-compartilhar>Compartilhar horários</button>' +
      '<a class="botao botao--primario botao--pequeno" target="_blank" rel="noopener" href="' + esc(linkWhats(C.mensagens.horarios)) + '">Falar com a equipe</a>' +
      '<p class="agenda__retorno" role="status" data-retorno></p></div>';
    var painel = $("#painel-dia", raiz), botoes = $$(".agenda__aba", raiz);
    var prox = proximoHorario();
    function desenharDia(dia, focar) {
      botoes.forEach(function (b) { var sel = +b.getAttribute("data-dia") === dia; b.setAttribute("aria-selected", String(sel)); b.tabIndex = sel ? 0 : -1; if (sel && focar) b.focus(); });
      painel.setAttribute("aria-labelledby", "aba-dia-" + dia);
      var D = C.horarios.dias[dia] || {};
      var periodos = PERIODOS.filter(function (p) { return (D[p[0]] || []).length; }).map(function (p) {
        return '<div class="periodo"><h4 class="periodo__nome">' + p[1] + '</h4><ul class="horas">' + D[p[0]].map(function (h) {
          var eProx = prox && prox.diaSemana === dia && prox.horario === h && prox.emDias < 7;
          return '<li><a class="hora' + (eProx ? " hora--proxima" : "") + '" target="_blank" rel="noopener" data-hora="' + h + '" href="' + esc(linkWhats(modelo("treinoHorario", { dia: NOMES[dia].toLowerCase(), horario: h }))) + '" aria-label="' + esc(NOMES[dia] + ", " + h + (eProx ? ", próximo horário programado" : "") + ": falar com a equipe pelo WhatsApp") + '">' + h + "</a></li>";
        }).join("") + "</ul></div>";
      }).join("");
      var obs = dia === 5 ? '<p class="agenda__obs">' + esc(C.horarios.observacoes[0]) + "</p>" : "";
      var fer = (dia === hoje && ferHoje) ? '<p class="agenda__feriado">Hoje é feriado (' + esc(ferHoje.nome) + '): consulte os horários especiais. <a target="_blank" rel="noopener" href="' + esc(linkWhats(C.mensagens.feriado)) + '">Perguntar à equipe</a></p>' : "";
      painel.innerHTML = '<h3 class="agenda__dia">' + NOMES[dia] + (dia === hoje ? ' <span class="agenda__marca-hoje">hoje</span>' : "") + "</h3>" + fer +
        '<div class="agenda__periodos' + (fx ? " entrando" : "") + '">' + periodos + "</div>" + obs +
        '<p class="agenda__dica">Toque em um horário para falar com a equipe sobre essa turma. Feriados: consulte os horários especiais.</p>';
    }
    botoes.forEach(function (b) { b.addEventListener("click", function () { desenharDia(+b.getAttribute("data-dia"), false); }); });
    $(".agenda__dias", raiz).addEventListener("keydown", function (e) {
      var i = botoes.indexOf(d.activeElement); if (i < 0) return;
      var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: botoes.length - 1 }[e.key];
      if (n === undefined) return; e.preventDefault();
      n = (n + botoes.length) % botoes.length; desenharDia(+botoes[n].getAttribute("data-dia"), true);
    });
    desenharDia(hoje, false);
    var alvo = $("[data-proximo]", raiz);
    if (prox) {
      var quando = prox.emDias === 0 ? "Hoje" : prox.emDias === 1 ? "Amanhã" : NOMES[prox.diaSemana];
      alvo.innerHTML = '<span class="agenda__proximo-rotulo">Próximo horário programado</span><strong data-proximo-valor>' + quando + ", " + prox.horario + "</strong>" +
        "<small>Horário de Recife · programação da grade, não confirma vaga" + (prox.feriadosPulados.length ? " · feriado no caminho: consulte horários especiais" : "") + "</small>";
    }
    var retorno = $("[data-retorno]", raiz);
    $("[data-compartilhar]", raiz).addEventListener("click", function () {
      var url = location.origin + location.pathname + "#horarios";
      var linhas = ORDEM.map(function (dia) { return ABREV[dia] + ": " + horariosDoDia(dia).join(", "); });
      var texto = "Horários FOCO CROSS BOX (Recife)\n" + linhas.join("\n") + "\n" + C.horarios.observacoes.join(" ");
      var dados = { title: "Horários FOCO CROSS BOX", text: texto, url: url };
      if (navigator.share) navigator.share(dados).then(function () { retorno.textContent = "Horários compartilhados."; }).catch(function () { /* cancelado */ });
      else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texto + "\n" + url).then(function () { retorno.textContent = "Horários copiados para a área de transferência."; }, function () { retorno.textContent = "Não foi possível copiar. Use o link: " + url; });
      else retorno.textContent = "Copie o link: " + url;
    });
  }

  // ================================================================ FOCO MEMBERSHIP (planos regulares)
  var appPlanos = $("[data-planos-app]");
  if (appPlanos && C.planos && C.planos.tipos) {
    if (bloqueado("planos")) substituirPorContato($("#planos"), "Planos e valores são informados direto pela equipe.", "planos");
    else montarPlanos(appPlanos);
  }
  function montarPlanos(raiz) {
    var P = C.planos, sel = { tipo: P.tipos[0].id, freq: P.frequencias[0].id };
    var grupo = function (nome, legenda, itens, atual) {
      return '<fieldset class="seletor__grupo"><legend>' + legenda + '</legend><div class="seletor__opcoes">' + itens.map(function (it) {
        return '<label class="seletor__opcao"><input type="radio" name="' + nome + '" value="' + esc(it.id) + '"' + (it.id === atual ? " checked" : "") + '><span>' + esc(it.rotulo) + (it.detalhe ? "<small>" + esc(it.detalhe) + "</small>" : "") + "</span></label>";
      }).join("") + "</div></fieldset>";
    };
    raiz.innerHTML = '<div class="seletor">' +
      grupo("plano-tipo", "Tipo de contratação", P.tipos.map(function (t) { return { id: t.id, rotulo: t.rotulo, detalhe: t.condicao }; }), sel.tipo) +
      grupo("plano-freq", "Frequência de treino", P.frequencias, sel.freq) + "</div>" +
      '<div class="planos__cards" data-planos-cards aria-live="polite"></div>';
    var alvo = $("[data-planos-cards]", raiz);
    function desenhar() {
      var t = P.tipos.filter(function (x) { return x.id === sel.tipo; })[0];
      var f = P.frequencias.filter(function (x) { return x.id === sel.freq; })[0];
      alvo.innerHTML = t.planos.map(function (p) {
        var v = p.valores[f.id];
        var valorTexto = real(v) + (t.sufixo ? " por mês" : " (" + t.tabela.toLowerCase() + ", " + t.condicao.toLowerCase() + ")");
        var msg = modelo("plano", { plano: p.nome + " (" + t.rotulo.toLowerCase() + ")", frequencia: f.rotulo.toLowerCase(), valor: valorTexto });
        return '<article class="plano-card' + (fx ? " entrando" : "") + '" data-plano="' + esc(p.id) + '" data-valor="' + v + '">' +
          '<p class="plano-card__tabela">' + esc(t.tabela) + " · " + esc(t.condicao.toLowerCase()) + "</p>" +
          '<h3 class="plano-card__nome">' + esc(p.nome) + "</h3>" +
          '<p class="plano-card__freq">' + esc(f.rotulo) + "</p>" +
          '<p class="plano-card__valor"><span class="plano-card__moeda">R$</span><span class="plano-card__numero">' + v + "</span>" + (t.sufixo ? '<span class="plano-card__sufixo">' + esc(t.sufixo) + "</span>" : "") + "</p>" +
          '<a class="botao botao--primario" target="_blank" rel="noopener" data-plano-cta href="' + esc(linkWhats(msg)) + '">Quero este plano</a></article>';
      }).join("");
    }
    raiz.addEventListener("change", function (e) {
      if (e.target.name === "plano-tipo") sel.tipo = e.target.value;
      if (e.target.name === "plano-freq") sel.freq = e.target.value;
      desenhar();
    });
    desenhar();
  }

  // ---------------------------------------------------------------- convênios
  if (C.convenios && bloqueado("convenios")) $$(".convenios").forEach(function (el) { el.hidden = true; });
  $$("[data-wa-convenio]").forEach(function (a) { a.href = linkWhats(modelo("convenio", { convenio: a.getAttribute("data-wa-convenio") })); });

  // ================================================================ CAMPANHAS (FOCO ALL ACCESS e futuras)
  function htmlOferta(c) {
    var total = c.valor.parcelas * c.valor.valorParcela;
    return '<p class="campanha__preco"><span class="campanha__parcelas">' + c.valor.parcelas + 'x</span> <strong data-campanha-parcela>' + real(c.valor.valorParcela, true) + "</strong> <small>" + esc(c.valor.forma) + "</small></p>" +
      '<p class="campanha__total">Total: <strong data-campanha-total>' + real(total, true) + "</strong> · " + c.periodoMeses + " meses · acesso " + esc(c.acesso.toLowerCase()) + "</p>";
  }
  function htmlCampanha(c, variante) {
    var e = estadoCampanha(c);
    var chips = (c.modalidades || []).map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("");
    var cond = (c.condicoes || []).map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("");
    var tituloTag = variante === "landing" ? "h1" : "h2";
    return '<div class="campanha__fundo" aria-hidden="true">' + (c.fotoFundo ? '<img src="' + esc(c.fotoFundo) + '" alt="" loading="lazy" decoding="async">' : "") + "</div>" +
      '<div class="conteiner campanha__grade">' +
        '<div class="campanha__texto revela">' + seloStatus(e, c.autorizacaoComercial) +
          '<p class="sobretitulo">' + (variante === "landing" ? "Campanha FOCO" : "Campanha em destaque") + "</p>" +
          "<" + tituloTag + ' class="campanha__titulo" id="t-campanha"><span>' + esc(c.nome) + "</span><em>" + esc(c.titulo) + "</em></" + tituloTag + ">" +
          '<p class="campanha__descricao">' + esc(c.descricao) + "</p>" +
          '<ul class="campanha__chips" aria-label="Modalidades contempladas">' + chips + "</ul>" +
        "</div>" +
        '<div class="campanha__oferta revela">' + htmlOferta(c) +
          '<ul class="campanha__condicoes" aria-label="Condições informadas na campanha">' + cond + "</ul>" +
          '<div class="acoes"><a class="botao botao--primario botao--grande" target="_blank" rel="noopener" data-campanha-cta href="' + esc(linkWhats(c.whatsapp)) + '">' + esc(c.cta) + "</a>" +
          (variante === "landing" ? '<a class="botao botao--contorno" href="./#planos">Ver todos os planos</a>' : '<a class="botao botao--contorno" href="' + esc(c.destino) + '">Ver a campanha</a>') + "</div>" +
          '<p class="nota">' + esc(c.contexto) + " Disponibilidade e condições confirmadas pela equipe no atendimento." + (c.video ? "" : (HOMOLOG ? ' <span class="pendente">vídeo da campanha: aguardando arquivo original</span>' : "")) + "</p>" +
        "</div>" +
      "</div>";
  }
  var cHome = campanhaPara("home"), secHome = $("[data-campanha-home]");
  if (secHome && cHome) { secHome.innerHTML = htmlCampanha(cHome, "home"); secHome.hidden = false; secHome.setAttribute("data-campanha", cHome.id); }
  else if (secHome) secHome.remove();

  var cPlanos = campanhaPara("planos"), boxPlanos = $("[data-campanha-planos]");
  if (boxPlanos && cPlanos && !(boxPlanos.parentElement && boxPlanos.parentElement.closest("[hidden]"))) {
    boxPlanos.innerHTML = '<p class="oferta-especial__rotulo">Oferta especial · campanha promocional — não faz parte da tabela regular</p>' + seloStatus(estadoCampanha(cPlanos), cPlanos.autorizacaoComercial) +
      '<div class="oferta-especial__grade"><div><h3 class="oferta-especial__nome">' + esc(cPlanos.nome) + "</h3><p>" + esc(cPlanos.descricao) + "</p></div>" +
      '<div class="oferta-especial__valor">' + htmlOferta(cPlanos) + "</div>" +
      '<div class="oferta-especial__acoes"><a class="botao botao--primario" target="_blank" rel="noopener" href="' + esc(linkWhats(cPlanos.whatsapp)) + '">' + esc(cPlanos.cta) + '</a><a class="botao botao--contorno" href="' + esc(cPlanos.destino) + '">Condições</a></div></div>';
    boxPlanos.hidden = false; boxPlanos.setAttribute("data-campanha", cPlanos.id);
  }

  var cBanner = campanhaPara("banner"), banner = $("[data-campanha-banner]");
  var dispensado = false; try { dispensado = cBanner && sessionStorage.getItem("foco_banner_" + cBanner.id) === "1"; } catch (e) { dispensado = false; }
  if (banner && cBanner && !dispensado) {
    banner.innerHTML = '<div class="conteiner faixa-promo__conteudo"><p><span class="faixa-promo__selo">' + (campanhaPublica(cBanner) ? "Campanha" : "Prévia") + "</span> <strong>" + esc(cBanner.nome) + "</strong><span class=\"faixa-promo__extra\"> · " + cBanner.periodoMeses + " meses de acesso " + esc(cBanner.acesso.toLowerCase()) + "</span> · " + cBanner.valor.parcelas + "x " + real(cBanner.valor.valorParcela, true) + " " + esc(cBanner.valor.forma) +
      ' <a href="' + esc(cBanner.destino) + '">Ver condições</a></p><button type="button" class="faixa-promo__fechar" data-banner-fechar aria-label="Dispensar aviso da campanha"><svg class="icone" aria-hidden="true" focusable="false"><use href="#i-fechar"/></svg></button></div>';
    banner.hidden = false; banner.setAttribute("data-campanha", cBanner.id); d.body.classList.add("com-faixa-promo");
    $("[data-banner-fechar]", banner).addEventListener("click", function () { banner.hidden = true; d.body.classList.remove("com-faixa-promo"); try { sessionStorage.setItem("foco_banner_" + cBanner.id, "1"); } catch (e) { /* sem armazenamento */ } });
  } else if (banner) banner.remove();

  // Landing page da campanha (promocoes/<id>/): mostra a campanha ou um aviso de indisponibilidade.
  var landing = $("[data-campanha-landing]");
  if (landing) {
    var id = landing.getAttribute("data-campanha-landing");
    var cL = (C.campanhas || []).filter(function (c) { return c.id === id; })[0];
    if (cL && campanhaVisivel(cL)) { landing.innerHTML = htmlCampanha(cL, "landing"); landing.setAttribute("data-estado", "visivel"); }
    else {
      landing.setAttribute("data-estado", "indisponivel");
      landing.innerHTML = '<div class="conteiner campanha__indisponivel"><p class="sobretitulo">Campanha FOCO</p><h1 class="titulo">Esta campanha não está ativa no momento.</h1>' +
        '<p class="texto-longo">Confira os planos regulares ou fale com a equipe para saber das condições atuais.</p><div class="acoes"><a class="botao botao--primario" href="./#planos">Ver planos e valores</a>' +
        '<a class="botao botao--contorno" target="_blank" rel="noopener" href="' + esc(linkWhats(C.mensagens.planos)) + '">Falar com a equipe</a></div></div>';
    }
  }
  // Links "Promoções": com campanha exibível vão para a landing; sem campanha, para os planos.
  if (!campanhaPara("landing")) $$("[data-menu-promocoes]").forEach(function (a) { a.setAttribute("href", "#planos"); a.textContent = a.closest(".rodape") ? "Planos e valores" : "Planos"; });

  // ================================================================ FOCO CAREERS (oportunidades)
  var boxVagas = $("[data-vagas]");
  if (boxVagas) {
    var vagas = (C.vagas || []).filter(function (v) { return vagaVisivel(v); });
    boxVagas.innerHTML = vagas.length ? vagas.map(function (v) {
      var pub = vagaPublica(v);
      return '<article class="vaga revela" data-vaga="' + esc(v.id) + '">' +
        (v.foto ? '<figure class="vaga__foto"><img src="' + esc(v.foto) + '" alt="Coach da FOCO durante o FOCO MURPH" loading="lazy" decoding="async" width="800" height="1200"></figure>' : "") +
        '<div class="vaga__corpo">' + (HOMOLOG ? seloStatus(pub ? "ABERTA" : v.status, pub, "da vaga") : "") +
          '<p class="vaga__rotulo">Oportunidade</p><h3 class="vaga__cargo">' + esc(v.cargo) + "</h3>" +
          '<p class="vaga__turno"><span>Turno</span> ' + esc(v.turno) + "</p>" +
          '<h4 class="vaga__subtitulo">Requisitos</h4><ul class="vaga__requisitos">' + v.requisitos.map(function (r) { return "<li>" + esc(r) + "</li>"; }).join("") + "</ul>" +
          '<a class="botao botao--primario" target="_blank" rel="noopener" data-vaga-cta href="' + esc(linkWhats(v.whatsapp, v.contato)) + '">' + esc(v.cta) + "</a>" +
          ((v.imagens || []).length ? '<p class="vaga__pecas">' + v.imagens.map(function (src, i) { return '<a href="' + esc(src) + '" target="_blank" rel="noopener">Ver peça original ' + (i + 1) + "</a>"; }).join(" · ") + "</p>" : (HOMOLOG ? '<p class="nota"><span class="pendente">peças originais da vaga: aguardando arquivos</span></p>' : "")) +
          '<p class="nota">Demais informações sobre a vaga: com a equipe da FOCO. O contato é pelo WhatsApp oficial; o site não coleta currículos.</p>' +
        "</div></article>";
    }).join("") : '<div class="vaga vaga--vazia"><p class="vaga__rotulo">Oportunidades</p><p>No momento, não há vagas divulgadas no site. Novas oportunidades são anunciadas pela equipe no <a href="' + esc((C.social || {}).instagram || "#") + '" target="_blank" rel="noopener">Instagram oficial</a>.</p></div>';
  }

  // ================================================================ MODALIDADES (não confirmadas saem na publicação)
  (C.modalidades || []).forEach(function (m) {
    if (!HOMOLOG && !m.confirmada) $$('[data-modalidade="' + m.id + '"]').forEach(function (el) { el.remove(); });
  });

  // ================================================================ VISUALIZADOR: ampliar peça oficial
  $$("[data-zoom]").forEach(function (b) {
    var area = b.closest(".visualizador").querySelector("[data-zoom-area]");
    b.hidden = false;
    b.addEventListener("click", function () {
      var on = !area.classList.contains("ampliado");
      area.classList.toggle("ampliado", on); b.setAttribute("aria-pressed", String(on)); b.textContent = on ? "Ajustar à tela" : "Ampliar";
    });
  });

  window.FocoComercial = { partesRecife: partesRecife, proximoHorario: proximoHorario, estadoCampanha: estadoCampanha, campanhaPublica: campanhaPublica, campanhaVisivel: campanhaVisivel, vagaPublica: vagaPublica, homologacao: HOMOLOG };
})();

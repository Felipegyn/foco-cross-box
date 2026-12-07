/*
 * FOCO CROSS BOX — CONFIGURAÇÃO CENTRAL
 * --------------------------------------------------------------
 * Fonte única de verdade para dados comerciais, contatos, links e
 * identificadores de análise. Depois de editar este arquivo, rode:
 *
 *     node tools/sincronizar-config.mjs
 *
 * O script copia os links para o index.html (para que funcionem mesmo
 * sem JavaScript). No navegador, o main.js também aplica estes valores.
 *
 * Itens marcados como PENDENTE precisam de confirmação com a proprietária.
 */
window.FOCO_CONFIG = {
  // PUBLICADO em 07/12/2026 (v2.1.1) por ordem da Direção NEXO, com autorização da FOCO declarada pela Direção
  // (publicação, uso de imagem, vigência de horários/planos, campanha e vaga). Ver docs/REGISTRO-HOMOLOGACAO.md (P-01).
  // "homologacao: true" = modo prévia interna (faixa "não publicar" + selos). Em produção: false.
  versao: "v2.1.3",
  homologacao: false,

  empresa: {
    nome: "FOCO CROSS BOX",
    // Proposta de campanha criada pela NEXO — NÃO é slogan oficial aprovado.
    sloganProposta: "Seu limite é só o começo.",
    site: "https://felipegyn.github.io/foco-cross-box/", // GitHub Pages (07/12/2026). Domínio próprio: trocar aqui e rodar tools/publicar.mjs
  },

  endereco: {
    rua: "Rua Adélia Cabús, 250",
    bairro: "Candeias",
    cidade: "Jaboatão dos Guararapes",
    uf: "PE",
    cep: "54440-240",
    pais: "BR",
  },

  contato: {
    telefoneExibicao: "(81) 99693-1545",
    telefoneE164: "+5581996931545",
    // Conferido em 05/11/2026: o link da bio do Instagram (wa.link/qsvzu0)
    // redireciona para este mesmo número. Confirmar com a proprietária antes de publicar.
    whatsapp: "5581996931545",
  },

  // Mensagens pré-preenchidas (codificadas automaticamente com encodeURIComponent)
  mensagens: {
    experimental: "Olá! Conheci a FOCO CROSS BOX pelo site e gostaria de saber como funciona a aula experimental.",
    planos: "Olá! Gostaria de conhecer os planos e valores da FOCO CROSS BOX.",
    horarios: "Olá! Gostaria de consultar os horários de treinamento da FOCO CROSS BOX.",
    geral: "Olá! Conheci a FOCO CROSS BOX pelo site e gostaria de mais informações.",
    // Modelos contextuais (v2.1). As {chaves} são preenchidas pelo site; o envio depende do clique do visitante.
    treinoHorario: "Olá! Conheci o FOCO CROSS BOX pelo site e gostaria de informações sobre os treinos de {dia} às {horario}.",
    plano: "Olá! Conheci o FOCO CROSS BOX pelo site e gostaria de saber mais sobre o plano {plano}, com frequência de {frequencia}, no valor anunciado de {valor}. Poderiam me passar mais informações?",
    convenio: "Olá! Conheci o FOCO CROSS BOX pelo site e gostaria de saber como treinar pelo {convenio}.",
    feriado: "Olá! Conheci o FOCO CROSS BOX pelo site e gostaria de saber os horários especiais do feriado.",
    hyrox: "Olá! Conheci o FOCO CROSS BOX pelo site e gostaria de saber mais sobre as aulas de HYROX.",
    aulasEspecificas: "Olá! Conheci o FOCO CROSS BOX pelo site e gostaria de saber mais sobre as aulas específicas.",
  },

  social: {
    instagram: "https://www.instagram.com/fococrossbox/",
  },

  google: {
    // Links públicos do Google Maps (formato oficial "Maps URLs").
    // PENDENTE: substituir pelo link curto do Perfil da Empresa quando a proprietária enviar.
    maps: "https://www.google.com/maps/search/?api=1&query=FOCO%20CROSS%20BOX%2C%20Rua%20Ad%C3%A9lia%20Cab%C3%BAs%2C%20250%2C%20Candeias%2C%20Jaboat%C3%A3o%20dos%20Guararapes%20-%20PE%2C%2054440-240",
    rotas: "https://www.google.com/maps/dir/?api=1&destination=FOCO%20CROSS%20BOX%2C%20Rua%20Ad%C3%A9lia%20Cab%C3%BAs%2C%20250%2C%20Candeias%2C%20Jaboat%C3%A3o%20dos%20Guararapes%20-%20PE%2C%2054440-240",
    // Mapa incorporado carregado somente quando o visitante clica (desempenho e privacidade)
    mapaEmbed: "https://www.google.com/maps?q=Rua%20Ad%C3%A9lia%20Cab%C3%BAs%2C%20250%2C%20Candeias%2C%20Jaboat%C3%A3o%20dos%20Guararapes%20-%20PE&output=embed",
    // PENDENTE: link oficial "Escrever avaliação" do Perfil da Empresa (g.page/r/... /review)
    avaliar: null,
    // Referência registrada na captura fornecida — não é atualização em tempo real.
    notaCaptura: { nota: "5,0", total: 5, referencia: "captura do Perfil da Empresa enviada à NEXO" },
  },

  // Plataformas citadas na bio do Instagram ("Aceitamos GYMPASS e TOTALPASS").
  // Condições, planos aceitos e check-ins: PENDENTE de confirmação.
  parceiros: {
    wellhub: "https://wellhub.com/pt-br/search/partners/foco-crossbox-jaboatao-dos-guararapes/",
    totalpass: "https://totalpass.com/br/academias/foco-cross-box/",
  },

  // =====================================================================================
  // DADOS COMERCIAIS — FONTE ÚNICA (v2.1). Separação obrigatória: horários · planos regulares ·
  // convênios · campanhas promocionais · oportunidades profissionais. Cada bloco registra a origem.
  // "validado": vigência confirmada pela proprietária. Com homologacao:false, bloco não validado
  // não é exibido (o site volta para a chamada ao WhatsApp). Após editar: node tools/sincronizar-config.mjs
  // Guia completo: docs/GESTAO-COMERCIAL.md
  // =====================================================================================

  // Horários — peça oficial "HORÁRIOS DA SEMANA" (WhatsApp Image 2026-12-06 at 22.14.17.jpeg, recebida em 06/12/2026).
  // Dias: 0 = domingo … 6 = sábado. Horários programados, NÃO vagas disponíveis (não há sistema de reservas).
  horarios: {
    validado: true, // vigência confirmada pela Direção em 07/12/2026 (autorização da FOCO)
    fusoHorario: "America/Recife",
    fonte: { peca: "assets/img/oficiais/foco-horarios-semana.webp", miniatura: "assets/img/oficiais/foco-horarios-semana-360.webp", original: "WhatsApp Image 2026-12-06 at 22.14.17.jpeg", sha256: "f875a532e95529541d1bd6f54a40ddb8215f8d65ce96546f56f86984e02573ff", recebido: "2026-12-06" },
    dias: {
      1: { manha: ["05:30", "06:30", "07:30", "08:30"], tarde: ["12:30", "16:30", "17:30"], noite: ["18:30", "19:30", "20:30"] },
      2: { manha: ["05:30", "06:30", "07:30", "08:30"], tarde: ["12:30", "16:30", "17:30"], noite: ["18:30", "19:30", "20:30"] },
      3: { manha: ["05:30", "06:30", "07:30", "08:30"], tarde: ["12:30", "16:30", "17:30"], noite: ["18:30", "19:30", "20:30"] },
      4: { manha: ["05:30", "06:30", "07:30", "08:30"], tarde: ["12:30", "16:30", "17:30"], noite: ["18:30", "19:30", "20:30"] },
      5: { manha: ["05:30", "06:30", "07:30", "08:30"], tarde: ["12:30", "16:30", "17:30"], noite: ["18:30", "19:30"] }, // sexta: último às 19:30
      6: { manha: ["08:00", "09:00"] },
      0: { manha: ["09:00"] },
    },
    observacoes: ["Na sexta-feira, o último horário é às 19h30.", "Consultar horários especiais para feriados."],
    // Feriados NACIONAIS (lista pública). Nesses dias o site pede para consultar os horários especiais.
    // Feriados estaduais/municipais e a grade especial de cada feriado: a confirmar com a FOCO.
    feriados: [
      { data: "2026-12-25", nome: "Natal" }, { data: "2027-01-01", nome: "Confraternização Universal" },
      { data: "2027-03-26", nome: "Sexta-feira Santa" }, { data: "2027-04-21", nome: "Tiradentes" },
      { data: "2027-05-01", nome: "Dia do Trabalho" }, { data: "2027-09-07", nome: "Independência do Brasil" },
      { data: "2027-10-12", nome: "Nossa Senhora Aparecida" }, { data: "2027-11-02", nome: "Finados" },
      { data: "2027-11-15", nome: "Proclamação da República" }, { data: "2027-11-20", nome: "Dia Nacional de Zumbi e da Consciência Negra" },
      { data: "2027-12-25", nome: "Natal" },
    ],
  },

  // Planos regulares — peça oficial "PLANOS E VALORES" (WhatsApp Image 2026-12-06 at 22.14.18.jpeg, 06/12/2026).
  // Valores reproduzidos sem alteração. NÃO informados na peça (e por isso não exibidos): parcelamento,
  // valor total, taxas, fidelidade, cancelamento. Nenhum plano é destacado como "mais vendido".
  planos: {
    validado: true, // vigência confirmada pela Direção em 07/12/2026 (autorização da FOCO)
    fonte: { peca: "assets/img/oficiais/foco-planos-valores.webp", miniatura: "assets/img/oficiais/foco-planos-valores-360.webp", original: "WhatsApp Image 2026-12-06 at 22.14.18.jpeg", sha256: "a64154c1d6c55fae74fdac19d5e02b40e2b65dbaa7a945665bab79f88b9c015d", recebido: "2026-12-06" },
    frequencias: [
      { id: "3x", rotulo: "3x na semana" },
      { id: "5x", rotulo: "5x na semana" },
      { id: "ilimitado", rotulo: "Ilimitado" },
    ],
    tipos: [
      { id: "recorrente", rotulo: "Recorrente", tabela: "Tabela recorrente", condicao: "Pagamento por mês", sufixo: "/mês",
        planos: [
          { id: "semestral-recorrente", nome: "Semestral", valores: { "3x": 169, "5x": 189, ilimitado: 209 } },
          { id: "mensal-recorrente", nome: "Mensal", valores: { "3x": 199, "5x": 219, ilimitado: 239 } },
        ] },
      { id: "fixo", rotulo: "Fixo", tabela: "Tabela fixa", condicao: "Consome limite no cartão", sufixo: "",
        planos: [
          { id: "anual-fixo", nome: "Anual", valores: { "3x": 149, "5x": 169, ilimitado: 189 } },
          { id: "semestral-fixo", nome: "Semestral", valores: { "3x": 159, "5x": 179, ilimitado: 199 } },
        ] },
    ],
  },

  // Convênios / planos de acesso livre — mesma peça oficial. Nomenclatura preservada ("Gympass", "Total Pass").
  convenios: {
    validado: true, // vigência confirmada pela Direção em 07/12/2026 (autorização da FOCO)
    itens: [
      { id: "gympass", nome: "Gympass", condicao: "A partir do plano SILVER+", link: "wellhub" },
      { id: "totalpass", nome: "Total Pass", condicao: "A partir do plano TP3", link: "totalpass" },
    ],
  },

  // Campanhas promocionais — ciclo: RASCUNHO · AGUARDANDO VALIDAÇÃO · PROGRAMADA · ATIVA · PAUSADA · ENCERRADA · ARQUIVADA.
  // Exibição pública só com status ATIVA (ou PROGRAMADA já iniciada) + autorizacaoComercial: true + dentro das datas.
  // Com "fim" definido, a campanha sai do site sozinha após a data (fuso America/Recife). Nada de contador sem data oficial.
  campanhas: [
    {
      id: "foco-all-access",
      nome: "FOCO ALL ACCESS",
      titulo: "6 meses. Sem limites.",                // proposta criativa (sujeita à homologação)
      descricao: "Seis meses de acesso ilimitado ao FOCO: Cross, HYROX e aulas específicas.",
      periodoMeses: 6,
      acesso: "Ilimitado",
      modalidades: ["Cross", "HYROX", "Aulas específicas"],
      valor: { parcelas: 6, valorParcela: 169, forma: "no cartão" }, // total calculado pelo site: 6 × 169 = 1.014
      condicoes: ["Vagas limitadas", "Válido para alunos novos", "Válido para renovações"],
      contexto: "Campanha divulgada pela FOCO no Instagram em 16/11/2026.",
      imagem: null,        // peça "image(20261207-023204).webp": não localizada no disco — anexar quando recebida
      fotoFundo: "assets/img/acervo/n749-power-pb-escuro-1200.webp", // derivado P&B escurecido (tratamento no arquivo, não em CSS)
      video: null,         // vídeo do post DfzsMsbT9NN: original não disponível (Instagram exige login; sem coleta automatizada)
      inicio: null,        // data oficial não informada
      fim: null,           // data oficial não informada (Black Friday possivelmente encerrada)
      status: "ATIVA",                 // publicada por ordem da Direção em 07/12/2026 (sem data oficial de fim:
      autorizacaoComercial: true,      //  para retirar, use status "PAUSADA"/"ENCERRADA" ou defina "fim")
      cta: "Quero o FOCO ALL ACCESS",
      destino: "promocoes/foco-all-access/",
      whatsapp: "Olá! Conheci o FOCO CROSS BOX pelo site e gostaria de saber mais sobre a promoção FOCO ALL ACCESS, com seis meses de acesso ilimitado. Poderiam confirmar a disponibilidade e as condições?",
      posicoes: ["home", "planos", "banner", "landing"],
      prioridade: 1,
      fonte: {
        instagram: "https://www.instagram.com/p/DfzsMsbT9NN/",
        peca: "image(20261207-023204).webp (indicada pela Direção; não localizada no disco)",
        transcricao: "Adendo Executivo nº 02 da Direção (06/12/2026)",
      },
    },
  ],

  // Oportunidades profissionais — ciclo: RASCUNHO · AGUARDANDO VALIDAÇÃO · ABERTA · PAUSADA · ENCERRADA.
  // Exibição pública só com status ABERTA e dentro das datas. Sem coleta de currículos ou dados pessoais.
  vagas: [
    {
      id: "coach-tarde-noite",
      cargo: "Coach",
      turno: "Tarde/noite",
      requisitos: ["Experiência com CrossFit", "Experiência mínima de 6 meses", "Boa comunicação", "Simpatia", "Proatividade"],
      descricao: null,     // remuneração, benefícios, regime, quantidade, jornada e prazo: NÃO informados
      foto: "assets/img/acervo/n133-murph-pb-800.webp",       // derivado P&B (N133, coach no FOCO MURPH)
      imagens: [],         // peças "image(20261207-023047).webp" e "image(20261207-023110).webp": não localizadas
      contato: "5581996931545",
      abertura: null,
      encerramento: null,
      status: "ABERTA",               // publicada por ordem da Direção em 07/12/2026
      cta: "Quero fazer parte do time",
      whatsapp: "Olá! Conheci o FOCO CROSS BOX pelo site e tenho interesse na oportunidade para coach. Gostaria de saber mais sobre a disponibilidade da vaga e o processo seletivo.",
      fonte: { transcricao: "Adendo Executivo nº 02 da Direção (06/12/2026)", observacao: "6 meses de experiência: conforme a primeira peça" },
    },
  ],

  // Modalidades — Cross Training (site desde a v1). HYROX e aulas específicas: citadas na campanha FOCO ALL ACCESS,
  // a confirmar com a proprietária. Sem afirmação de afiliação, licença ou certificação (CrossFit/HYROX são marcas de terceiros).
  modalidades: [
    { id: "cross", nome: "Cross Training", confirmada: true },
    { id: "hyrox", nome: "HYROX", confirmada: true, fonte: "Campanha FOCO ALL ACCESS (publicação autorizada em 07/12/2026)" },
    { id: "aulas-especificas", nome: "Aulas específicas", confirmada: true, fonte: "Campanha FOCO ALL ACCESS (publicação autorizada em 07/12/2026)" },
  ],

  // Mídia real do acervo enviado pela FOCO (ZIPs de 16/11/2026). AUTORIZAÇÃO DE PUBLICAÇÃO: PENDENTE
  // (ver docs/ACERVO-CURADORIA-E-DIREITOS.md). Fotos: tools/curadoria/selecao.json → tools/gerar-derivados.mjs.
  midia: {
    // Logotipo oficial enviado em 05/11/2026 (original preservado em logo-foco-original.jpg).
    logo: "assets/img/marca/logo-foco.svg",
    simbolo: "assets/img/marca/simbolo-foco.svg",
    // Vídeo real "GIF ROBERTA.mp4" (FOCO OPEN 03/2025), recodificado sem áudio, H.264, faststart.
    heroVideo720: "assets/video/foco-hero-720x1280.mp4", // 1,4 MB — telas largas ou alta densidade
    heroVideo540: "assets/video/foco-hero-540x960.mp4",  // 0,8 MB — celulares comuns
    heroPoster: "assets/img/hero/foco-hero-poster-720.webp",
  },

  // Living Gallery: tempo de cada foto (ms). Pausa automática fora da tela e com a aba oculta.
  galeria: { intervalo: 5500 },

  // Links de origem (UTM) prontos para bio, stories e Perfil da Empresa (adicione o domínio final antes de usar).
  // Na v1 este bloco se chamava "campanhas"; renomeado na v2.1 para não colidir com as campanhas promocionais.
  linksUtm: {
    bioInstagram: "?utm_source=instagram&utm_medium=social&utm_campaign=bio#estrutura",
    bioAgendar: "?utm_source=instagram&utm_medium=social&utm_campaign=bio_agendar#agendar",
    googlePerfil: "?utm_source=google&utm_medium=organic&utm_campaign=perfil_empresa#estrutura",
    storiesExperimental: "?utm_source=instagram&utm_medium=stories&utm_campaign=aula_experimental#agendar",
    bioHorarios: "?utm_source=instagram&utm_medium=social&utm_campaign=bio_horarios#horarios",
    bioPlanos: "?utm_source=instagram&utm_medium=social&utm_campaign=bio_planos#planos",
    bioAllAccess: "promocoes/foco-all-access/?utm_source=instagram&utm_medium=social&utm_campaign=foco_all_access",
    bioTrabalheConosco: "?utm_source=instagram&utm_medium=social&utm_campaign=trabalhe_conosco#carreiras",
  },

  // Análise: DESATIVADA. Nada é carregado nem disparado até preencher os IDs
  // autorizados, publicar a política de privacidade e ativar "habilitado".
  analise: {
    habilitado: false,
    ga4: "",  // ex.: "G-XXXXXXXXXX"
    gtm: "",  // ex.: "GTM-XXXXXXX"
  },

  nexo: { url: "https://nexobytech.com.br" }, // crédito no padrão do site da Mac Estopas

  // Portal TARGET LOCK — FOCO NO ALVO (v2: ≈2,3 s de abertura + 0,6 s de transição para o Hero).
  // Tempos em milissegundos; distâncias em unidades do logotipo (o logotipo inteiro mede 604 de largura).
  // Valores da v1 (≈4,4 s + clique) preservados na tag v1.0.0-baseline-2026-11-05.
  portal: {
    autoAvancar: true,   // ao terminar, abre o conteúdo sozinho; "Pular abertura" e qualquer toque adiantam
    pausaFinal: 120,
    escalaInicial: { desktop: 1.3, celular: 1.6 },          // tamanho do símbolo no centro antes de formar o logotipo
    cena1: { fotoOpacidade: 0.24, fotoDuracao: 900, zoomDe: 1.1 }, // foto real P&B ao fundo
    aneis: { inicio: 120, duracao: 620, intervalo: 90, easing: "cubic-bezier(.6, 0, .2, 1)" },
    flecha: { atraso: 40, duracao: 480, distancia: 520, easing: "cubic-bezier(.55, 0, .1, 1)" },
    impacto: {
      pulsoDuracao: 520, pulsoEscala: 10,
      ondaDuracao: 760, ondaEscala: 17,          // onda de energia
      luzDuracao: 480, luzIntensidade: 0.55,     // iluminação laranja no impacto
      vibracao: 2, vibracaoDuracao: 200,         // deslocamento máximo, sem deformar o símbolo
      particulas: 8, particulasDistancia: [30, 96], particulasDuracao: 520,
    },
    marca: { atraso: 160, duracao: 620, easing: "cubic-bezier(.7, 0, .2, 1)" }, // alvo vai para a posição do logotipo
    nome: { atraso: 180, duracao: 560, easing: "cubic-bezier(.2, .7, .2, 1)" },  // FOCO CROSSBOX surge da esquerda para a direita
    textos: { atraso: 380, intervalo: 120, duracao: 450 },
    transicao: { duracao: 600, easing: "cubic-bezier(.7, 0, .25, 1)" },        // abertura circular a partir do alvo
  },
};

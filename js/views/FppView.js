window.MiraViews = window.MiraViews || {};

window.MiraViews.FppView = {
  setup() {
    const api = Vue.inject('api');
    const user = Vue.inject('user');
    const initialData = Vue.inject('initialData');
    const setGlobalLoading = Vue.inject('setGlobalLoading');
    const utils = window.MiraUtils;

    const modo = Vue.ref('LISTA'); // 'LISTA' | 'WIZARD' | 'DETALHE'
    const step = Vue.ref(1);
    const loading = Vue.ref(false);
    const iaLoadingCampo = Vue.ref('');
    const lista = Vue.ref([]);
    const detalhe = Vue.ref(null);
    const resultadoEnvio = Vue.ref(null);

    const filtros = Vue.reactive({ busca: '', area: 'TODAS', status: 'TODOS', prioridade: 'TODAS', ano: '' });
    const avalForm = Vue.reactive({ status_novo: 'Aprovado', matricula_gerente: '' });

    const anexosPendentes = Vue.ref([]);
    const tempAnexo = Vue.reactive({ file: null, desc: '' });
    const uploadingAnexo = Vue.ref(false);

    const areasTematicas = [
      {
        codigo: 'MVI',
        titulo: 'Mortes Violentas Intencionais',
        desc: 'Aquisições de viaturas táticas, armamento, munições e tecnologia para redução de homicídios e crimes letais.',
        icone: 'bi-shield', corTexto: 'text-danger', corBadge: 'bg-danger',
        corIconBg: 'bg-danger bg-opacity-10 text-danger', classeCard: 'fpp-card-mvi'
      },
      {
        codigo: 'EVM',
        titulo: 'Violência contra a Mulher',
        desc: 'Estruturação da Patrulha Maria da Penha, viaturas lilás e salas de acolhimento humanizado para atendimento às vítimas.',
        icone: 'bi-heart-pulse', corTexto: 'text-primary', corBadge: 'bg-primary',
        corIconBg: 'bg-primary bg-opacity-10 text-primary', classeCard: 'fpp-card-evm'
      },
      {
        codigo: 'MQV',
        titulo: 'Melhoria da Qualidade de Vida',
        desc: 'Equipamentos de musculação, academias policiais, climatização de alojamentos e saúde ocupacional preventiva.',
        icone: 'bi-activity', corTexto: 'text-success', corBadge: 'bg-success',
        corIconBg: 'bg-success bg-opacity-10 text-success', classeCard: 'fpp-card-mqv'
      }
    ];

    const passosMeta = [
      { num: 1, nome: 'Área Temática & Prioridade' },
      { num: 2, nome: 'Identificação' },
      { num: 3, nome: 'Objetivos' },
      { num: 4, nome: 'Justificativa' },
      { num: 5, nome: 'Público-Alvo' },
      { num: 6, nome: 'Resultados & Metas' },
      { num: 7, nome: 'Sustentabilidade' },
      { num: 8, nome: 'Localização' },
      { num: 9, nome: 'Materiais & Orçamento' },
      { num: 10, nome: 'Implementação' },
      { num: 11, nome: 'Resumo & Envio' }
    ];

    const getCleanForm = () => {
      const ano = new Date().getFullYear();
      return {
        ano,
        area_tematica: 'MVI',
        prioridade: 'Não Prioritário',
        numero_protocolo: `FPP-MVI-${ano}-...`,
        titulo_projeto: '',
        orgao_instituicao: 'Polícia Militar do Estado de Sergipe - PMSE / Secretaria de Estado da Segurança Pública',
        nome_proponente: user.nome || '',
        cargo_funcao: '',
        unidade_proponente: user.lotacao || '',
        telefone_contato: user.telefone || '',
        email_contato: user.email || '',
        objetivo_geral: '',
        objetivos_especificos_txt: '',
        justificativa_tecnica: '',
        publico_direto: '',
        publico_indireto: '',
        resultados_esperados: '',
        metas_txt: '',
        sustentabilidade: '',
        mensuracao: '',
        locais: [{ item: '', quantidade: '', endereco: '' }],
        orcamento: [{ nome: '', descricao: '', marca: '', natureza: '4.4.90 (Investimento)', quantidade: 1, unitario: 0 }],
        pesquisa_precos_obs: '',
        implementacao: ''
      };
    };

    const form = Vue.reactive(getCleanForm());

    const atualizarPreviewProtocolo = async () => {
      form.numero_protocolo = `FPP-${form.area_tematica}-${form.ano}-...`;
      try {
        const res = await api('obterProximoProtocoloFPP', {
          matricula: user.matricula,
          area_tematica: form.area_tematica,
          ano: Number(form.ano)
        });
        if (res.success && res.numero_protocolo) {
          form.numero_protocolo = res.numero_protocolo;
        }
      } catch (e) {}
    };

    const selecionarArea = (cod) => {
      form.area_tematica = cod;
      atualizarPreviewProtocolo();
    };

    const areaAtualObj = Vue.computed(() =>
      areasTematicas.find(a => a.codigo === form.area_tematica) || areasTematicas[0]
    );
    const passoAtualObj = Vue.computed(() => passosMeta[step.value - 1] || passosMeta[0]);
    const proximoPassoObj = Vue.computed(() => passosMeta[step.value] || null);

    const totalInvestimento = Vue.computed(() =>
      form.orcamento
        .filter(i => String(i.natureza).startsWith('4.4.90'))
        .reduce((acc, i) => acc + (Number(i.quantidade || 0) * Number(i.unitario || 0)), 0)
    );
    const totalCusteio = Vue.computed(() =>
      form.orcamento
        .filter(i => String(i.natureza).startsWith('3.3.90'))
        .reduce((acc, i) => acc + (Number(i.quantidade || 0) * Number(i.unitario || 0)), 0)
    );
    const totalGeral = Vue.computed(() => totalInvestimento.value + totalCusteio.value);

    const addLocal = () => form.locais.push({ item: '', quantidade: '', endereco: '' });
    const removeLocal = (idx) => {
      if (form.locais.length > 1) form.locais.splice(idx, 1);
      else Object.assign(form.locais[0], { item: '', quantidade: '', endereco: '' });
    };

    const addItemOrc = () => form.orcamento.push({ nome: '', descricao: '', marca: '', natureza: '4.4.90 (Investimento)', quantidade: 1, unitario: 0 });
    const removeItemOrc = (idx) => {
      if (form.orcamento.length > 1) form.orcamento.splice(idx, 1);
      else Object.assign(form.orcamento[0], { nome: '', descricao: '', marca: '', natureza: '4.4.90 (Investimento)', quantidade: 1, unitario: 0 });
    };

    const abrirNovaProposta = () => {
      Object.assign(form, getCleanForm());
      anexosPendentes.value = [];
      resultadoEnvio.value = null;
      step.value = 1;
      modo.value = 'WIZARD';
      atualizarPreviewProtocolo();
      window.scrollTo(0, 0);
    };

    const reiniciarProposta = () => {
      if (!confirm('Deseja limpar os campos e iniciar uma nova proposta FPP?')) return;
      abrirNovaProposta();
    };

    const irParaPasso = (n) => {
      window.scrollTo(0, 0);
      step.value = Math.min(Math.max(1, n), 11);
    };

    const fileToBase64 = (file) => new Promise((resolve, reject) => {
      const r = new FileReader();
      r.readAsDataURL(file);
      r.onload = () => resolve(r.result);
      r.onerror = reject;
    });

    const enviarAnexoDiretoFpp = async () => {
      if (!tempAnexo.file || !detalhe.value?.fpp?.id_fpp) return alert('Selecione um arquivo.');
      if (tempAnexo.file.size > 20 * 1024 * 1024) return alert('Arquivo excede 20 MB.');
      uploadingAnexo.value = true;
      try {
        const base64 = await fileToBase64(tempAnexo.file);
        const res = await api('adicionarAnexoDrive', {
          matricula_autor: user.matricula,
          tipo_pai: 'FPP',
          id_pai: detalhe.value.fpp.id_fpp,
          file_data: base64,
          file_name: tempAnexo.file.name,
          file_desc: tempAnexo.desc || tempAnexo.file.name
        });
        if (res.success) {
          tempAnexo.file = null;
          tempAnexo.desc = '';
          const el = document.getElementById('inputAnexoFppDetalhe');
          if (el) el.value = '';
          bootstrap.Modal.getInstance(document.getElementById('modalAnexoFppDetalhe'))?.hide();
          await abrirDetalhe(detalhe.value.fpp.id_fpp);
        } else alert(res.message);
      } finally {
        uploadingAnexo.value = false;
      }
    };

    const mudarPrioridadeAdmin = async (novaPrioridade) => {
      if (!detalhe.value?.fpp?.id_fpp) return;
      setGlobalLoading(true);
      try {
        const res = await api('alterarPrioridadeFPP', {
          solicitante_matricula: user.matricula,
          id_fpp: detalhe.value.fpp.id_fpp,
          prioridade: novaPrioridade
        });
        if (res.success) {
          detalhe.value.fpp.prioridade = res.prioridade;
          await carregarLista();
        } else {
          alert(res.message);
        }
      } finally {
        setGlobalLoading(false);
      }
    };

    const sugerirComIA = async (campo) => {
      iaLoadingCampo.value = campo;
      try {
        const areaDesc = `${areaAtualObj.value.codigo} (${areaAtualObj.value.titulo})`;
        const tituloRef = form.titulo_projeto || 'Aquisição de equipamentos/viaturas para a PMSE';
        const itensTxt = form.orcamento.filter(i => i.nome).map(i => `${i.quantidade}x ${i.nome}`).join(', ') || 'bens e serviços operacionais';
        const sys = 'Você é um especialista em planejamento da Polícia Militar do Estado de Sergipe (PMSE) e elaboração de FPP conforme a Portaria SSP nº 1998/2025.';

        const prompts = {
          titulo_projeto: `Sugira apenas 1 título técnico formal e objetivo (1 linha, sem aspas) para um projeto da PMSE no eixo ${areaDesc} em Sergipe (${form.ano}).`,
          objetivo_geral: `Redija o "I. Objetivo Geral" (1 parágrafo iniciando com verbo no infinitivo) para o projeto "${tituloRef}" no eixo ${areaDesc}.`,
          objetivos_especificos_txt: `Liste de 3 a 4 objetivos específicos numerados (1., 2., 3.) para o projeto "${tituloRef}" no eixo ${areaDesc}.`,
          justificativa_tecnica: `Redija a "III. Justificativa Técnica" (2 a 3 parágrafos formais) para o projeto "${tituloRef}" (${areaDesc}), considerando a mancha criminal em Sergipe e impacto na segurança pública.`,
          publico_direto: `Descreva em 1 parágrafo curto o "Público-Alvo Direto" (efetivo policial militar beneficiado) do projeto "${tituloRef}".`,
          publico_indireto: `Descreva em 1 parágrafo curto o "Público-Alvo Indireto" (sociedade sergipana beneficiada) do projeto "${tituloRef}".`,
          resultados_esperados: `Liste em tópicos com hífen (-) os "V. Resultados Esperados" mensuráveis para o projeto "${tituloRef}".`,
          metas_txt: `Liste de 2 a 3 metas numeradas (1., 2.) quantificáveis para o projeto "${tituloRef}" contemplando: ${itensTxt}.`,
          sustentabilidade: `Redija o item "VII. Sustentabilidade do Projeto" explicando garantia e manutenção contínua pela PMSE para "${tituloRef}".`,
          mensuracao: `Redija o item "VIII. Mensuração dos Resultados" indicando indicadores oficiais (CEACRIM/SSP, ROPs da PMSE) para "${tituloRef}".`,
          pesquisa_precos_obs: `Redija uma justificativa objetiva conforme Art. 5º da Portaria SSP 1998/2025 fundamentando a pesquisa de preços (${itensTxt}).`,
          implementacao: `Liste em etapas numeradas a "XI. Estratégia de Implementação" para "${tituloRef}".`
        };

        const res = await api('consultarIaMira', {
          matricula: user.matricula, prompt: prompts[campo], system_instruction: sys, temperatura: 0.6
        });
        if (res.success && res.texto) form[campo] = res.texto.trim();
        else alert('Falha ao consultar IA: ' + (res.message || 'Erro desconhecido.'));
      } finally {
        iaLoadingCampo.value = '';
      }
    };

    const getPdfOptions = (nomeArquivo) => ({
      margin: [10, 10, 10, 10],
      filename: nomeArquivo,
      image: { type: 'jpeg', quality: 0.96 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    });

    const gerarNomeArquivoPdf = (prot, tit) => {
      const limpo = (tit || 'Proposta_FPP').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40);
      return `${prot || 'FPP'}_${limpo}.pdf`;
    };

    const abrirPreviewPdf = () => {
      bootstrap.Modal.getOrCreateInstance(document.getElementById('modalPreviewPdfFpp')).show();
    };

    const baixarPdfFormatado = async (elementId, nomeArquivo) => {
      const el = document.getElementById(elementId);
      if (!el) return;
      if (typeof window.html2pdf !== 'function') { window.print(); return; }
      setGlobalLoading(true);
      try {
        await window.html2pdf().set(getPdfOptions(nomeArquivo)).from(el).save();
      } finally {
        setGlobalLoading(false);
      }
    };

    const enviarPropostaAeplan = async () => {
      if (!form.titulo_projeto.trim()) return alert('Preencha o Título do Projeto (Passo 2).');
      if (!form.objetivo_geral.trim()) return alert('Preencha o Objetivo Geral (Passo 3).');
      if (!form.justificativa_tecnica.trim()) return alert('Preencha a Justificativa Técnica (Passo 4).');
      if (!confirm('Confirmar envio da proposta FPP para o banco de dados da AEPLAN?')) return;

      setGlobalLoading(true);
      try {
        const objetivosParsed = form.objetivos_especificos_txt
          .split('\n').map(l => l.trim()).filter(Boolean)
          .map((l, idx) => ({ ordem: idx + 1, descricao_objetivo: l.replace(/^\d+[\.\)\-]\s*/, '') }));

        const metasParsed = form.metas_txt
          .split('\n').map(l => l.trim()).filter(Boolean)
          .map((l, idx) => ({
            ordem_objetivo: 1,
            codigo_meta: `M.${String(idx + 1).padStart(2, '0')}`,
            descricao_meta: l.replace(/^\d+[\.\)\-]\s*/, ''),
            indicador: 'Conforme FPP',
            unidade_medida: 'Unid',
            quantidade_prevista: 1,
            prazo_execucao: ''
          }));

        const locaisParsed = form.locais
          .filter(l => l.item || l.endereco)
          .map(l => ({ item_material: l.item, quantidade: l.quantidade, endereco_local: l.endereco }));

        const orcamentoParsed = form.orcamento
          .filter(i => i.nome && (Number(i.quantidade) > 0))
          .map(i => ({
            categoria_item: String(i.natureza).startsWith('4.4.90') ? 'INVESTIMENTO' : 'CUSTEIO',
            codigo_natureza: String(i.natureza).startsWith('4.4.90') ? '4490' : '3390',
            descricao_item: i.nome,
            especificacao_sucinta: i.descricao,
            marca_referencia: i.marca,
            unidade_medida: 'Unid',
            quantidade: Number(i.quantidade || 1),
            valor_unitario: Number(i.unitario || 0),
            cotacoes: []
          }));

        const resDb = await api('salvarPropostaFPP', {
          matricula_proponente: user.matricula,
          ano: Number(form.ano),
          area_tematica: form.area_tematica,
          prioridade: form.prioridade,
          titulo_projeto: form.titulo_projeto,
          fundo_especifico: `${areaAtualObj.value.codigo} - ${areaAtualObj.value.titulo}`,
          orgao_instituicao: form.orgao_instituicao,
          nome_proponente: form.nome_proponente,
          unidade_proponente: form.unidade_proponente,
          cargo_funcao: form.cargo_funcao,
          telefone_contato: form.telefone_contato,
          email_contato: form.email_contato,
          justificativa_tecnica: form.justificativa_tecnica,
          objetivo_geral: form.objetivo_geral,
          publico_direto: form.publico_direto,
          publico_indireto: form.publico_indireto,
          resultados_esperados: form.resultados_esperados,
          sustentabilidade: form.sustentabilidade,
          mensuracao: form.mensuracao,
          pesquisa_precos_obs: form.pesquisa_precos_obs,
          implementacao: form.implementacao,
          objetivos_especificos: objetivosParsed,
          metas_entregas: metasParsed,
          locais: locaisParsed,
          orcamento_itens: orcamentoParsed
        });

        if (!resDb.success) throw new Error(resDb.message || 'Erro ao salvar FPP no banco.');

        for (const anx of anexosPendentes.value) {
          const base64 = await fileToBase64(anx.file);
          await api('adicionarAnexoDrive', {
            matricula_autor: user.matricula,
            tipo_pai: 'FPP',
            id_pai: resDb.id_fpp,
            file_data: base64,
            file_name: anx.file_name,
            file_desc: anx.file_desc
          });
        }

        resultadoEnvio.value = {
          id_fpp: resDb.id_fpp,
          protocolo: resDb.numero_protocolo,
          link_pasta_drive: resDb.link_pasta_drive
        };
      } catch (e) {
        alert('Erro ao enviar: ' + e.message);
      } finally {
        setGlobalLoading(false);
      }
    };

    const carregarLista = async () => {
      loading.value = true;
      try {
        const res = await api('listarPropostasFPP', { matricula: user.matricula });
        if (res.success) lista.value = res.propostas_fpp || [];
        else alert(res.message || 'Erro ao listar propostas FPP.');
      } finally {
        loading.value = false;
      }
    };

    const listaFiltrada = Vue.computed(() => {
      return lista.value.filter(p => {
        const txt = `${p.numero_protocolo} ${p.titulo_projeto} ${p.nome_proponente} ${p.unidade_proponente}`.toLowerCase();
        if (filtros.busca && !txt.includes(filtros.busca.toLowerCase())) return false;
        if (filtros.area !== 'TODAS' && String(p.area_tematica || p.fundo_especifico || '').indexOf(filtros.area) === -1) return false;
        if (filtros.status !== 'TODOS' && p.status_iniciativa !== filtros.status) return false;
        if (filtros.prioridade !== 'TODAS' && String(p.prioridade || 'Não Prioritário') !== filtros.prioridade) return false;
        if (filtros.ano && Number(p.ano) !== Number(filtros.ano)) return false;
        return true;
      });
    });

    const kpisConsulta = Vue.computed(() => {
      const arr = listaFiltrada.value;
      return {
        total: arr.length,
        prioritarias: arr.filter(p => String(p.prioridade || '').trim() === 'Prioritário').length,
        aprovadas: arr.filter(p => ['Aprovado', 'Em Execução', 'Encerrado'].includes(p.status_iniciativa)).length,
        valorTotal: arr.reduce((acc, p) => acc + Number(p.valor_total_fpp || 0), 0)
      };
    });

    const abrirDetalhe = async (idFpp) => {
      setGlobalLoading(true);
      try {
        const res = await api('obterDetalhesFPP', { matricula: user.matricula, id_fpp: idFpp });
        if (res.success) {
          detalhe.value = res;
          avalForm.status_novo = 'Aprovado';
          avalForm.matricula_gerente = res.fpp.matricula_proponente || '';
          modo.value = 'DETALHE';
          window.scrollTo(0, 0);
        } else alert(res.message);
      } finally {
        setGlobalLoading(false);
      }
    };

    const detalheTotais = Vue.computed(() => {
      if (!detalhe.value) return { inv: 0, cust: 0, total: 0 };
      const itens = detalhe.value.orcamento_itens || [];
      const inv = itens
        .filter(i => String(i.categoria_item).toUpperCase().includes('INVEST') || String(i.codigo_natureza).startsWith('4490'))
        .reduce((a, i) => a + Number(i.valor_total_item || 0), 0);
      const cust = itens
        .filter(i => String(i.categoria_item).toUpperCase().includes('CUST') || String(i.codigo_natureza).startsWith('3390'))
        .reduce((a, i) => a + Number(i.valor_total_item || 0), 0);
      const total = Number(detalhe.value.fpp.valor_total_fpp || (inv + cust));
      return { inv, cust, total };
    });

    const avaliarFppAdmin = async () => {
      if (!detalhe.value?.fpp?.id_iniciativa) return;
      if (avalForm.status_novo === 'Aprovado' && !avalForm.matricula_gerente) {
        return alert('Selecione o Gerente Responsável para aprovar.');
      }
      setGlobalLoading(true);
      try {
        const res = await api('avaliarIniciativa', {
          solicitante_matricula: user.matricula,
          id_iniciativa: detalhe.value.fpp.id_iniciativa,
          status_novo: avalForm.status_novo,
          info: { matricula_gerente: avalForm.matricula_gerente }
        });
        if (res.success) {
          bootstrap.Modal.getInstance(document.getElementById('modalAvaliarFppAdmin'))?.hide();
          await abrirDetalhe(detalhe.value.fpp.id_fpp);
          await carregarLista();
        } else alert(res.message);
      } finally {
        setGlobalLoading(false);
      }
    };

    Vue.onMounted(carregarLista);

    return {
      modo, step, loading, iaLoadingCampo, lista, listaFiltrada, kpisConsulta, detalhe, detalheTotais, resultadoEnvio,
      filtros, avalForm, anexosPendentes, tempAnexo, uploadingAnexo,
      areasTematicas, passosMeta, form, user, initialData, utils,
      areaAtualObj, passoAtualObj, proximoPassoObj, totalInvestimento, totalCusteio, totalGeral,
      selecionarArea, atualizarPreviewProtocolo, addLocal, removeLocal, addItemOrc, removeItemOrc,
      enviarAnexoDiretoFpp, mudarPrioridadeAdmin, abrirNovaProposta, reiniciarProposta, irParaPasso, sugerirComIA,
      abrirPreviewPdf, baixarPdfFormatado, gerarNomeArquivoPdf, enviarPropostaAeplan,
      carregarLista, abrirDetalhe, avaliarFppAdmin
    };
  },
  template: `
    <div>
      <!-- 1. LISTA DE CONSULTA -->
      <div v-if="modo === 'LISTA'">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <div>
            <h4 class="text-primary fw-bold m-0"><i class="bi bi-file-earmark-ruled me-2"></i>Propostas FPP (Fundo a Fundo SSP)</h4>
            <small class="text-muted">Consulte propostas, verifique prioridades e gere PDFs oficiais sob demanda</small>
          </div>
          <div class="d-flex gap-2">
            <button class="btn btn-light border btn-sm" @click="carregarLista" title="Atualizar"><i class="bi bi-arrow-clockwise"></i></button>
            <button class="btn btn-primary fw-bold btn-sm px-3" @click="abrirNovaProposta"><i class="bi bi-plus-lg me-1"></i> Nova Proposta FPP</button>
          </div>
        </div>

        <div class="row g-3 mb-3">
          <div class="col-6 col-md-3"><div class="card border-0 shadow-sm p-3 border-start border-4 border-primary"><small class="text-muted fw-bold">TOTAL ENVIADAS</small><div class="fs-3 fw-bold">{{ kpisConsulta.total }}</div></div></div>
          <div class="col-6 col-md-3"><div class="card border-0 shadow-sm p-3 border-start border-4 border-danger"><small class="text-muted fw-bold">PRIORITÁRIAS</small><div class="fs-3 fw-bold text-danger">{{ kpisConsulta.prioritarias }}</div></div></div>
          <div class="col-6 col-md-3"><div class="card border-0 shadow-sm p-3 border-start border-4 border-success"><small class="text-muted fw-bold">APROVADAS</small><div class="fs-3 fw-bold text-success">{{ kpisConsulta.aprovadas }}</div></div></div>
          <div class="col-6 col-md-3"><div class="card border-0 shadow-sm p-3 border-start border-4 border-dark"><small class="text-muted fw-bold">VOLUME TOTAL</small><div class="fs-5 fw-bold text-dark mt-1">{{ utils.formatMoeda(kpisConsulta.valorTotal) }}</div></div></div>
        </div>

        <div class="card border-0 shadow-sm p-2 mb-3">
          <div class="row g-2 align-items-center">
            <div class="col-md-4"><input v-model="filtros.busca" class="form-control form-control-sm" placeholder="Buscar por protocolo, título, proponente..."></div>
            <div class="col-4 col-md-2">
              <select v-model="filtros.area" class="form-select form-select-sm">
                <option value="TODAS">Todas Áreas</option>
                <option value="MVI">MVI</option><option value="EVM">EVM</option><option value="MQV">MQV</option>
              </select>
            </div>
            <div class="col-4 col-md-2">
              <select v-model="filtros.prioridade" class="form-select form-select-sm">
                <option value="TODAS">Todas Prioridades</option>
                <option value="Prioritário">Prioritário</option>
                <option value="Não Prioritário">Não Prioritário</option>
              </select>
            </div>
            <div class="col-4 col-md-2">
              <select v-model="filtros.status" class="form-select form-select-sm">
                <option value="TODOS">Todos Status</option><option value="Em Análise">Em Análise</option><option value="Aprovado">Aprovado</option><option value="Reprovado">Reprovado</option>
              </select>
            </div>
            <div class="col-4 col-md-2"><input v-model="filtros.ano" type="number" class="form-control form-control-sm" placeholder="Ano"></div>
          </div>
        </div>

        <div v-if="loading" class="text-center py-5"><div class="spinner-border text-primary"></div></div>
        <div v-else class="table-responsive bg-white border rounded shadow-sm">
          <table class="table table-hover align-middle mb-0 small">
            <thead class="table-light">
              <tr><th>Protocolo / Ano</th><th>Projeto &amp; Área</th><th>Prioridade</th><th>Proponente / Unidade</th><th class="text-end">Valor Total</th><th class="text-center">Status</th><th class="text-end">Ações</th></tr>
            </thead>
            <tbody>
              <tr v-for="p in listaFiltrada" :key="p.id_fpp" class="cursor-pointer" @click="abrirDetalhe(p.id_fpp)">
                <td><div class="fw-bold font-monospace text-primary">{{ p.numero_protocolo }}</div><small class="text-muted">{{ p.ano }} • {{ utils.formatDate(p.data_submissao) }}</small></td>
                <td><div class="fw-bold text-dark">{{ p.titulo_projeto }}</div><span class="badge bg-light text-secondary border">{{ p.fundo_especifico }}</span></td>
                <td>
                  <span class="badge" :class="p.prioridade === 'Prioritário' ? 'bg-danger text-white' : 'bg-secondary bg-opacity-25 text-dark'">
                    {{ p.prioridade || 'Não Prioritário' }}
                  </span>
                </td>
                <td><div>{{ p.nome_proponente }}</div><small class="text-muted">{{ p.unidade_proponente || '-' }}</small></td>
                <td class="text-end fw-bold text-success">{{ utils.formatMoeda(p.valor_total_fpp) }}</td>
                <td class="text-center"><span class="badge" :class="p.status_iniciativa==='Aprovado'?'bg-success':(p.status_iniciativa==='Reprovado'?'bg-danger':'bg-warning text-dark')">{{ p.status_iniciativa }}</span></td>
                <td class="text-end" @click.stop>
                  <a v-if="p.link_pasta_drive" :href="p.link_pasta_drive" target="_blank" class="btn btn-sm btn-outline-secondary me-1" title="Pasta de Anexos no Drive"><i class="bi bi-folder2-open"></i></a>
                  <button class="btn btn-sm btn-outline-primary fw-bold" @click="abrirDetalhe(p.id_fpp)">Consultar / PDF</button>
                </td>
              </tr>
              <tr v-if="!listaFiltrada.length"><td colspan="7" class="text-center py-5 text-muted">Nenhuma proposta FPP encontrada.</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- 2. CONSULTA DETALHADA + ALTERAÇÃO DE PRIORIDADE PELO ADMIN -->
      <div v-if="modo === 'DETALHE' && detalhe">
        <div class="fpp-hero-dark mb-4 d-print-none">
          <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
            <div class="d-flex align-items-center gap-2 flex-wrap">
              <button class="btn btn-sm btn-outline-light me-2" @click="modo='LISTA'">← Voltar</button>
              <span class="badge bg-primary">{{ detalhe.fpp.fundo_especifico }}</span>
              
              <!-- Seletor dinâmico de prioridade para ADMIN -->
              <div v-if="user.perfil === 'ADMIN'" class="dropdown d-inline-block">
                <button class="badge dropdown-toggle border-0 py-2 px-3 fw-bold" :class="detalhe.fpp.prioridade === 'Prioritário' ? 'bg-danger text-white' : 'bg-secondary text-white'" data-bs-toggle="dropdown">
                  <i class="bi bi-flag-fill me-1"></i> {{ detalhe.fpp.prioridade || 'Não Prioritário' }}
                </button>
                <ul class="dropdown-menu shadow">
                  <li><a class="dropdown-item text-danger fw-bold" href="#" @click.prevent="mudarPrioridadeAdmin('Prioritário')"><i class="bi bi-exclamation-octagon-fill me-1"></i> Marcar como Prioritário</a></li>
                  <li><a class="dropdown-item text-secondary" href="#" @click.prevent="mudarPrioridadeAdmin('Não Prioritário')"><i class="bi bi-check-circle me-1"></i> Marcar como Não Prioritário</a></li>
                </ul>
              </div>
              <span v-else class="badge" :class="detalhe.fpp.prioridade === 'Prioritário' ? 'bg-danger text-white' : 'bg-secondary text-white'">
                {{ detalhe.fpp.prioridade || 'Não Prioritário' }}
              </span>

              <span class="badge bg-secondary font-monospace">{{ detalhe.fpp.numero_protocolo }}</span>
              <span class="badge" :class="detalhe.fpp.status_iniciativa==='Aprovado'?'bg-success':(detalhe.fpp.status_iniciativa==='Reprovado'?'bg-danger':'bg-warning text-dark')">{{ detalhe.fpp.status_iniciativa }}</span>
            </div>
            <small class="text-white-50">Ano {{ detalhe.fpp.ano }} • Enviada em {{ utils.formatDateTime(detalhe.fpp.data_submissao) }}</small>
          </div>
          <h3 class="fw-bold mb-1">{{ detalhe.fpp.titulo_projeto }}</h3>
          <div class="small text-white-50 mb-4">{{ detalhe.fpp.orgao_instituicao }} • {{ detalhe.fpp.nome_proponente }} ({{ detalhe.fpp.unidade_proponente || '-' }})</div>
          <div class="fpp-kpi-box mb-3">
            <div class="row g-3">
              <div class="col-md-4"><small class="text-white-50 d-block">INVESTIMENTO (4.4.90):</small><span class="fs-4 fw-bold text-info">{{ utils.formatMoeda(detalheTotais.inv) }}</span></div>
              <div class="col-md-4"><small class="text-white-50 d-block">CUSTEIO (3.3.90):</small><span class="fs-4 fw-bold text-warning">{{ utils.formatMoeda(detalheTotais.cust) }}</span></div>
              <div class="col-md-4"><small class="text-white-50 d-block">VALOR TOTAL FPP:</small><span class="fs-4 fw-bold text-success">{{ utils.formatMoeda(detalheTotais.total) }}</span></div>
            </div>
          </div>
          <div class="d-flex flex-wrap gap-2">
            <button class="btn btn-danger fw-bold" @click="baixarPdfFormatado('fpp-consulta-a4', gerarNomeArquivoPdf(detalhe.fpp.numero_protocolo, detalhe.fpp.titulo_projeto))">
              <i class="bi bi-file-earmark-pdf me-1"></i> Montar e Baixar PDF
            </button>
            <button class="btn btn-outline-light" onclick="window.print()"><i class="bi bi-printer me-1"></i> Imprimir</button>
            <a v-if="detalhe.fpp.link_pasta_drive" :href="detalhe.fpp.link_pasta_drive" target="_blank" class="btn btn-outline-light"><i class="bi bi-folder2-open me-1"></i> Pasta Drive</a>
            <button class="btn btn-outline-info" data-bs-toggle="modal" data-bs-target="#modalAnexoFppDetalhe"><i class="bi bi-paperclip me-1"></i> Anexos ({{ detalhe.anexos.length }})</button>
            <button v-if="user.perfil==='ADMIN'" class="btn btn-success fw-bold ms-auto" data-bs-toggle="modal" data-bs-target="#modalAvaliarFppAdmin">
              <i class="bi bi-check2-circle me-1"></i> Avaliar (Admin)
            </button>
          </div>
        </div>

        <div id="fpp-consulta-a4" class="card border-0 shadow-sm p-4 small">
          <div class="text-center border-bottom border-2 border-dark pb-2 mb-3">
            <div class="fw-bold fs-6">GOVERNO DO ESTADO DE SERGIPE • SECRETARIA DE ESTADO DA SEGURANÇA PÚBLICA</div>
            <div class="fw-bold text-primary">FORMULÁRIO DE PROPOSTA DE PROJETO (FPP) — PORTARIA SSP Nº 1998/2025</div>
            <div class="small mt-1"><strong>Protocolo:</strong> {{ detalhe.fpp.numero_protocolo }} | <strong>Prioridade:</strong> {{ detalhe.fpp.prioridade || 'Não Prioritário' }} | <strong>Eixo:</strong> {{ detalhe.fpp.fundo_especifico }}</div>
          </div>
          <table class="table table-sm table-bordered mb-3">
            <tbody>
              <tr><td colspan="2"><strong>Título do Projeto:</strong> {{ detalhe.fpp.titulo_projeto }}</td></tr>
              <tr><td colspan="2"><strong>Órgão / Instituição:</strong> {{ detalhe.fpp.orgao_instituicao }}</td></tr>
              <tr><td><strong>Responsável Técnico:</strong> {{ detalhe.fpp.nome_proponente }}</td><td><strong>Posto/Cargo:</strong> {{ detalhe.fpp.cargo_funcao || '-' }}</td></tr>
              <tr><td><strong>Lotação:</strong> {{ detalhe.fpp.unidade_proponente || '-' }}</td><td><strong>Contato:</strong> {{ detalhe.fpp.telefone_contato || '-' }} | {{ detalhe.fpp.email_contato || '-' }}</td></tr>
            </tbody>
          </table>
          <p><strong>I. OBJETIVO GERAL:</strong><br>{{ detalhe.fpp.objetivo_geral || '-' }}</p>
          <div><strong>II. OBJETIVOS ESPECÍFICOS:</strong>
            <ul v-if="detalhe.objetivos_especificos.length" class="mb-3"><li v-for="o in detalhe.objetivos_especificos" :key="o.id_fpp_objetivo">{{ o.ordem }}. {{ o.descricao_objetivo }}</li></ul>
            <p v-else>-</p>
          </div>
          <p style="white-space: pre-line;"><strong>III. JUSTIFICATIVA TÉCNICA:</strong><br>{{ detalhe.fpp.justificativa_tecnica || '-' }}</p>
          <p><strong>IV. PÚBLICO-ALVO:</strong><br><strong>Direto:</strong> {{ detalhe.fpp.publico_direto || '-' }}<br><strong>Indireto:</strong> {{ detalhe.fpp.publico_indireto || '-' }}</p>
          <p style="white-space: pre-line;"><strong>V. RESULTADOS ESPERADOS:</strong><br>{{ detalhe.fpp.resultados_esperados || '-' }}</p>
          <div><strong>VI. METAS E ENTREGAS:</strong>
            <table class="table table-sm table-bordered mt-1 mb-3" v-if="detalhe.metas_entregas.length">
              <thead class="table-light"><tr><th>Cód</th><th>Descrição</th><th>Indicador</th><th>Qtd</th></tr></thead>
              <tbody><tr v-for="m in detalhe.metas_entregas" :key="m.id_fpp_meta"><td>{{ m.codigo_meta }}</td><td>{{ m.descricao_meta }}</td><td>{{ m.indicador }}</td><td>{{ m.quantidade_prevista }} {{ m.unidade_medida }}</td></tr></tbody>
            </table>
            <p v-else>-</p>
          </div>
          <p style="white-space: pre-line;"><strong>VII. SUSTENTABILIDADE:</strong><br>{{ detalhe.fpp.sustentabilidade || '-' }}</p>
          <p style="white-space: pre-line;"><strong>VIII. MENSURAÇÃO:</strong><br>{{ detalhe.fpp.mensuracao || '-' }}</p>
          <div><strong>IX. PLANO DE LOCALIZAÇÃO:</strong>
            <table class="table table-sm table-bordered mt-1 mb-3" v-if="detalhe.locais.length">
              <thead class="table-light"><tr><th>Item / Material</th><th>Qtd</th><th>Endereço / Lotação</th></tr></thead>
              <tbody><tr v-for="l in detalhe.locais" :key="l.id_fpp_local"><td>{{ l.item_material }}</td><td>{{ l.quantidade }}</td><td>{{ l.endereco_local }}</td></tr></tbody>
            </table>
            <p v-else>-</p>
          </div>
          <strong>X. MATERIAIS, SERVIÇOS &amp; ORÇAMENTO:</strong>
          <table class="table table-sm table-bordered mt-1 mb-2">
            <thead class="table-light"><tr><th>Item</th><th>Especificação / Marca</th><th>Natureza</th><th>Qtd</th><th class="text-end">Unitário</th><th class="text-end">Total</th></tr></thead>
            <tbody>
              <tr v-for="it in detalhe.orcamento_itens" :key="it.id_fpp_item">
                <td>{{ it.descricao_item }}</td><td>{{ it.especificacao_sucinta || '-' }} {{ it.marca_referencia ? '('+it.marca_referencia+')' : '' }}</td>
                <td>{{ it.codigo_natureza }} ({{ it.categoria_item }})</td><td>{{ it.quantidade }}</td>
                <td class="text-end">{{ utils.formatMoeda(it.valor_unitario) }}</td><td class="text-end fw-bold">{{ utils.formatMoeda(it.valor_total_item) }}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr><td colspan="5" class="text-end fw-bold">Total Investimento (4.4.90):</td><td class="text-end fw-bold">{{ utils.formatMoeda(detalheTotais.inv) }}</td></tr>
              <tr><td colspan="5" class="text-end fw-bold">Total Custeio (3.3.90):</td><td class="text-end fw-bold">{{ utils.formatMoeda(detalheTotais.cust) }}</td></tr>
              <tr class="table-success fw-bold"><td colspan="5" class="text-end">VALOR TOTAL FPP:</td><td class="text-end">{{ utils.formatMoeda(detalheTotais.total) }}</td></tr>
            </tfoot>
          </table>
          <p v-if="detalhe.fpp.pesquisa_precos_obs"><strong>Pesquisa de Preços (Art. 5º):</strong> {{ detalhe.fpp.pesquisa_precos_obs }}</p>
          <p style="white-space: pre-line;"><strong>XI. ESTRATÉGIA DE IMPLEMENTAÇÃO:</strong><br>{{ detalhe.fpp.implementacao || '-' }}</p>
        </div>

        <div class="modal fade" id="modalAnexoFppDetalhe" tabindex="-1">
          <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
              <div class="modal-header"><h5 class="modal-title fw-bold">Anexos da Proposta</h5><button class="btn-close" data-bs-dismiss="modal"></button></div>
              <div class="modal-body">
                <input type="file" id="inputAnexoFppDetalhe" class="form-control mb-2" @change="tempAnexo.file = $event.target.files[0]">
                <input v-model="tempAnexo.desc" class="form-control" placeholder="Descrição do anexo">
              </div>
              <div class="modal-footer"><button class="btn btn-primary" @click="enviarAnexoDiretoFpp" :disabled="uploadingAnexo">Enviar</button></div>
            </div>
          </div>
        </div>

        <div class="modal fade" id="modalAvaliarFppAdmin" tabindex="-1">
          <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
              <div class="modal-header"><h5 class="modal-title fw-bold">Avaliar Proposta FPP</h5><button class="btn-close" data-bs-dismiss="modal"></button></div>
              <div class="modal-body">
                <div class="mb-3"><label class="small fw-bold">Decisão</label>
                  <select v-model="avalForm.status_novo" class="form-select"><option value="Aprovado">Aprovar</option><option value="Reprovado">Reprovar</option></select>
                </div>
                <div><label class="small fw-bold">Gerente Responsável</label>
                  <select v-model="avalForm.matricula_gerente" class="form-select"><option value="">-- Selecione --</option><option v-for="u in initialData.usuarios" :key="u.matricula" :value="u.matricula">{{ u.nome }}</option></select>
                </div>
              </div>
              <div class="modal-footer"><button class="btn btn-success fw-bold" @click="avaliarFppAdmin">Confirmar</button></div>
            </div>
          </div>
        </div>
      </div>

      <!-- 3. WIZARD -->
      <div v-if="modo === 'WIZARD'">
        <div v-if="resultadoEnvio" class="card shadow border-0 p-5 text-center mx-auto my-4" style="max-width: 650px;">
          <i class="bi bi-check-circle-fill text-success mb-3" style="font-size: 4rem;"></i>
          <h3 class="fw-bold text-success">Proposta Salva no Banco de Dados!</h3>
          <p class="mb-2">Protocolo Oficial: <strong class="bg-light px-2 py-1 border rounded font-monospace">{{ resultadoEnvio.protocolo }}</strong></p>
          <button class="btn btn-primary fw-bold mt-3" @click="modo='LISTA'; carregarLista()">Ir para Lista</button>
        </div>

        <div v-else>
          <div class="card border-0 shadow-sm mb-3 p-3" style="border-radius: 14px;">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <div class="d-flex align-items-center gap-3">
                <button class="btn btn-light border rounded-3" @click="reiniciarProposta"><i class="bi bi-arrow-counterclockwise"></i></button>
                <div class="lh-sm"><div class="fw-bold text-primary">Passo {{ step }} de 11</div><small class="text-muted">{{ passoAtualObj.nome }}</small></div>
              </div>
              <button class="btn btn-outline-danger rounded-3 fw-bold px-3" @click="abrirPreviewPdf"><i class="bi bi-file-earmark-pdf me-1"></i> PDF</button>
            </div>
            <div class="progress" style="height: 6px;"><div class="progress-bar bg-primary" :style="{ width: ((step / 11) * 100) + '%' }"></div></div>
          </div>

          <div class="card border-0 shadow-sm p-4 mb-3" style="border-radius: 14px;">
            <div v-if="step === 1">
              <h5 class="fw-bold mb-1">Passo 1: Área Temática &amp; Prioridade da Proposta</h5>
              <p class="small text-muted mb-4">Selecione o eixo estratégico e defina se a proposta é Prioritária ou Não Prioritária.</p>
              
              <div class="mb-4">
                <label class="small fw-bold text-uppercase text-secondary mb-2">Classificação de Prioridade:</label>
                <div class="d-flex gap-3">
                  <div class="form-check border p-3 rounded-3 flex-grow-1 cursor-pointer" :class="form.prioridade === 'Prioritário' ? 'border-danger bg-danger bg-opacity-10' : ''" @click="form.prioridade = 'Prioritário'">
                    <input class="form-check-input" type="radio" value="Prioritário" v-model="form.prioridade" id="radPrioritario">
                    <label class="form-check-label fw-bold text-danger cursor-pointer" for="radPrioritario">
                      <i class="bi bi-exclamation-octagon-fill me-1"></i> Prioritário
                    </label>
                  </div>
                  <div class="form-check border p-3 rounded-3 flex-grow-1 cursor-pointer" :class="form.prioridade === 'Não Prioritário' ? 'border-secondary bg-secondary bg-opacity-10' : ''" @click="form.prioridade = 'Não Prioritário'">
                    <input class="form-check-input" type="radio" value="Não Prioritário" v-model="form.prioridade" id="radNaoPrioritario">
                    <label class="form-check-label fw-bold text-secondary cursor-pointer" for="radNaoPrioritario">
                      <i class="bi bi-check-circle me-1"></i> Não Prioritário
                    </label>
                  </div>
                </div>
              </div>

              <div class="row g-3 mb-4">
                <div class="col-md-4" v-for="a in areasTematicas" :key="a.codigo">
                  <div class="p-3 h-100 fpp-card-area" :class="[a.classeCard, { selected: form.area_tematica === a.codigo }]" @click="selecionarArea(a.codigo)">
                    <div class="d-flex justify-content-between align-items-start mb-3">
                      <div class="fpp-icon-box" :class="a.corIconBg"><i class="bi" :class="a.icone"></i></div>
                      <span v-if="form.area_tematica === a.codigo" class="badge rounded-pill px-3 py-2" :class="a.corBadge">SELECIONADO</span>
                    </div>
                    <div class="fw-bold fs-5 text-dark">{{ a.codigo }}</div>
                    <div class="fw-bold small mb-2" :class="a.corTexto">{{ a.titulo }}</div>
                    <p class="small text-muted mb-0 lh-sm">{{ a.desc }}</p>
                  </div>
                </div>
              </div>
              <div class="border rounded-3 p-3 bg-light row g-3 align-items-end">
                <div class="col-md-3">
                  <label class="small fw-bold text-uppercase">ANO:</label>
                  <input v-model="form.ano" @change="atualizarPreviewProtocolo" type="number" class="form-control fw-bold">
                </div>
                <div class="col-md-9">
                  <div class="small fw-bold text-uppercase text-dark">PROTOCOLO PREVISTO:</div>
                  <input :value="form.numero_protocolo" class="form-control fw-bold text-secondary font-monospace mt-1 bg-secondary bg-opacity-10" disabled>
                </div>
              </div>
            </div>

            <div v-if="step === 2">
              <h5 class="fw-bold mb-1">Passo 2: Identificação &amp; Proponente</h5>
              <div class="mb-3">
                <div class="d-flex justify-content-between align-items-center mb-1"><label class="small fw-bold">TÍTULO:</label><button type="button" class="btn btn-ia-fpp" @click="sugerirComIA('titulo_projeto')"><i class="bi bi-stars"></i> IA</button></div>
                <input v-model="form.titulo_projeto" class="form-control">
              </div>
              <div class="row g-3">
                <div class="col-md-6"><label class="small fw-bold">Órgão:</label><input v-model="form.orgao_instituicao" class="form-control"></div>
                <div class="col-md-6"><label class="small fw-bold">Responsável:</label><input v-model="form.nome_proponente" class="form-control"></div>
              </div>
            </div>

            <div v-if="step === 3">
              <h5 class="fw-bold mb-1">Passo 3: Objetivos</h5>
              <div class="mb-3"><label class="small fw-bold">Geral:</label><textarea v-model="form.objetivo_geral" class="form-control" rows="3"></textarea></div>
              <div><label class="small fw-bold">E específicos:</label><textarea v-model="form.objetivos_especificos_txt" class="form-control" rows="3"></textarea></div>
            </div>

            <div v-if="step === 4">
              <h5 class="fw-bold mb-1">Passo 4: Justificativa Técnica</h5>
              <textarea v-model="form.justificativa_tecnica" class="form-control" rows="6"></textarea>
            </div>

            <div v-if="step === 5">
              <h5 class="fw-bold mb-1">Passo 5: Público-Alvo</h5>
              <div class="mb-3"><label class="small fw-bold">Direto:</label><input v-model="form.publico_direto" class="form-control"></div>
              <div><label class="small fw-bold">Indireto:</label><input v-model="form.publico_indireto" class="form-control"></div>
            </div>

            <div v-if="step === 6">
              <h5 class="fw-bold mb-1">Passo 6: Resultados &amp; Metas</h5>
              <div class="mb-3"><label class="small fw-bold">Resultados:</label><textarea v-model="form.resultados_esperados" class="form-control" rows="3"></textarea></div>
              <div><label class="small fw-bold">Metas:</label><textarea v-model="form.metas_txt" class="form-control" rows="3"></textarea></div>
            </div>

            <div v-if="step === 7">
              <h5 class="fw-bold mb-1">Passo 7: Sustentabilidade &amp; Mensuração</h5>
              <div class="mb-3"><label class="small fw-bold">Sustentabilidade:</label><textarea v-model="form.sustentabilidade" class="form-control" rows="3"></textarea></div>
              <div><label class="small fw-bold">Mensuração:</label><textarea v-model="form.mensuracao" class="form-control" rows="3"></textarea></div>
            </div>

            <div v-if="step === 8">
              <h5 class="fw-bold mb-1">Passo 8: Localização</h5>
              <div v-for="(l, idx) in form.locais" :key="idx" class="row g-2 mb-2">
                <div class="col-5"><input v-model="l.item" class="form-control form-control-sm" placeholder="Item"></div>
                <div class="col-3"><input v-model="l.quantidade" class="form-control form-control-sm" placeholder="Qtd"></div>
                <div class="col-4"><input v-model="l.endereco" class="form-control form-control-sm" placeholder="Endereço"></div>
              </div>
            </div>

            <div v-if="step === 9">
              <h5 class="fw-bold mb-1">Passo 9: Orçamento</h5>
              <div v-for="(it, idx) in form.orcamento" :key="idx" class="row g-2 mb-2 border-bottom pb-2">
                <div class="col-4"><input v-model="it.nome" class="form-control form-control-sm" placeholder="Item"></div>
                <div class="col-3"><select v-model="it.natureza" class="form-select form-select-sm"><option>4.4.90 (Investimento)</option><option>3.3.90 (Custeio)</option></select></div>
                <div class="col-2"><input v-model="it.quantidade" type="number" class="form-control form-control-sm"></div>
                <div class="col-3"><input v-model="it.unitario" type="number" step="0.01" class="form-control form-control-sm" placeholder="Unitário R$"></div>
              </div>
              <button class="btn btn-sm btn-outline-secondary" @click="addItemOrc">+ Item</button>
            </div>

            <div v-if="step === 10">
              <h5 class="fw-bold mb-1">Passo 10: Implementação</h5>
              <textarea v-model="form.implementacao" class="form-control" rows="5"></textarea>
            </div>

            <div v-if="step === 11">
              <h5 class="fw-bold mb-1">Passo 11: Resumo &amp; Envio</h5>
              <div class="alert alert-info">
                <strong>Prioridade:</strong> {{ form.prioridade }} | <strong>Área:</strong> {{ form.area_tematica }} | <strong>Total:</strong> {{ utils.formatMoeda(totalGeral) }}
              </div>
              <button class="btn btn-success fw-bold w-100 py-2" @click="enviarPropostaAeplan">Enviar Proposta FPP</button>
            </div>
          </div>

          <div class="fpp-bottom-bar mb-4">
            <button class="btn btn-outline-light btn-sm px-3" @click="irParaPasso(step - 1)" :disabled="step === 1">← Voltar</button>
            <button class="btn btn-primary fw-bold px-4" @click="irParaPasso(step + 1)" v-if="step < 11">Avançar →</button>
          </div>
        </div>
      </div>
    </div>
  `
};
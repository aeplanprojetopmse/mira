window.MiraViews = window.MiraViews || {};

window.MiraViews.ExecucaoFppView = {
  setup() {
    const utils = window.MiraUtils;

    const loading = Vue.ref(false);
    const rawData = Vue.ref([]);
    const currentView = Vue.ref('cards'); // 'cards' | 'table'

    const statusOptions = Vue.ref([]);
    const areaOptions = Vue.ref([]);
    const localOptions = Vue.ref([]);
    const anoOptions = Vue.ref([]);
    const prioridadeOptions = Vue.ref([]);

    const filtros = Vue.reactive({
      busca: '',
      ano: '',
      status: '',
      area: '',
      local: '',
      prioridade: ''
    });

    const itemSelecionado = Vue.ref(null);

    let chartAreaInstance = null;
    let chartStatusInstance = null;

    const API_URL = window.MIRA_CONFIG?.FAF_SSP_API_URL || 'https://script.google.com/macros/s/AKfycbyUhFbQqbRYh5f96oXXmWZZuFwvnioB5_SYzSOLUVbwNiZQG1s-upgElMO4zSw_piIl/exec';

    const carregarDados = async () => {
      loading.value = true;
      try {
        const response = await fetch(API_URL);
        const res = await response.json();

        if (res.success || Array.isArray(res.data)) {
          rawData.value = res.data || [];
          statusOptions.value = res.statusOptions || [];
          areaOptions.value = res.areaOptions || [];
          localOptions.value = res.localOptions || [];
          anoOptions.value = res.anoOptions || [];
          prioridadeOptions.value = res.prioridadeOptions || [];
          Vue.nextTick(renderizarGraficos);
        } else {
          alert(res.message || 'Erro ao carregar dados da Execução FPP.');
        }
      } catch (e) {
        alert('Falha na conexão com o Dashboard FPP: ' + e.message);
      } finally {
        loading.value = false;
      }
    };

    const dadosFiltrados = Vue.computed(() => {
      const search = filtros.busca.trim().toLowerCase();
      const ano = filtros.ano;
      const status = filtros.status;
      const area = filtros.area;
      const local = filtros.local;
      const prioridade = filtros.prioridade;

      return rawData.value.filter(item => {
        const matchesSearch = !search ||
          String(item.nome || '').toLowerCase().includes(search) ||
          String(item.descricao || '').toLowerCase().includes(search) ||
          String(item.convenio || '').toLowerCase().includes(search) ||
          String(item.termo || '').toLowerCase().includes(search) ||
          String(item.ano || '').toLowerCase().includes(search);

        const matchesAno = !ano || item.ano === ano;
        const matchesStatus = !status || item.status === status;
        const matchesArea = !area || item.area === area;
        const matchesLocal = !local || item.local === local;
        const matchesPrioridade = !prioridade || item.prioridade === prioridade;

        return matchesSearch && matchesAno && matchesStatus && matchesArea && matchesLocal && matchesPrioridade;
      });
    });

    const kpis = Vue.computed(() => {
      const data = dadosFiltrados.value;
      const totalValor = data.reduce((acc, item) => acc + Number(item.valor || 0), 0);
      const totalQtd = data.reduce((acc, item) => acc + Number(item.qtd || 0), 0);
      const locaisUnicos = new Set(data.map(item => item.local)).size;

      return {
        totalValor,
        totalQtd,
        totalRegistros: data.length,
        locaisUnicos
      };
    });

    const getStatusBadgeClass = (status) => {
      const s = String(status || '').toLowerCase();
      if (s.includes('aprovado')) return 'bg-success text-white';
      if (s.includes('empenhado')) return 'bg-info text-white';
      if (s.includes('execução') || s.includes('execucao')) return 'bg-warning text-dark';
      return 'bg-secondary text-white';
    };

    const getPrioridadeBadgeClass = (prioridade) => {
      const p = String(prioridade || '').toLowerCase();
      if (p.includes('alta') || p.includes('1') || p.includes('urgente')) return 'bg-danger text-white';
      if (p.includes('média') || p.includes('media') || p.includes('2')) return 'bg-warning text-dark';
      if (p.includes('baixa') || p.includes('3')) return 'bg-info text-dark';
      return 'bg-light text-secondary border';
    };

    const abrirModalDetalhe = (item) => {
      itemSelecionado.value = item;
      bootstrap.Modal.getOrCreateInstance(document.getElementById('modalItemFafDetail')).show();
    };

    const renderizarGraficos = () => {
      if (typeof Chart === 'undefined') return;

      const data = dadosFiltrados.value;

      // 1. Agrupamento por Área
      const areaMap = {};
      data.forEach(item => {
        areaMap[item.area] = (areaMap[item.area] || 0) + Number(item.valor || 0);
      });

      // 2. Agrupamento por Status
      const statusMap = {};
      data.forEach(item => {
        statusMap[item.status] = (statusMap[item.status] || 0) + 1;
      });

      const canvasArea = document.getElementById('chartFafArea');
      if (canvasArea) {
        if (chartAreaInstance) chartAreaInstance.destroy();
        const ctxArea = canvasArea.getContext('2d');
        chartAreaInstance = new Chart(ctxArea, {
          type: 'doughnut',
          data: {
            labels: Object.keys(areaMap),
            datasets: [{
              data: Object.values(areaMap),
              backgroundColor: ['#0d6efd', '#198754', '#ffc107', '#0dcaf0', '#6c757d', '#d63384', '#6610f2']
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } }
            }
          }
        });
      }

      const canvasStatus = document.getElementById('chartFafStatus');
      if (canvasStatus) {
        if (chartStatusInstance) chartStatusInstance.destroy();
        const ctxStatus = canvasStatus.getContext('2d');
        chartStatusInstance = new Chart(ctxStatus, {
          type: 'bar',
          data: {
            labels: Object.keys(statusMap),
            datasets: [{
              label: 'Qtd de Registros',
              data: Object.values(statusMap),
              backgroundColor: '#0d6efd',
              borderRadius: 4
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
          }
        });
      }
    };

    Vue.watch(dadosFiltrados, () => {
      Vue.nextTick(renderizarGraficos);
    });

    Vue.onMounted(carregarDados);

    return {
      loading, rawData, currentView, filtros, kpis, dadosFiltrados,
      statusOptions, areaOptions, localOptions, anoOptions, prioridadeOptions,
      itemSelecionado, utils,
      carregarDados, getStatusBadgeClass, getPrioridadeBadgeClass, abrirModalDetalhe
    };
  },
  template: `
    <div>
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h4 class="text-primary fw-bold m-0">
            <i class="bi bi-graph-up-arrow me-2"></i>Execução FPP (Fundo a Fundo SSP)
          </h4>
          <small class="text-muted">Acompanhamento dos itens, convênios, prioridades e execução orçamentária</small>
        </div>
        <button class="btn btn-outline-primary btn-sm fw-bold" @click="carregarDados" :disabled="loading">
          <i class="bi bi-arrow-clockwise me-1" :class="{ 'spin': loading }"></i> Atualizar Dados
        </button>
      </div>

      <div class="row g-3 mb-4">
        <div class="col-6 col-md-3">
          <div class="card border-0 shadow-sm p-3 border-start border-4 border-primary bg-white h-100">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <small class="text-muted text-uppercase fw-bold">VALOR TOTAL</small>
                <div class="fs-4 fw-bold text-primary mt-1">{{ utils.formatMoeda(kpis.totalValor) }}</div>
              </div>
              <i class="bi bi-cash-stack fs-1 text-primary opacity-25"></i>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="card border-0 shadow-sm p-3 border-start border-4 border-success bg-white h-100">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <small class="text-muted text-uppercase fw-bold">TOTAL ITENS / QTD</small>
                <div class="fs-4 fw-bold text-success mt-1">{{ kpis.totalQtd.toLocaleString('pt-BR') }}</div>
              </div>
              <i class="bi bi-boxes fs-1 text-success opacity-25"></i>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="card border-0 shadow-sm p-3 border-start border-4 border-warning bg-white h-100">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <small class="text-muted text-uppercase fw-bold">REGISTROS</small>
                <div class="fs-4 fw-bold text-dark mt-1">{{ kpis.totalRegistros }}</div>
              </div>
              <i class="bi bi-list-check fs-1 text-warning opacity-25"></i>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="card border-0 shadow-sm p-3 border-start border-4 border-info bg-white h-100">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <small class="text-muted text-uppercase fw-bold">LOCAIS ATENDIDOS</small>
                <div class="fs-4 fw-bold text-info mt-1">{{ kpis.locaisUnicos }}</div>
              </div>
              <i class="bi bi-geo-alt fs-1 text-info opacity-25"></i>
            </div>
          </div>
        </div>
      </div>

      <div class="card border-0 shadow-sm p-3 mb-4 bg-white">
        <div class="row g-2 align-items-center">
          <div class="col-md-3">
            <label class="form-label fw-bold text-secondary small m-0">BUSCA GERAL</label>
            <div class="input-group input-group-sm">
              <span class="input-group-text bg-light"><i class="bi bi-search"></i></span>
              <input v-model="filtros.busca" class="form-control" placeholder="Nome, termo, convênio...">
            </div>
          </div>
          <div class="col-6 col-md-2">
            <label class="form-label fw-bold text-secondary small m-0">ANO EXECUÇÃO</label>
            <select v-model="filtros.ano" class="form-select form-select-sm">
              <option value="">Todos os Anos</option>
              <option v-for="a in anoOptions" :key="a" :value="a">{{ a }}</option>
            </select>
          </div>
          <div class="col-6 col-md-2">
            <label class="form-label fw-bold text-secondary small m-0">STATUS</label>
            <select v-model="filtros.status" class="form-select form-select-sm">
              <option value="">Todos os Status</option>
              <option v-for="s in statusOptions" :key="s" :value="s">{{ s }}</option>
            </select>
          </div>
          <div class="col-6 col-md-2">
            <label class="form-label fw-bold text-secondary small m-0">PRIORIDADE (COL M)</label>
            <select v-model="filtros.prioridade" class="form-select form-select-sm">
              <option value="">Todas</option>
              <option v-for="p in prioridadeOptions" :key="p" :value="p">{{ p }}</option>
            </select>
          </div>
          <div class="col-6 col-md-3">
            <label class="form-label fw-bold text-secondary small m-0">ÁREA TEMÁTICA</label>
            <select v-model="filtros.area" class="form-select form-select-sm">
              <option value="">Todas as Áreas</option>
              <option v-for="ar in areaOptions" :key="ar" :value="ar">{{ ar }}</option>
            </select>
          </div>
        </div>
      </div>

      <div class="row g-4 mb-4">
        <div class="col-md-6">
          <div class="card border-0 shadow-sm p-3 bg-white h-100">
            <h6 class="fw-bold text-secondary mb-3">
              <i class="bi bi-pie-chart-fill me-2 text-primary"></i>Valor Investido por Área Temática
            </h6>
            <div style="position: relative; height: 260px;">
              <canvas id="chartFafArea"></canvas>
            </div>
          </div>
        </div>
        <div class="col-md-6">
          <div class="card border-0 shadow-sm p-3 bg-white h-100">
            <h6 class="fw-bold text-secondary mb-3">
              <i class="bi bi-bar-chart-fill me-2 text-primary"></i>Distribuição por Status do Item
            </h6>
            <div style="position: relative; height: 260px;">
              <canvas id="chartFafStatus"></canvas>
            </div>
          </div>
        </div>
      </div>

      <div class="d-flex justify-content-between align-items-center mb-3">
        <h5 class="fw-bold text-secondary m-0">
          <i class="bi bi-boxes me-2"></i>Itens Cadastrados ({{ dadosFiltrados.length }})
        </h5>
        <div class="btn-group btn-group-sm" role="group">
          <button type="button" class="btn" :class="currentView === 'cards' ? 'btn-primary active' : 'btn-outline-primary'" @click="currentView = 'cards'">
            <i class="bi bi-grid-fill me-1"></i> Cards
          </button>
          <button type="button" class="btn" :class="currentView === 'table' ? 'btn-primary active' : 'btn-outline-primary'" @click="currentView = 'table'">
            <i class="bi bi-table me-1"></i> Tabela
          </button>
        </div>
      </div>

      <div v-if="loading" class="text-center py-5">
        <div class="spinner-border text-primary"></div>
        <div class="text-muted small mt-2">Carregando dados da execução FPP...</div>
      </div>

      <div v-else-if="!dadosFiltrados.length" class="text-center py-5 text-muted bg-white border rounded shadow-sm">
        <i class="bi bi-inbox fs-1 d-block mb-2 opacity-50"></i>
        Nenhum registro encontrado com os filtros selecionados.
      </div>

      <div v-else-if="currentView === 'cards'" class="row g-3 mb-4">
        <div v-for="item in dadosFiltrados" :key="item.id" class="col-md-6 col-lg-4">
          <div class="card border-0 shadow-sm p-3 h-100 cursor-pointer bg-white" @click="abrirModalDetalhe(item)">
            <div class="d-flex justify-content-between align-items-start mb-2 gap-1 flex-wrap">
              <div class="d-flex gap-1">
                <span class="badge" :class="getStatusBadgeClass(item.status)">{{ item.status }}</span>
                <span v-if="item.prioridade && item.prioridade !== 'Não Informada'" class="badge" :class="getPrioridadeBadgeClass(item.prioridade)">
                  {{ item.prioridade }}
                </span>
              </div>
              <span class="badge bg-light text-dark border small">
                <i class="bi bi-calendar3 me-1"></i>{{ item.ano }}
              </span>
            </div>
            <h6 class="fw-bold text-dark mb-1 text-truncate" :title="item.nome">{{ item.nome }}</h6>
            <p class="text-muted small mb-2 text-truncate" :title="item.descricao">{{ item.descricao || 'Sem descrição' }}</p>
            <div class="mt-auto pt-2 border-top d-flex justify-content-between align-items-center">
              <div>
                <small class="text-muted d-block">Qtd: <strong>{{ item.qtd }}</strong></small>
                <small class="text-primary fw-semibold">{{ item.area }}</small>
              </div>
              <div class="text-end">
                <span class="fw-bold text-success d-block">{{ utils.formatMoeda(item.valor) }}</span>
                <small class="text-muted"><i class="bi bi-eye me-1"></i>Ver detalhes</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="table-responsive bg-white border rounded shadow-sm mb-4" style="max-height: 500px;">
        <table class="table table-hover align-middle mb-0 small">
          <thead class="table-light sticky-top">
            <tr>
              <th>Nome</th>
              <th>Ano</th>
              <th class="text-center">Prioridade</th>
              <th class="text-center">Qtd</th>
              <th>Local de Destino</th>
              <th>Área Temática</th>
              <th class="text-center">Status</th>
              <th class="text-end">Valor Total</th>
              <th class="text-center">Ação</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in dadosFiltrados" :key="item.id">
              <td class="fw-semibold text-dark">{{ item.nome }}</td>
              <td><span class="badge bg-light text-dark border">{{ item.ano }}</span></td>
              <td class="text-center">
                <span class="badge" :class="getPrioridadeBadgeClass(item.prioridade)">{{ item.prioridade }}</span>
              </td>
              <td class="text-center fw-bold">{{ item.qtd }}</td>
              <td class="small">{{ item.local }}</td>
              <td><span class="badge bg-primary bg-opacity-10 text-primary">{{ item.area }}</span></td>
              <td class="text-center"><span class="badge" :class="getStatusBadgeClass(item.status)">{{ item.status }}</span></td>
              <td class="text-end fw-bold text-success">{{ utils.formatMoeda(item.valor) }}</td>
              <td class="text-center">
                <button class="btn btn-sm btn-outline-primary py-0 px-2" @click="abrirModalDetalhe(item)" title="Ver Detalhes">
                  <i class="bi bi-eye"></i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="modal fade" id="modalItemFafDetail" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
          <div class="modal-content border-0 shadow" v-if="itemSelecionado">
            <div class="modal-header bg-primary text-white">
              <h5 class="modal-title fw-bold">
                <i class="bi bi-info-circle me-2"></i>Detalhes do Item da Execução FPP
              </h5>
              <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body p-4">
              <div class="row g-3">
                <div class="col-md-7">
                  <label class="text-muted small text-uppercase fw-semibold">Nome do Item</label>
                  <h5 class="fw-bold text-dark m-0">{{ itemSelecionado.nome }}</h5>
                </div>
                <div class="col-md-5 text-md-end">
                  <label class="text-muted small text-uppercase fw-semibold d-block">Status / Prioridade</label>
                  <span class="badge fs-6 me-1" :class="getStatusBadgeClass(itemSelecionado.status)">{{ itemSelecionado.status }}</span>
                  <span class="badge fs-6" :class="getPrioridadeBadgeClass(itemSelecionado.prioridade)">{{ itemSelecionado.prioridade }}</span>
                </div>
                <div class="col-12"><hr class="my-1"></div>
                <div class="col-12">
                  <label class="text-muted small text-uppercase fw-semibold">Descrição</label>
                  <p class="text-dark bg-light p-2 rounded border small mb-0">{{ itemSelecionado.descricao || 'Nenhuma descrição detalhada informada.' }}</p>
                </div>
                <div class="col-md-4">
                  <label class="text-muted small text-uppercase fw-semibold">Ano de Execução</label>
                  <p class="fw-bold text-dark mb-0">{{ itemSelecionado.ano }}</p>
                </div>
                <div class="col-md-4">
                  <label class="text-muted small text-uppercase fw-semibold">Mês de Execução</label>
                  <p class="fw-bold text-dark mb-0">{{ itemSelecionado.mes }}</p>
                </div>
                <div class="col-md-4">
                  <label class="text-muted small text-uppercase fw-semibold">Quantidade</label>
                  <p class="fw-bold text-dark mb-0">{{ itemSelecionado.qtd }}</p>
                </div>
                <div class="col-md-6">
                  <label class="text-muted small text-uppercase fw-semibold">Valor Total</label>
                  <h5 class="fw-bold text-success mb-0">{{ utils.formatMoeda(itemSelecionado.valor) }}</h5>
                </div>
                <div class="col-md-6">
                  <label class="text-muted small text-uppercase fw-semibold">Área Temática</label>
                  <p class="fw-bold text-dark mb-0">{{ itemSelecionado.area }}</p>
                </div>
                <div class="col-md-6">
                  <label class="text-muted small text-uppercase fw-semibold">Local de Destino</label>
                  <p class="fw-bold text-dark mb-0">{{ itemSelecionado.local }}</p>
                </div>
                <div class="col-md-6">
                  <label class="text-muted small text-uppercase fw-semibold">Termo FAF / Convênio</label>
                  <p class="fw-bold text-dark mb-0">Termo: {{ itemSelecionado.termo }} | Convênio: {{ itemSelecionado.convenio }}</p>
                </div>
              </div>
            </div>
            <div class="modal-footer bg-light">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Fechar</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
};
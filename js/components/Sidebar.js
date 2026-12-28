window.MiraComponents = window.MiraComponents || {};

window.MiraComponents.Sidebar = {
  props: {
    currentView: { type: String, default: 'view-home' },
    userPerfil: { type: String, default: '' }
  },
  emits: ['navigate'],
  setup(props, { emit }) {
    const mobileMenu = Vue.inject('mobileMenu', { isOpen: false, close: () => {} });

    const isAdmin = Vue.computed(() =>
      String(props.userPerfil || '').trim().toUpperCase() === 'ADMIN'
    );

    const gruposAbertos = Vue.reactive({
      iniciativas: true,
      fpp: true,
      gestao: true,
      admin: true
    });

    const toggleGrupo = (chave) => {
      gruposAbertos[chave] = !gruposAbertos[chave];
    };

    const irPara = (view) => {
      emit('navigate', view);
      if (mobileMenu && typeof mobileMenu.close === 'function') {
        mobileMenu.close();
      }
    };

    return {
      isAdmin,
      gruposAbertos,
      toggleGrupo,
      irPara,
      mobileMenu
    };
  },
  template: `
    <aside class="mira-sidebar d-flex flex-column h-100 bg-dark text-white">
      <!-- LOGO / HEADER -->
      <div class="sidebar-header d-flex align-items-center justify-content-between p-3 border-bottom border-secondary border-opacity-25">
        <div class="d-flex align-items-center gap-2 cursor-pointer" @click="irPara('view-home')">
          <div class="bg-primary text-white rounded-3 d-flex align-items-center justify-content-center" style="width: 36px; height: 36px;">
            <i class="bi bi-layers-half fs-5"></i>
          </div>
          <div class="lh-1">
            <div class="fw-bold tracking-wide text-white">MIRA 2.0</div>
            <small class="text-white-50" style="font-size: 0.7rem;">AEPLAN / PMSE</small>
          </div>
        </div>
        <button class="btn btn-sm btn-outline-light d-md-none border-0" @click="mobileMenu.close && mobileMenu.close()" title="Fechar menu">
          <i class="bi bi-x-lg"></i>
        </button>
      </div>

      <!-- NAVEGAÇÃO -->
      <nav class="sidebar-nav flex-grow-1 overflow-auto p-2">
        <!-- PRINCIPAL -->
        <ul class="nav flex-column gap-1 mb-2">
          <li class="nav-item">
            <a href="#" class="nav-link sidebar-link d-flex align-items-center gap-2 rounded px-3 py-2"
               :class="currentView === 'view-home' ? 'active bg-primary text-white fw-semibold' : 'text-white-50'"
               @click.prevent="irPara('view-home')">
              <i class="bi bi-house-door"></i>
              <span>Dashboard Inicial</span>
            </a>
          </li>
          <li class="nav-item">
            <a href="#" class="nav-link sidebar-link d-flex align-items-center gap-2 rounded px-3 py-2"
               :class="currentView === 'view-resumo' ? 'active bg-primary text-white fw-semibold' : 'text-white-50'"
               @click.prevent="irPara('view-resumo')">
              <i class="bi bi-bar-chart-line"></i>
              <span>DashResumo</span>
            </a>
          </li>
        </ul>

        <!-- GRUPO: INICIATIVAS -->
        <div class="sidebar-group mb-2">
          <button type="button"
                  class="btn w-100 d-flex align-items-center justify-content-between text-uppercase text-white-50 fw-bold px-3 py-2 border-0 bg-transparent"
                  style="font-size: 0.72rem; letter-spacing: 0.05em;"
                  @click="toggleGrupo('iniciativas')">
            <span>Iniciativas</span>
            <i class="bi" :class="gruposAbertos.iniciativas ? 'bi-chevron-down' : 'bi-chevron-right'"></i>
          </button>
          <ul v-show="gruposAbertos.iniciativas" class="nav flex-column gap-1 ps-1">
            <li class="nav-item">
              <a href="#" class="nav-link sidebar-link d-flex align-items-center gap-2 rounded px-3 py-2"
                 :class="currentView === 'view-proposta' ? 'active bg-primary text-white fw-semibold' : 'text-white-50'"
                 @click.prevent="irPara('view-proposta')">
                <i class="bi bi-plus-circle"></i>
                <span>Nova Proposta</span>
              </a>
            </li>
            <li class="nav-item" v-if="isAdmin">
              <a href="#" class="nav-link sidebar-link d-flex align-items-center gap-2 rounded px-3 py-2"
                 :class="currentView === 'view-avaliacao' ? 'active bg-primary text-white fw-semibold' : 'text-white-50'"
                 @click.prevent="irPara('view-avaliacao')">
                <i class="bi bi-check2-square"></i>
                <span>Avaliação de Iniciativas</span>
              </a>
            </li>
            <li class="nav-item">
              <a href="#" class="nav-link sidebar-link d-flex align-items-center gap-2 rounded px-3 py-2"
                 :class="currentView === 'view-gerencia' ? 'active bg-primary text-white fw-semibold' : 'text-white-50'"
                 @click.prevent="irPara('view-gerencia')">
                <i class="bi bi-kanban"></i>
                <span>Gerenciamento</span>
              </a>
            </li>
            <li class="nav-item" v-if="isAdmin">
              <a href="#" class="nav-link sidebar-link d-flex align-items-center gap-2 rounded px-3 py-2"
                 :class="currentView === 'view-monitor' ? 'active bg-primary text-white fw-semibold' : 'text-white-50'"
                 @click.prevent="irPara('view-monitor')">
                <i class="bi bi-speedometer2"></i>
                <span>Monitoramento</span>
              </a>
            </li>
          </ul>
        </div>

        <!-- GRUPO: FUNDO A FUNDO (FPP / SSP) -->
        <div class="sidebar-group mb-2">
          <button type="button"
                  class="btn w-100 d-flex align-items-center justify-content-between text-uppercase text-white-50 fw-bold px-3 py-2 border-0 bg-transparent"
                  style="font-size: 0.72rem; letter-spacing: 0.05em;"
                  @click="toggleGrupo('fpp')">
            <span>Fundo a Fundo SSP</span>
            <i class="bi" :class="gruposAbertos.fpp ? 'bi-chevron-down' : 'bi-chevron-right'"></i>
          </button>
          <ul v-show="gruposAbertos.fpp" class="nav flex-column gap-1 ps-1">
            <li class="nav-item">
              <a href="#" class="nav-link sidebar-link d-flex align-items-center gap-2 rounded px-3 py-2"
                 :class="currentView === 'view-fpp' ? 'active bg-primary text-white fw-semibold' : 'text-white-50'"
                 @click.prevent="irPara('view-fpp')">
                <i class="bi bi-file-earmark-ruled"></i>
                <span>Formulário FPP</span>
              </a>
            </li>
            <li class="nav-item">
              <a href="#" class="nav-link sidebar-link d-flex align-items-center gap-2 rounded px-3 py-2"
                 :class="currentView === 'view-execucao-faf' ? 'active bg-primary text-white fw-semibold' : 'text-white-50'"
                 @click.prevent="irPara('view-execucao-faf')">
                <i class="bi bi-graph-up-arrow"></i>
                <span>Execução FPP</span>
              </a>
            </li>
          </ul>
        </div>

        <!-- GRUPO: PORTFÓLIO & PROGRAMAS -->
        <div class="sidebar-group mb-2">
          <button type="button"
                  class="btn w-100 d-flex align-items-center justify-content-between text-uppercase text-white-50 fw-bold px-3 py-2 border-0 bg-transparent"
                  style="font-size: 0.72rem; letter-spacing: 0.05em;"
                  @click="toggleGrupo('gestao')">
            <span>Planejamento</span>
            <i class="bi" :class="gruposAbertos.gestao ? 'bi-chevron-down' : 'bi-chevron-right'"></i>
          </button>
          <ul v-show="gruposAbertos.gestao" class="nav flex-column gap-1 ps-1">
            <li class="nav-item">
              <a href="#" class="nav-link sidebar-link d-flex align-items-center gap-2 rounded px-3 py-2"
                 :class="currentView === 'view-portfolio' ? 'active bg-primary text-white fw-semibold' : 'text-white-50'"
                 @click.prevent="irPara('view-portfolio')">
                <i class="bi bi-briefcase"></i>
                <span>Portfólio de Compras</span>
              </a>
            </li>
            <li class="nav-item">
              <a href="#" class="nav-link sidebar-link d-flex align-items-center gap-2 rounded px-3 py-2"
                 :class="currentView === 'view-programas' ? 'active bg-primary text-white fw-semibold' : 'text-white-50'"
                 @click.prevent="irPara('view-programas')">
                <i class="bi bi-diagram-3"></i>
                <span>Programas Continuados</span>
              </a>
            </li>
          </ul>
        </div>

        <!-- GRUPO: ADMINISTRAÇÃO -->
        <div class="sidebar-group mb-2" v-if="isAdmin">
          <button type="button"
                  class="btn w-100 d-flex align-items-center justify-content-between text-uppercase text-white-50 fw-bold px-3 py-2 border-0 bg-transparent"
                  style="font-size: 0.72rem; letter-spacing: 0.05em;"
                  @click="toggleGrupo('admin')">
            <span>Sistema</span>
            <i class="bi" :class="gruposAbertos.admin ? 'bi-chevron-down' : 'bi-chevron-right'"></i>
          </button>
          <ul v-show="gruposAbertos.admin" class="nav flex-column gap-1 ps-1">
            <li class="nav-item">
              <a href="#" class="nav-link sidebar-link d-flex align-items-center gap-2 rounded px-3 py-2"
                 :class="currentView === 'view-admin' ? 'active bg-primary text-white fw-semibold' : 'text-white-50'"
                 @click.prevent="irPara('view-admin')">
                <i class="bi bi-shield-lock"></i>
                <span>Administração</span>
              </a>
            </li>
          </ul>
        </div>
      </nav>

      <!-- FOOTER -->
      <div class="sidebar-footer p-3 border-top border-secondary border-opacity-25 text-center">
        <small class="text-white-50 d-block" style="font-size: 0.7rem;">Polícia Militar de Sergipe</small>
        <small class="text-white-50 opacity-75" style="font-size: 0.65rem;">Assessoria de Planejamento</small>
      </div>
    </aside>
  `
};
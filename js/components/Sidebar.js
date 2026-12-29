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
      fpp: false,
      gestao: false,
      admin: false
    });

    // Mapa para garantir que o grupo da rota ativa fique aberto
    const viewParaGrupo = {
      'view-proposta': 'iniciativas',
      'view-avaliacao': 'iniciativas',
      'view-gerencia': 'iniciativas',
      'view-monitor': 'iniciativas',
      'view-fpp': 'fpp',
      'view-execucao-faf': 'fpp',
      'view-portfolio': 'gestao',
      'view-programas': 'gestao',
      'view-admin': 'admin'
    };

    Vue.watch(
      () => props.currentView,
      (novaView) => {
        const grupo = viewParaGrupo[novaView];
        if (grupo && !gruposAbertos[grupo]) {
          gruposAbertos[grupo] = true;
        }
      },
      { immediate: true }
    );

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
    <aside class="mira-sidebar d-flex flex-column h-100 text-white">
      <!-- LOGO / HEADER -->
      <div class="sidebar-header d-flex align-items-center justify-content-between px-3 py-3">
        <div class="d-flex align-items-center gap-2 cursor-pointer" @click="irPara('view-home')">
          <div class="mira-logo-badge d-flex align-items-center justify-content-center rounded-3">
            <i class="bi bi-layers-half fs-5"></i>
          </div>
          <div class="lh-1">
            <div class="fw-bold tracking-wide text-white" style="font-size: 1rem;">MIRA 2.0</div>
            <small class="mira-subtitle">AEPLAN / PMSE</small>
          </div>
        </div>
        <button
          class="btn btn-sm btn-outline-light d-md-none border-0 opacity-75"
          @click="mobileMenu.close && mobileMenu.close()"
          title="Fechar menu"
        >
          <i class="bi bi-x-lg"></i>
        </button>
      </div>

      <!-- NAVEGAÇÃO -->
      <nav class="sidebar-nav flex-grow-1 overflow-auto px-2 py-2">
        <!-- PRINCIPAL -->
        <ul class="nav flex-column gap-1 mb-3">
          <li class="nav-item">
            <a href="#" class="nav-link sidebar-link theme-blue"
               :class="{ active: currentView === 'view-home' }"
               @click.prevent="irPara('view-home')">
              <i class="bi bi-house-door"></i>
              <span>Dashboard Inicial</span>
            </a>
          </li>
          <li class="nav-item">
            <a href="#" class="nav-link sidebar-link theme-blue"
               :class="{ active: currentView === 'view-resumo' }"
               @click.prevent="irPara('view-resumo')">
              <i class="bi bi-bar-chart-line"></i>
              <span>DashResumo</span>
            </a>
          </li>
        </ul>

        <!-- GRUPO: INICIATIVAS (EMERALD) -->
        <div class="sidebar-group theme-emerald mb-2" :class="{ open: gruposAbertos.iniciativas }">
          <button type="button" class="sidebar-group-btn" @click="toggleGrupo('iniciativas')">
            <span class="d-flex align-items-center gap-2">
              <span class="group-dot"></span>
              <span>Iniciativas</span>
            </span>
            <i class="bi bi-chevron-right group-chevron"></i>
          </button>
          <div class="sidebar-collapse">
            <div class="sidebar-collapse-inner">
              <ul class="nav flex-column gap-1 sidebar-submenu">
                <li class="nav-item">
                  <a href="#" class="nav-link sidebar-link theme-emerald"
                     :class="{ active: currentView === 'view-proposta' }"
                     @click.prevent="irPara('view-proposta')">
                    <i class="bi bi-plus-circle"></i>
                    <span>Nova Proposta</span>
                  </a>
                </li>
                <li class="nav-item" v-if="isAdmin">
                  <a href="#" class="nav-link sidebar-link theme-emerald"
                     :class="{ active: currentView === 'view-avaliacao' }"
                     @click.prevent="irPara('view-avaliacao')">
                    <i class="bi bi-check2-square"></i>
                    <span>Avaliação de Iniciativas</span>
                  </a>
                </li>
                <li class="nav-item">
                  <a href="#" class="nav-link sidebar-link theme-emerald"
                     :class="{ active: currentView === 'view-gerencia' }"
                     @click.prevent="irPara('view-gerencia')">
                    <i class="bi bi-kanban"></i>
                    <span>Gerenciamento</span>
                  </a>
                </li>
                <li class="nav-item" v-if="isAdmin">
                  <a href="#" class="nav-link sidebar-link theme-emerald"
                     :class="{ active: currentView === 'view-monitor' }"
                     @click.prevent="irPara('view-monitor')">
                    <i class="bi bi-speedometer2"></i>
                    <span>Monitoramento</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <!-- GRUPO: FUNDO A FUNDO (AMBER) -->
        <div class="sidebar-group theme-amber mb-2" :class="{ open: gruposAbertos.fpp }">
          <button type="button" class="sidebar-group-btn" @click="toggleGrupo('fpp')">
            <span class="d-flex align-items-center gap-2">
              <span class="group-dot"></span>
              <span>Fundo a Fundo SSP</span>
            </span>
            <i class="bi bi-chevron-right group-chevron"></i>
          </button>
          <div class="sidebar-collapse">
            <div class="sidebar-collapse-inner">
              <ul class="nav flex-column gap-1 sidebar-submenu">
                <li class="nav-item">
                  <a href="#" class="nav-link sidebar-link theme-amber"
                     :class="{ active: currentView === 'view-fpp' }"
                     @click.prevent="irPara('view-fpp')">
                    <i class="bi bi-file-earmark-ruled"></i>
                    <span>Formulário FPP</span>
                  </a>
                </li>
                <li class="nav-item">
                  <a href="#" class="nav-link sidebar-link theme-amber"
                     :class="{ active: currentView === 'view-execucao-faf' }"
                     @click.prevent="irPara('view-execucao-faf')">
                    <i class="bi bi-graph-up-arrow"></i>
                    <span>Execução FPP</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <!-- GRUPO: PLANEJAMENTO (CYAN) -->
        <div class="sidebar-group theme-cyan mb-2" :class="{ open: gruposAbertos.gestao }">
          <button type="button" class="sidebar-group-btn" @click="toggleGrupo('gestao')">
            <span class="d-flex align-items-center gap-2">
              <span class="group-dot"></span>
              <span>Planejamento</span>
            </span>
            <i class="bi bi-chevron-right group-chevron"></i>
          </button>
          <div class="sidebar-collapse">
            <div class="sidebar-collapse-inner">
              <ul class="nav flex-column gap-1 sidebar-submenu">
                <li class="nav-item">
                  <a href="#" class="nav-link sidebar-link theme-cyan"
                     :class="{ active: currentView === 'view-portfolio' }"
                     @click.prevent="irPara('view-portfolio')">
                    <i class="bi bi-briefcase"></i>
                    <span>Portfólio de Compras</span>
                  </a>
                </li>
                <li class="nav-item">
                  <a href="#" class="nav-link sidebar-link theme-cyan"
                     :class="{ active: currentView === 'view-programas' }"
                     @click.prevent="irPara('view-programas')">
                    <i class="bi bi-diagram-3"></i>
                    <span>Programas Continuados</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <!-- GRUPO: SISTEMA / ADMIN (VIOLET) -->
        <div class="sidebar-group theme-violet mb-2" v-if="isAdmin" :class="{ open: gruposAbertos.admin }">
          <button type="button" class="sidebar-group-btn" @click="toggleGrupo('admin')">
            <span class="d-flex align-items-center gap-2">
              <span class="group-dot"></span>
              <span>Sistema</span>
            </span>
            <i class="bi bi-chevron-right group-chevron"></i>
          </button>
          <div class="sidebar-collapse">
            <div class="sidebar-collapse-inner">
              <ul class="nav flex-column gap-1 sidebar-submenu">
                <li class="nav-item">
                  <a href="#" class="nav-link sidebar-link theme-violet"
                     :class="{ active: currentView === 'view-admin' }"
                     @click.prevent="irPara('view-admin')">
                    <i class="bi bi-shield-lock"></i>
                    <span>Administração</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </nav>

      <!-- FOOTER -->
      <div class="sidebar-footer px-3 py-3 text-center">
        <small class="d-block text-white-50 fw-semibold" style="font-size: 0.72rem;">Polícia Militar de Sergipe</small>
        <small class="d-block" style="font-size: 0.65rem; color: #64748b;">Assessoria de Planejamento</small>
      </div>
    </aside>

    <style>
    /* Base do Sidebar */
.mira-sidebar {
  background: linear-gradient(180deg, #0f172a 0%, #0b1120 100%);
  border-right: 1px solid rgba(148, 163, 184, 0.12);
  user-select: none;
}

.sidebar-header {
  border-bottom: 1px solid rgba(148, 163, 184, 0.12);
}

.mira-logo-badge {
  width: 38px;
  height: 38px;
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  color: #fff;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.35);
}

.mira-subtitle {
  font-size: 0.68rem;
  color: #94a3b8;
  letter-spacing: 0.06em;
}

.sidebar-footer {
  border-top: 1px solid rgba(148, 163, 184, 0.12);
  background: rgba(15, 23, 42, 0.6);
}

/* Scrollbar discreta */
.sidebar-nav::-webkit-scrollbar {
  width: 5px;
}
.sidebar-nav::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.2);
  border-radius: 999px;
}
.sidebar-nav::-webkit-scrollbar-thumb:hover {
  background: rgba(148, 163, 184, 0.35);
}

/* Temas de Cores por Categoria */
.theme-blue    { --accent: #3b82f6; --accent-soft: rgba(59, 130, 246, 0.16); }
.theme-emerald { --accent: #10b981; --accent-soft: rgba(16, 185, 129, 0.16); }
.theme-amber   { --accent: #f59e0b; --accent-soft: rgba(245, 158, 11, 0.16); }
.theme-cyan    { --accent: #06b6d4; --accent-soft: rgba(6, 182, 212, 0.16); }
.theme-violet  { --accent: #8b5cf6; --accent-soft: rgba(139, 92, 246, 0.16); }

/* Botão do Grupo (Cabeçalho do Collapse) */
.sidebar-group-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.55rem 0.75rem;
  border: 0;
  border-radius: 0.5rem;
  background: transparent;
  color: #94a3b8;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  transition: background 0.2s ease, color 0.2s ease;
  cursor: pointer;
}

.sidebar-group-btn:hover {
  background: rgba(255, 255, 255, 0.04);
  color: #e2e8f0;
}

.sidebar-group.open .sidebar-group-btn {
  color: #f8fafc;
}

.group-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: var(--accent);
  box-shadow: 0 0 8px var(--accent);
  opacity: 0.85;
}

.group-chevron {
  font-size: 0.75rem;
  transition: transform 0.25s ease;
}

.sidebar-group.open .group-chevron {
  transform: rotate(90deg);
  color: var(--accent);
}

/* Animação Suave do Collapse */
.sidebar-collapse {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.28s ease;
}

.sidebar-group.open .sidebar-collapse {
  grid-template-rows: 1fr;
}

.sidebar-collapse-inner {
  overflow: hidden;
}

/* Submenu com linha guia lateral */
.sidebar-submenu {
  margin-left: 0.95rem;
  padding-left: 0.65rem;
  margin-top: 0.25rem;
  margin-bottom: 0.25rem;
  border-left: 1px solid rgba(148, 163, 184, 0.16);
}

/* Links */
.sidebar-link {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.55rem 0.75rem;
  border-radius: 0.5rem;
  font-size: 0.86rem;
  font-weight: 500;
  color: #cbd5e1;
  position: relative;
  transition: all 0.2s ease;
}

.sidebar-link i {
  font-size: 1rem;
  color: #94a3b8;
  transition: color 0.2s ease, transform 0.2s ease;
}

.sidebar-link:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.05);
}

.sidebar-link:hover i {
  color: var(--accent);
  transform: translateX(1px);
}

/* Link Ativo */
.sidebar-link.active {
  color: #fff;
  font-weight: 600;
  background: var(--accent-soft);
  box-shadow: inset 3px 0 0 var(--accent);
}

.sidebar-link.active i {
  color: var(--accent);
}</style>
  `
};
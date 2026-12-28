window.MiraComponents = window.MiraComponents || {};

window.MiraComponents.Sidebar = {
  props: ['current-view', 'user-perfil'],
  emits: ['navigate'],
  template: `
    <div class="d-flex flex-column h-100">
      <div class="d-flex align-items-center pb-3 mb-3 text-white border-bottom">
        <span class="fs-4 fw-bold font-monospace text-primary">MIRA <span class="text-white">2.0</span></span>
      </div>
      
      <ul class="nav nav-pills flex-column mb-auto gap-1">
        <li class="nav-item">
          <a href="#" class="nav-link text-white" :class="{ 'active': currentView === 'view-home' }" @click.prevent="$emit('navigate', 'view-home')">
            <i class="bi bi-speedometer2 me-2"></i> Dashboard
          </a>
        </li>
        <li class="nav-item">
          <a href="#" class="nav-link text-white" :class="{ 'active': currentView === 'view-proposta' }" @click.prevent="$emit('navigate', 'view-proposta')">
            <i class="bi bi-plus-circle me-2"></i> Nova Iniciativa
          </a>
        </li>
        <li class="nav-item">
          <a href="#" class="nav-link text-white" :class="{ 'active': currentView === 'view-gerencia' }" @click.prevent="$emit('navigate', 'view-gerencia')">
            <i class="bi bi-kanban me-2"></i> Projetos & Propostas
          </a>
        </li>
        <li class="nav-item">
          <a href="#" class="nav-link text-white" :class="{ 'active': currentView === 'view-fpp' }" @click.prevent="$emit('navigate', 'view-fpp')">
            <i class="bi bi-file-earmark-ruled me-2"></i> Propostas FPP
          </a>
        </li>
        <!-- ABA NOVA: EXECUÇÃO FPP -->
        <li class="nav-item">
          <a href="#" class="nav-link text-white" :class="{ 'active': currentView === 'view-execucao-faf' }" @click.prevent="$emit('navigate', 'view-execucao-faf')">
            <i class="bi bi-graph-up-arrow me-2"></i> Execução FPP
          </a>
        </li>
        <!-- ABA NOVA: PLANEJAMENTO ESTRATÉGICO -->
        <li class="nav-item">
          <a href="#" class="nav-link text-white" :class="{ 'active': currentView === 'view-planejamento' }" @click.prevent="$emit('navigate', 'view-planejamento')">
            <i class="bi bi-compass-fill me-2"></i> Planejamento Estratégico
          </a>
        </li>
        <li class="nav-item">
          <a href="#" class="nav-link text-white" :class="{ 'active': currentView === 'view-portfolio' }" @click.prevent="$emit('navigate', 'view-portfolio')">
            <i class="bi bi-cart3 me-2"></i> Portfólio de Compras
          </a>
        </li>
        <li class="nav-item">
          <a href="#" class="nav-link text-white" :class="{ 'active': currentView === 'view-programas' }" @click.prevent="$emit('navigate', 'view-programas')">
            <i class="bi bi-collection me-2"></i> Programas
          </a>
        </li>
        <li class="nav-item" v-if="userPerfil === 'ADMIN'">
          <a href="#" class="nav-link text-white" :class="{ 'active': currentView === 'view-admin' }" @click.prevent="$emit('navigate', 'view-admin')">
            <i class="bi bi-gear-fill me-2"></i> Painel Admin
          </a>
        </li>
      </ul>
    </div>
  `
};
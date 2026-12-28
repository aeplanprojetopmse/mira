window.MiraComponents = window.MiraComponents || {};

window.MiraComponents.Sidebar = {
  props: ['current-view', 'user-perfil'],
  emits: ['navigate'],
  template: `
    <div class="sidebar-content h-100 d-flex flex-column">
      <div class="sidebar-header p-3 text-center border-bottom">
        <h5 class="m-0 fw-bold text-primary">MIRA 2.0</h5>
        <small class="text-muted">AEPLAN / PMSE</small>
      </div>

      <div class="nav flex-column nav-pills p-2 flex-grow-1">
        <a href="#" class="nav-link" :class="{ 'active': currentView === 'view-home' }" @click.prevent="$emit('navigate', 'view-home')">
          <i class="bi bi-house-door me-2"></i> Início
        </a>
        
        <div class="nav-section-title px-2 mt-3 mb-1 small fw-bold text-muted text-uppercase">Projetos</div>
        <a href="#" class="nav-link" :class="{ 'active': currentView === 'view-proposta' }" @click.prevent="$emit('navigate', 'view-proposta')">
          <i class="bi bi-plus-circle me-2"></i> Nova Iniciativa
        </a>
        <a href="#" class="nav-link" :class="{ 'active': currentView === 'view-gerencia' }" @click.prevent="$emit('navigate', 'view-gerencia')">
          <i class="bi bi-kanban me-2"></i> Iniciativas
        </a>

        <div class="nav-section-title px-2 mt-3 mb-1 small fw-bold text-muted text-uppercase">Fundo a Fundo</div>
        <a href="#" class="nav-link" :class="{ 'active': currentView === 'view-fpp' }" @click.prevent="$emit('navigate', 'view-fpp')">
          <i class="bi bi-file-earmark-ruled me-2"></i> Propostas FPP
        </a>
        <a href="#" class="nav-link" :class="{ 'active': currentView === 'view-execucao-faf' }" @click.prevent="$emit('navigate', 'view-execucao-faf')">
          <i class="bi bi-graph-up-arrow me-2"></i> Execução FPP
        </a>

        <div class="nav-section-title px-2 mt-3 mb-1 small fw-bold text-muted text-uppercase">Compras</div>
        <a href="#" class="nav-link" :class="{ 'active': currentView === 'view-portfolio' }" @click.prevent="$emit('navigate', 'view-portfolio')">
          <i class="bi bi-cart3 me-2"></i> Portfólio
        </a>

        <div class="nav-section-title px-2 mt-3 mb-1 small fw-bold text-muted text-uppercase">Gestão</div>
        <a href="#" class="nav-link" :class="{ 'active': currentView === 'view-programas' }" @click.prevent="$emit('navigate', 'view-programas')">
          <i class="bi bi-collection me-2"></i> Programas
        </a>
        <a href="#" class="nav-link" :class="{ 'active': currentView === 'view-planejamento' }" @click.prevent="$emit('navigate', 'view-planejamento')">
          <i class="bi bi-compass me-2"></i> Planejamento
        </a>
        
        <a v-if="userPerfil === 'ADMIN'" href="#" class="nav-link mt-3" :class="{ 'active': currentView === 'view-admin' }" @click.prevent="$emit('navigate', 'view-admin')">
          <i class="bi bi-gear-fill me-2"></i> Admin
        </a>
      </div>
    </div>
  `
};
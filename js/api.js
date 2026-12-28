window.MiraAPI = {
  call: async function(action, dados = {}) {
    const url = window.MIRA_CONFIG.API_URL;
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        // 'text/plain' evita que o navegador dispare a requisição OPTIONS (Preflight)
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action, dados })
      });

      if (!response.ok) throw new Error('Erro HTTP: ' + response.status);
      
      const text = await response.text();
      return JSON.parse(text);
      
    } catch (error) {
      console.error('Falha de rede em ' + action + ':', error);
      return { success: false, message: 'Falha de conexão com o servidor. Verifique sua rede.' };
    }
  },

  salvarSessao: (userObj) => localStorage.setItem('mira_user', JSON.stringify(userObj)),
  obterSessao: () => {
    const s = localStorage.getItem('mira_user');
    return s ? JSON.parse(s) : null;
  },
  limparSessao: () => localStorage.removeItem('mira_user')
};
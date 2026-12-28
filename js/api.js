window.MiraAPI = {
  call: async function(action, dados = {}) {
    const url = window.MIRA_CONFIG.API_URL;
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        // Usar 'text/plain;charset=utf-8' evita o preflight OPTIONS complexo que o Google bloqueia
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({ action, dados })
      });

      if (!response.ok) {
        throw new Error('Erro HTTP: ' + response.status);
      }

      const text = await response.text();
      try {
        return JSON.parse(text);
      } catch (errParse) {
        console.error('Resposta não é um JSON válido:', text);
        return { success: false, message: 'Retorno inválido do servidor.' };
      }
    } catch (error) {
      console.error('Erro na API Call (' + action + '):', error);
      throw error;
    }
  },

  salvarSessao: function(userObj) {
    localStorage.setItem('mira_user', JSON.stringify(userObj));
  },

  obterSessao: function() {
    const saved = localStorage.getItem('mira_user');
    return saved ? JSON.parse(saved) : null;
  },

  limparSessao: function() {
    localStorage.removeItem('mira_user');
  }
};
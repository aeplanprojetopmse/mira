window.MiraAPI = {
  call: async function(action, dados = {}) {
    const url = window.MIRA_CONFIG.API_URL;
    
    try {
      // Como o Google Apps Script bloqueia leituras diretas em cross-origin com JSON puro,
      // enviamos a requisição como text/plain (que ativa o bypass do preflight CORS).
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({ action, dados })
      });

      const text = await response.text();
      
      if (!text) {
        return { success: false, message: 'Servidor retornou resposta vazia.' };
      }

      try {
        return JSON.parse(text);
      } catch (errParse) {
        console.error('Resposta HTML/Texto do Apps Script (Possível erro 302/Redirecionamento):', text);
        return { 
          success: false, 
          message: 'Erro de comunicação com o Apps Script. Verifique se a URL em config.js está correta e se a última versão foi implantada.' 
        };
      }
    } catch (error) {
      console.error('Falha de rede em ' + action + ':', error);
      return { success: false, message: 'Falha de conexão com o servidor. Verifique sua internet.' };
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
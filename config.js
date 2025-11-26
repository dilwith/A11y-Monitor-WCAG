/**
 * Configuração centralizada do a11y-monitor
 * Mude as variáveis aqui e todos os testes/crawlers usarão os novos valores
 */

module.exports = {
  // Site principal para teste - mude aqui para testar outro site 
  //TARGET_SITE: 'https://www.ifg.edu.br/',
  TARGET_SITE: 'https://fenix.com.br/',
  
  // Configurações do crawler
  CRAWLER: {
    MAX_DEPTH: 2,           // Profundidade máxima do crawler
    TIMEOUT: 30000,         // Timeout por página (ms)
    CONCURRENT_PAGES: 1,    // Número de páginas processadas simultaneamente
    SAME_ORIGIN_ONLY: true, // Seguir apenas links do mesmo domínio
    INCLUDE_PATTERNS: [     // Padrões de URL para incluir
      '.*'                  // Incluir todas as URLs por padrão
    ],
    EXCLUDE_PATTERNS: [     // Padrões de URL para excluir
      '\\.(pdf|doc|docx|xls|xlsx|zip|rar)$',  // Arquivos
      '/wp-admin/',         // Admin WordPress
      '/wp-content/uploads/', // Uploads
      '\\?.*download',      // Downloads
      '#.*'                 // Âncoras
    ]
  },
  
  // Configurações do servidor
  SERVER: {
    PORT: 3000              // Porta do servidor web
  },
  
  // Configurações dos testes
  TESTING: {
    FAIL_ON_A_VIOLATIONS: false,    // Falhar teste se houver violações nível A
    FAIL_ON_AA_VIOLATIONS: false,   // Falhar teste se houver violações nível AA
    FAIL_ON_CRITICAL_IMPACT: false // Falhar teste se houver violações críticas
  },
  
  // Configurações de relatórios
  REPORTS: {
    BASE_DIR: 'reports',                    // Diretório base dos relatórios
    CRAWLER_DIR: 'reports/crawler',         // Relatórios do crawler (testes em lote)
    INDIVIDUAL_DIR: 'reports/individual',   // Relatórios de testes individuais
    FRONTEND_DIR: 'reports/frontend'        // Relatórios para o frontend
  }
};
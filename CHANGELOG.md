# Changelog

Todas as mudanças notáveis deste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/),
e este projeto adere ao [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### 🚀 Em Desenvolvimento
- Interface web para visualização de relatórios
- Integração com CI/CD
- Suporte a PDF/HTML nos relatórios

## [1.0.0] - 2025-11-26

### ✨ Adicionado
- **API REST completa** com 7 endpoints principais
- **Análise individual** de URLs específicas
- **Crawler inteligente** para descoberta automática de páginas
- **Análise completa** de sites com estatísticas detalhadas
- **Análise avançada** com categorização WCAG precisa
- **Download de relatórios** em formato JSON
- **Health check** para monitoramento do servidor
- **Limpeza automática** de relatórios antigos
- **Configuração CORS** para integração com frontends externos

### 🛠️ Tecnologias
- **Backend**: Express.js + Node.js
- **Testes**: Playwright + Axe-core  
- **Análise**: WCAG 2.1 Guidelines
- **Relatórios**: JSON estruturado

### 📋 Funcionalidades Core
- Classificação automática por níveis WCAG (A, AA, AAA)
- Detecção de critérios específicos que falham (ex: 1.4.3, 4.1.2)
- Contagem de violações por categoria de impacto
- Análise de elementos HTML problemáticos
- Relatórios com timestamps e metadados
- Estrutura de diretórios organizada

### 🔧 Configuração
- Sistema de configuração centralizado (`config.js`)
- Suporte a profundidade de crawler configurável
- Patterns de inclusão/exclusão de URLs
- Timeouts configuráveis
- Limpeza automática baseada em idade

### 📚 Documentação
- README.md completo com exemplos
- Documentação da API REST
- Guia de contribuição (CONTRIBUTING.md)
- Código de conduta (CODE_OF_CONDUCT.md)
- Templates para issues e PRs
- Licença MIT

### 🧪 Testes
- Testes automatizados com Playwright
- Scripts para diferentes tipos de análise
- Validação de endpoints da API
- Exemplos de uso em múltiplos cenários

---

## Tipos de Mudanças

- `✨ Adicionado` para novas funcionalidades
- `🔄 Mudado` para mudanças em funcionalidades existentes
- `⚠️ Descontinuado` para funcionalidades que serão removidas
- `❌ Removido` para funcionalidades removidas
- `🐛 Corrigido` para correções de bugs
- `🔒 Segurança` para vulnerabilidades

## Links de Comparação

[Unreleased]: https://github.com/SEU-USUARIO/a11y-monitor/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/SEU-USUARIO/a11y-monitor/releases/tag/v1.0.0
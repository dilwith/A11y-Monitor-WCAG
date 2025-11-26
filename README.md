# 🌐 A11y Monitor

> **Ferramenta open source para análise automatizada de acessibilidade web WCAG**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/Node.js-18%2B-green)](https://nodejs.org/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

A11y Monitor é uma ferramenta completa para auditoria de acessibilidade web que ajuda desenvolvedores a identificar e corrigir problemas de acessibilidade em seus sites, seguindo as diretrizes WCAG 2.1.

## ✨ Funcionalidades

- 🔍 **Análise Individual**: Teste qualquer URL específica
- 🕷️ **Crawler Inteligente**: Descubra e analise todas as páginas de um site automaticamente
- 📊 **Relatórios Detalhados**: Análise completa com classificação WCAG (A, AA, AAA)
- 🎯 **Análise Avançada**: Categorização detalhada por critérios WCAG
- 🔄 **API REST**: Backend completo para integração com qualquer frontend
- 💾 **Download de Relatórios**: Exportação em JSON para análise externa
- 🧹 **Limpeza Automática**: Gerenciamento inteligente de relatórios antigos

## 🚀 Início Rápido

### Pré-requisitos

- Node.js 18+ 
- npm ou yarn

### Instalação

```bash
# Clone o repositório
git clone https://github.com/SEU-USUARIO/a11y-monitor.git
cd a11y-monitor

# Instale as dependências
npm install

# Inicie o servidor
npm start
```

O servidor estará disponível em `http://localhost:3000`

### Primeiro Teste

```bash
# Teste o health check
curl http://localhost:3000/health

# Teste uma URL específica
curl -X POST http://localhost:3000/api/test-site \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com"}'
```

## 📚 Documentação da API

### Health Check
```http
GET /health
```
Verifica se o servidor está funcionando.

### Endpoints Principais

| Método | Endpoint | Descrição |
|--------|----------|----------|
| `GET` | `/health` | Status do servidor |
| `POST` | `/api/test-site` | Análise de URL específica |
| `POST` | `/api/crawl-site` | Crawler de descoberta |
| `POST` | `/api/analyze-all` | Análise completa |
| `POST` | `/api/advanced-analysis` | Análise detalhada WCAG |
| `GET` | `/api/reports` | Listar relatórios |
| `GET` | `/api/download/individual/:filename` | Download de relatório |

### Exemplos de Uso

**Testar uma URL:**
```javascript
fetch('http://localhost:3000/api/test-site', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ url: 'https://example.com' })
})
.then(response => response.json())
.then(data => console.log(data));
```

## 🛠️ Desenvolvimento

### Estrutura do Projeto

```
a11y-monitor/
├── server.js              # Servidor principal
├── config.js              # Configurações
├── scripts/               # Scripts de análise
│   ├── test-single-site.js
│   ├── crawl-and-audit.js
│   ├── test-all-sites.js
│   └── advanced-analysis.js
├── reports/               # Relatórios gerados
│   ├── individual/        # Testes individuais
│   └── crawler/          # Resultados do crawler
└── tests/                # Testes automatizados
```

### Scripts Disponíveis

```bash
npm start          # Inicia o servidor
npm test           # Executa testes
npm run crawl      # Executa crawler diretamente
npm run test:all   # Análise completa
```

## 🤝 Como Contribuir

Contribuições são muito bem-vindas! Veja nosso [Guia de Contribuição](CONTRIBUTING.md) para começar.

### Formas de Contribuir

- 🐛 **Reporte Bugs**: Encontrou algum problema? [Abra uma issue](https://github.com/SEU-USUARIO/a11y-monitor/issues)
- ✨ **Sugira Funcionalidades**: Tem uma ideia? Compartilhe conosco!
- 📝 **Melhore a Documentação**: Ajude outros desenvolvedores
- 💻 **Contribua com Código**: Implemente novas funcionalidades
- 🧪 **Adicione Testes**: Ajude a manter a qualidade

### Processo de Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/MinhaFeature`)
3. Commit suas mudanças (`git commit -m 'feat: adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/MinhaFeature`)
5. Abra um Pull Request

## 🧪 Testes

```bash
# Executar todos os testes
npm test

# Executar teste específico
npm run test:single

# Executar com cobertura
npm run test:coverage
```

## 🗺️ Roadmap

- [ ] Interface web para visualização de relatórios
- [ ] Integração com CI/CD (GitHub Actions, GitLab CI)
- [ ] Suporte a mais formatos de relatório (PDF, HTML)
- [ ] Dashboard em tempo real
- [ ] Integração com Slack/Teams para notificações
- [ ] API de webhooks para integração externa
- [ ] Suporte a autenticação para sites protegidos
- [ ] Análise de performance junto com acessibilidade

## 📋 Tecnologias

- **Backend**: Node.js + Express
- **Testes**: Playwright + Axe-core
- **Análise**: WCAG 2.1 Guidelines
- **Relatórios**: JSON (suporte futuro para PDF/HTML)

## 🌟 Contribuidores

Obrigado a todos que contribuem para este projeto!

<!-- Aqui será adicionada automaticamente a lista de contribuidores -->

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 💬 Comunidade

- 🐛 **Issues**: [GitHub Issues](https://github.com/SEU-USUARIO/a11y-monitor/issues)
- 💡 **Discussions**: [GitHub Discussions](https://github.com/SEU-USUARIO/a11y-monitor/discussions)
- 📧 **Email**: seu-email@exemplo.com

## 🙏 Agradecimentos

- [Playwright](https://playwright.dev/) pela excelente ferramenta de automação
- [Axe-core](https://github.com/dequelabs/axe-core) pela engine de acessibilidade
- Comunidade open source por inspiração e suporte

---

**⭐ Se este projeto foi útil para você, considere dar uma estrela no GitHub!**


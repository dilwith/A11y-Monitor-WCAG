# Guia de Contribuição

Obrigado pelo interesse em contribuir com o A11y Monitor! 🎉

## 🚀 Começando

### Pré-requisitos

- Node.js 18+
- npm ou yarn
- Git

### Setup do Ambiente de Desenvolvimento

1. **Fork o repositório**
   ```bash
   # Clique em "Fork" no GitHub, então clone seu fork
   git clone https://github.com/SEU-USUARIO/a11y-monitor.git
   cd a11y-monitor
   ```

2. **Configure o repositório upstream**
   ```bash
   git remote add upstream https://github.com/USUARIO-ORIGINAL/a11y-monitor.git
   ```

3. **Instale as dependências**
   ```bash
   npm install
   ```

4. **Execute os testes para garantir que tudo funciona**
   ```bash
   npm test
   npm start
   ```

## 📝 Como Contribuir

### 🐛 Reportando Bugs

Antes de reportar um bug:

1. Verifique se já não existe uma [issue similar](https://github.com/SEU-USUARIO/a11y-monitor/issues)
2. Use o template de bug report
3. Inclua informações detalhadas:
   - Versão do Node.js
   - Sistema operacional
   - Passos para reproduzir
   - Comportamento esperado vs atual
   - Screenshots (se aplicável)

### ✨ Sugerindo Funcionalidades

Para sugerir novas funcionalidades:

1. Verifique se já não existe uma [issue similar](https://github.com/SEU-USUARIO/a11y-monitor/issues)
2. Use o template de feature request
3. Descreva:
   - Problema que resolve
   - Solução proposta
   - Alternativas consideradas
   - Impacto na usabilidade

### 💻 Contribuindo com Código

#### Workflow de Desenvolvimento

1. **Crie uma branch para sua feature**
   ```bash
   git checkout -b feature/nome-da-feature
   # ou
   git checkout -b fix/nome-do-bug
   ```

2. **Faça suas alterações**
   - Escreva código limpo e bem documentado
   - Adicione testes para novas funcionalidades
   - Mantenha commits pequenos e focados

3. **Execute os testes**
   ```bash
   npm test
   npm run lint
   ```

4. **Commit suas mudanças**
   ```bash
   git add .
   git commit -m "feat: adiciona nova funcionalidade X"
   ```

5. **Faça push para seu fork**
   ```bash
   git push origin feature/nome-da-feature
   ```

6. **Abra um Pull Request**
   - Use o template de PR
   - Descreva claramente as mudanças
   - Referencie issues relacionadas

#### Padrões de Commit

Usamos [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` Nova funcionalidade
- `fix:` Correção de bug
- `docs:` Mudanças na documentação
- `test:` Adicionar ou modificar testes
- `refactor:` Refatoração de código
- `style:` Mudanças de formatação
- `chore:` Tarefas de manutenção

**Exemplos:**
```bash
feat: adiciona endpoint para análise em lote
fix: corrige erro no parser de URL
docs: atualiza README com novas instruções
test: adiciona testes para módulo de crawler
```

## 🧪 Testando

### Tipos de Teste

1. **Testes Unitários**
   ```bash
   npm run test:unit
   ```

2. **Testes de Integração**
   ```bash
   npm run test:integration
   ```

3. **Testes E2E**
   ```bash
   npm run test:e2e
   ```

### Escrevendo Testes

- Use Jest para testes unitários
- Use Playwright para testes E2E
- Mantenha cobertura de teste > 80%
- Teste casos edge e cenários de erro

## 📁 Estrutura do Código

```
a11y-monitor/
├── server.js              # Servidor principal
├── config.js              # Configurações
├── scripts/               # Scripts de análise
│   ├── test-single-site.js
│   ├── crawl-and-audit.js
│   └── ...
├── tests/                 # Testes automatizados
├── docs/                  # Documentação
└── .github/              # Templates e workflows
```

## 🎨 Padrões de Código

### JavaScript

- Use ES6+ features
- Prefira `const` e `let` ao invés de `var`
- Use arrow functions quando apropriado
- Mantenha funções pequenas e focadas
- Comente código complexo

### Formatação

```bash
# Execute o linter
npm run lint

# Correção automática
npm run lint:fix
```

## 📋 Checklist do Pull Request

Antes de enviar seu PR, verifique:

- [ ] Código segue os padrões do projeto
- [ ] Testes passando
- [ ] Documentação atualizada (se necessário)
- [ ] Commits seguem convenção
- [ ] PR tem descrição clara
- [ ] Issues relacionadas referenciadas

## 🆘 Precisa de Ajuda?

- 💬 [GitHub Discussions](https://github.com/SEU-USUARIO/a11y-monitor/discussions)
- 🐛 [GitHub Issues](https://github.com/SEU-USUARIO/a11y-monitor/issues)
- 📧 Email: seu-email@exemplo.com

## 🎯 Áreas que Precisam de Ajuda

Estamos especialmente procurando contribuições em:

- 🎨 **Frontend/UI**: Interface web para visualização de relatórios
- 📊 **Relatórios**: Novos formatos de saída (PDF, HTML)
- 🔗 **Integrações**: CI/CD, Slack, Teams
- 📱 **Mobile**: Testes de acessibilidade mobile
- 🌐 **i18n**: Internacionalização
- 📚 **Documentação**: Tutoriais e exemplos

## 🙏 Reconhecimento

Todos os contribuidores serão listados no README e nos release notes. Sua ajuda faz a diferença! ⭐

---

**Obrigado por contribuir com o A11y Monitor!** 🚀
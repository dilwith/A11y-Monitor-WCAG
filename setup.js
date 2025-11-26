#!/usr/bin/env node

/**
 * Setup script para A11y Monitor
 * Este script configura automaticamente o ambiente de desenvolvimento
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Iniciando setup do A11y Monitor...\n');

// Verificar Node.js version
const nodeVersion = process.version;
const requiredNodeVersion = '18.0.0';

console.log(`📋 Verificando versões...`);
console.log(`   Node.js: ${nodeVersion}`);

if (parseFloat(nodeVersion.substring(1)) < parseFloat(requiredNodeVersion)) {
  console.error(`❌ Node.js ${requiredNodeVersion}+ é necessário. Versão atual: ${nodeVersion}`);
  process.exit(1);
}

// Verificar se diretórios necessários existem
console.log(`\n📁 Criando diretórios necessários...`);

const requiredDirs = [
  'reports',
  'reports/individual',
  'reports/crawler',
  'logs'
];

requiredDirs.forEach(dir => {
  const dirPath = path.join(__dirname, dir);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`   ✅ Criado: ${dir}`);
  } else {
    console.log(`   ℹ️  Já existe: ${dir}`);
  }
});

// Instalar dependências
console.log(`\n📦 Instalando dependências...`);
try {
  execSync('npm install', { stdio: 'inherit' });
  console.log(`   ✅ Dependências instaladas com sucesso`);
} catch (error) {
  console.error(`   ❌ Erro ao instalar dependências: ${error.message}`);
  process.exit(1);
}

// Instalar browsers do Playwright
console.log(`\n🌐 Instalando browsers do Playwright...`);
try {
  execSync('npx playwright install', { stdio: 'inherit' });
  console.log(`   ✅ Browsers instalados com sucesso`);
} catch (error) {
  console.error(`   ❌ Erro ao instalar browsers: ${error.message}`);
  console.log(`   ℹ️  Você pode instalar manualmente com: npx playwright install`);
}

// Criar arquivo .gitignore se não existir
console.log(`\n📋 Configurando .gitignore...`);
const gitignoreContent = `# Dependencies
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Runtime data
pids
*.pid
*.seed
*.pid.lock

# Coverage directory used by tools like istanbul
coverage/

# Logs
logs
*.log

# Runtime data
.tmp/
.cache/

# Reports (keep structure but ignore content)
reports/individual/*.json
reports/crawler/*.json
!reports/individual/.gitkeep
!reports/crawler/.gitkeep

# Environment variables
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# OS generated files
.DS_Store
.DS_Store?
._*
.Spotlight-V100
.Trashes
ehthumbs.db
Thumbs.db

# IDE files
.vscode/
.idea/
*.swp
*.swo
*~

# Playwright
test-results/
playwright-report/
playwright/.cache/
`;

const gitignorePath = path.join(__dirname, '.gitignore');
if (!fs.existsSync(gitignorePath)) {
  fs.writeFileSync(gitignorePath, gitignoreContent);
  console.log(`   ✅ .gitignore criado`);
} else {
  console.log(`   ℹ️  .gitignore já existe`);
}

// Criar arquivos .gitkeep para manter estrutura de diretórios
const gitkeepDirs = ['reports/individual', 'reports/crawler'];
gitkeepDirs.forEach(dir => {
  const gitkeepPath = path.join(__dirname, dir, '.gitkeep');
  if (!fs.existsSync(gitkeepPath)) {
    fs.writeFileSync(gitkeepPath, '');
    console.log(`   ✅ .gitkeep criado em ${dir}`);
  }
});

// Testar instalação
console.log(`\n🧪 Testando instalação...`);
try {
  const { spawn } = require('child_process');
  
  // Teste rápido do servidor
  console.log(`   🔍 Verificando se server.js pode ser carregado...`);
  require('./server.js');
  console.log(`   ✅ server.js OK`);
  
  console.log(`   🔍 Verificando se config.js pode ser carregado...`);
  require('./config.js');
  console.log(`   ✅ config.js OK`);
  
} catch (error) {
  console.error(`   ❌ Erro ao testar: ${error.message}`);
}

console.log(`\n🎉 Setup completo!`);
console.log(`\n📋 Próximos passos:`);
console.log(`   1. Execute: npm start`);
console.log(`   2. Abra: http://localhost:3000/health`);
console.log(`   3. Leia: README.md para mais informações`);
console.log(`\n🤝 Para contribuir:`);
console.log(`   1. Leia: CONTRIBUTING.md`);
console.log(`   2. Veja: CODE_OF_CONDUCT.md`);
console.log(`   3. Explore: .github/ para templates`);
console.log(`\n⭐ Se gostou do projeto, considere dar uma estrela no GitHub!`);
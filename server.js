const express = require('express');
const path = require('path');
const fs = require('fs').promises;
const { spawn } = require('child_process');
const config = require('./config.js');

const app = express();

// Middleware para parsing JSON
app.use(express.json());

// Middleware CORS para permitir requisições de diferentes origens
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// Rota de saúde do servidor
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'A11y Monitor Backend está funcionando',
    timestamp: new Date().toISOString()
  });
});

// Rota para baixar relatórios individuais
app.get('/api/download/individual/:filename', async (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = path.join(config.REPORTS.INDIVIDUAL_DIR, filename);
    
    // Verificar se arquivo existe
    await fs.access(filePath);
    res.download(filePath);
  } catch (error) {
    res.status(404).json({ error: 'Arquivo não encontrado' });
  }
});

// Rota para baixar relatórios do crawler
app.get('/api/download/crawler/:filename', async (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = path.join(config.REPORTS.CRAWLER_DIR, filename);
    
    // Verificar se arquivo existe
    await fs.access(filePath);
    res.download(filePath);
  } catch (error) {
    res.status(404).json({ error: 'Arquivo não encontrado' });
  }
});

// Rota para obter todos os relatórios (metadados)
app.get('/api/reports', async (req, res) => {
  try {
    const crawlerReports = [];
    const individualReports = [];

    // Ler relatórios do crawler
    try {
      const crawlerFiles = await fs.readdir(config.REPORTS.CRAWLER_DIR);
      for (const file of crawlerFiles) {
        if (file.endsWith('.json')) {
          const stats = await fs.stat(path.join(config.REPORTS.CRAWLER_DIR, file));
          crawlerReports.push({
            filename: file,
            size: stats.size,
            modified: stats.mtime,
            type: 'crawler'
          });
        }
      }
    } catch (error) {
      console.log('Nenhum relatório de crawler encontrado');
    }

    // Ler relatórios individuais
    try {
      const individualFiles = await fs.readdir(config.REPORTS.INDIVIDUAL_DIR);
      for (const file of individualFiles) {
        if (file.endsWith('.json')) {
          const stats = await fs.stat(path.join(config.REPORTS.INDIVIDUAL_DIR, file));
          individualReports.push({
            filename: file,
            size: stats.size,
            modified: stats.mtime,
            type: 'individual'
          });
        }
      }
    } catch (error) {
      console.log('Nenhum relatório individual encontrado');
    }

    res.json({
      crawlerReports,
      individualReports,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Erro ao carregar relatórios:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Rota para teste individual
app.post('/api/test-site', async (req, res) => {
  try {
    const { url } = req.body;
    
    if (!url) {
      return res.status(400).json({ error: 'URL é obrigatória' });
    }

    // Validar URL
    try {
      new URL(url);
    } catch (error) {
      return res.status(400).json({ error: 'URL inválida' });
    }

    console.log(`🧪 Executando teste individual para: ${url}`);

    // Executar teste usando o script correto
    const testProcess = spawn('node', ['scripts/test-single-site.js', url], {
      stdio: 'pipe'
    });

    let output = '';
    let errorOutput = '';

    testProcess.stdout.on('data', (data) => {
      output += data.toString();
    });

    testProcess.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });

    testProcess.on('close', async (code) => {
      if (code === 0) {
        try {
          // Procurar pelo relatório mais recente
          const files = await fs.readdir(config.REPORTS.INDIVIDUAL_DIR);
          const jsonFiles = files.filter(f => f.endsWith('.json'));
          
          if (jsonFiles.length > 0) {
            // Pegar o arquivo mais recente baseado no timestamp do arquivo
            const latestFile = jsonFiles.sort((a, b) => {
              const aStats = require('fs').statSync(path.join(config.REPORTS.INDIVIDUAL_DIR, a));
              const bStats = require('fs').statSync(path.join(config.REPORTS.INDIVIDUAL_DIR, b));
              return bStats.mtime - aStats.mtime;
            })[0];

            res.json({
              success: true,
              url: url,
              reportFile: latestFile,
              output: output,
              timestamp: new Date().toISOString()
            });
          } else {
            res.json({
              success: true,
              url: url,
              message: 'Teste concluído',
              output: output
            });
          }
        } catch (error) {
          console.error('Erro ao ler relatório:', error);
          res.status(500).json({ error: 'Erro ao processar resultado do teste' });
        }
      } else {
        console.error('Erro no teste:', errorOutput);
        res.status(500).json({ 
          error: 'Erro ao executar teste',
          details: errorOutput || 'Erro desconhecido'
        });
      }
    });

  } catch (error) {
    console.error('Erro no teste individual:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Rota para executar crawler
app.post('/api/crawl-site', async (req, res) => {
  try {
    const { url, maxDepth = 2 } = req.body;
    
    if (!url) {
      return res.status(400).json({ error: 'URL é obrigatória' });
    }

    console.log(`🕷️ Executando crawler para: ${url} (profundidade: ${maxDepth})`);

    // Executar crawler
    const crawlerProcess = spawn('node', ['scripts/crawl-and-audit.js', url, maxDepth.toString()], {
      stdio: 'pipe'
    });

    let output = '';
    crawlerProcess.stdout.on('data', (data) => {
      output += data.toString();
    });

    crawlerProcess.on('close', async (code) => {
      if (code === 0) {
        try {
          // Ler o arquivo nodes.json gerado pelo crawler
          const nodesFile = path.join(__dirname, 'scripts', 'nodes.json');
          let urls = [];
          
          try {
            const nodesContent = await fs.readFile(nodesFile, 'utf8');
            const nodesData = JSON.parse(nodesContent);
            urls = Object.keys(nodesData);
          } catch (error) {
            console.log('Arquivo nodes.json não encontrado');
            urls = [url];
          }

          res.json({
            success: true,
            urlsFound: urls.length,
            urls: urls,
            output: output,
            timestamp: new Date().toISOString()
          });
        } catch (error) {
          console.error('Erro ao processar resultado do crawler:', error);
          res.status(500).json({ error: 'Erro ao processar resultado do crawler' });
        }
      } else {
        res.status(500).json({ 
          error: 'Erro ao executar crawler',
          output: output
        });
      }
    });

  } catch (error) {
    console.error('Erro no crawler:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Rota para executar análise completa
app.post('/api/analyze-all', async (req, res) => {
  try {
    console.log('📊 Executando análise completa de todos os sites...');

    const batchProcess = spawn('node', ['scripts/test-all-sites.js'], {
      stdio: 'pipe'
    });

    let output = '';
    batchProcess.stdout.on('data', (data) => {
      output += data.toString();
    });

    batchProcess.on('close', (code) => {
      if (code === 0) {
        res.json({
          success: true,
          message: 'Análise completa finalizada',
          output: output,
          timestamp: new Date().toISOString()
        });
      } else {
        res.status(500).json({ 
          error: 'Erro na análise completa',
          output: output
        });
      }
    });

  } catch (error) {
    console.error('Erro na análise em lote:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Rota para executar análise avançada
app.post('/api/advanced-analysis', async (req, res) => {
  try {
    console.log('🔬 Executando análise avançada...');

    const analysisProcess = spawn('node', ['scripts/advanced-analysis.js'], {
      stdio: 'pipe'
    });

    let output = '';
    analysisProcess.stdout.on('data', (data) => {
      output += data.toString();
    });

    analysisProcess.on('close', (code) => {
      if (code === 0) {
        res.json({
          success: true,
          message: 'Análise avançada finalizada',
          output: output,
          timestamp: new Date().toISOString()
        });
      } else {
        res.status(500).json({ 
          error: 'Erro na análise avançada',
          output: output
        });
      }
    });

  } catch (error) {
    console.error('Erro na análise avançada:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

const port = process.env.PORT || config.SERVER.PORT;
app.listen(port, () => {
  console.log(`🚀 A11y Monitor Backend rodando em http://localhost:${port}`);
  console.log(`📋 Health check: http://localhost:${port}/health`);
  console.log(`📊 API endpoints disponíveis:`);
  console.log(`   POST /api/test-site - Testar site individual`);
  console.log(`   POST /api/crawl-site - Executar crawler`);
  console.log(`   POST /api/analyze-all - Análise completa`);
  console.log(`   POST /api/advanced-analysis - Análise avançada`);
  console.log(`   GET  /api/reports - Listar relatórios`);
  console.log(`   GET  /api/download/individual/:filename - Download relatório individual`);
  console.log(`   GET  /api/download/crawler/:filename - Download relatório crawler`);
});
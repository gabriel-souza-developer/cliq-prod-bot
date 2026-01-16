# 04 - Implementação em Node.js

Este documento contém a implementação prática do fluxo OAuth com código funcional.

---

## Estrutura do Projeto

```
cliq-productivity-bot/
├── src/
│   ├── config/
│   │   └── oauth.js          # Configurações OAuth
│   ├── services/
│   │   ├── zoho.service.js   # Integração Zoho
│   │   └── sheets.service.js # Leitura Google Sheets
│   ├── utils/
│   │   └── token-manager.js  # Gerenciamento de tokens
│   └── app.js                # Servidor principal
├── .env                      # Variáveis de ambiente
├── .gitignore
├── package.json
├── tokens.json               # Armazena tokens (não versionar!)
└── README.md
```

---

## Passo 1: Inicializar Projeto

### Criar estrutura

```bash
mkdir cliq-productivity-bot
cd cliq-productivity-bot
npm init -y
```

### Instalar dependências

```bash
npm install express axios dotenv
npm install --save-dev nodemon
```

### Criar .gitignore

```
node_modules/
.env
tokens.json
*.log
```

---

## Passo 2: Configurar Variáveis de Ambiente

Criar arquivo `.env`:

```bash
# Zoho OAuth
ZOHO_CLIENT_ID=seu_client_id_aqui
ZOHO_CLIENT_SECRET=seu_client_secret_aqui
ZOHO_REDIRECT_URI=http://SEU_IP:3000/auth/callback
ZOHO_SCOPE=ZohoCliq.Bot.ALL

# Servidor
PORT=3000

# Google Sheets (configurar depois)
GOOGLE_SPREADSHEET_ID=
```

---

## Passo 3: Implementar OAuth Config

Criar `src/config/oauth.js`:

```javascript
require('dotenv').config();

module.exports = {
    zoho: {
        clientId: process.env.ZOHO_CLIENT_ID,
        clientSecret: process.env.ZOHO_CLIENT_SECRET,
        redirectUri: process.env.ZOHO_REDIRECT_URI,
        scope: process.env.ZOHO_SCOPE,
        authUrl: 'https://accounts.zoho.com/oauth/v2/auth',
        tokenUrl: 'https://accounts.zoho.com/oauth/v2/token',
        apiDomain: 'https://cliq.zoho.com'
    },
    server: {
        port: process.env.PORT || 3000
    }
};
```

---

## Passo 4: Implementar Gerenciador de Tokens

Criar `src/utils/token-manager.js`:

```javascript
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const config = require('../config/oauth');

const TOKEN_FILE = path.join(__dirname, '../../tokens.json');

class TokenManager {
    constructor() {
        this.tokens = this.loadTokens();
    }

    // Carregar tokens do arquivo
    loadTokens() {
        try {
            if (fs.existsSync(TOKEN_FILE)) {
                const data = fs.readFileSync(TOKEN_FILE, 'utf8');
                return JSON.parse(data);
            }
        } catch (error) {
            console.error('Erro ao carregar tokens:', error.message);
        }
        return null;
    }

    // Salvar tokens no arquivo
    saveTokens(tokens) {
        try {
            const data = {
                access_token: tokens.access_token,
                refresh_token: tokens.refresh_token,
                expires_in: tokens.expires_in,
                expires_at: Date.now() + (tokens.expires_in * 1000),
                created_at: Date.now()
            };
            
            fs.writeFileSync(TOKEN_FILE, JSON.stringify(data, null, 2));
            this.tokens = data;
            console.log('Tokens salvos com sucesso');
        } catch (error) {
            console.error('Erro ao salvar tokens:', error.message);
        }
    }

    // Verificar se access token está válido
    isAccessTokenValid() {
        if (!this.tokens || !this.tokens.access_token) {
            return false;
        }
        
        // Verifica se expira em menos de 5 minutos
        const bufferTime = 5 * 60 * 1000; // 5 minutos
        return Date.now() < (this.tokens.expires_at - bufferTime);
    }

    // Obter access token válido (renova se necessário)
    async getValidAccessToken() {
        if (this.isAccessTokenValid()) {
            return this.tokens.access_token;
        }

        if (this.tokens && this.tokens.refresh_token) {
            console.log('Access token expirado. Renovando...');
            return await this.refreshAccessToken();
        }

        throw new Error('Nenhum token disponível. Execute o fluxo OAuth primeiro.');
    }

    // Renovar access token usando refresh token
    async refreshAccessToken() {
        try {
            const params = new URLSearchParams({
                grant_type: 'refresh_token',
                client_id: config.zoho.clientId,
                client_secret: config.zoho.clientSecret,
                refresh_token: this.tokens.refresh_token
            });

            const response = await axios.post(
                config.zoho.tokenUrl,
                params.toString(),
                {
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded'
                    }
                }
            );

            const newTokens = {
                access_token: response.data.access_token,
                refresh_token: this.tokens.refresh_token, // Mantém o mesmo
                expires_in: response.data.expires_in
            };

            this.saveTokens(newTokens);
            console.log('Access token renovado com sucesso');
            
            return newTokens.access_token;
        } catch (error) {
            console.error('Erro ao renovar token:', error.response?.data || error.message);
            throw error;
        }
    }

    // Obter refresh token
    getRefreshToken() {
        return this.tokens?.refresh_token;
    }
}

module.exports = new TokenManager();
```

---

## Passo 5: Implementar Servidor Principal

Criar `src/app.js`:

```javascript
const express = require('express');
const axios = require('axios');
const config = require('./config/oauth');
const tokenManager = require('./utils/token-manager');

const app = express();
app.use(express.json());

// Rota inicial
app.get('/', (req, res) => {
    const hasTokens = tokenManager.tokens !== null;
    
    res.send(`
        <h1>Bot de Produtividade - Zoho Cliq</h1>
        <h2>Status: ${hasTokens ? 'Autorizado' : 'Não autorizado'}</h2>
        <hr>
        <h3>Ações Disponíveis:</h3>
        <ul>
            <li><a href="/auth">1. Iniciar Autorização OAuth</a></li>
            <li><a href="/test-token">2. Testar Access Token</a></li>
            <li><a href="/refresh">3. Renovar Token</a></li>
        </ul>
        <hr>
        <p>Siga a ordem acima para configurar o bot.</p>
    `);
});

// ETAPA 2: Gerar URL de autorização
app.get('/auth', (req, res) => {
    const params = new URLSearchParams({
        client_id: config.zoho.clientId,
        scope: config.zoho.scope,
        redirect_uri: config.zoho.redirectUri,
        response_type: 'code',
        access_type: 'offline',
        prompt: 'consent'
    });

    const authUrl = `${config.zoho.authUrl}?${params.toString()}`;
    
    console.log('URL de autorização gerada');
    console.log('Acesse:', authUrl);
    
    res.send(`
        <h1>Passo 1: Autorizar Aplicação</h1>
        <p>Clique no link abaixo para autorizar:</p>
        <p><a href="${authUrl}" target="_blank" style="font-size: 20px;">
            AUTORIZAR ACESSO AO ZOHO CLIQ
        </a></p>
        <hr>
        <h3>O que vai acontecer:</h3>
        <ol>
            <li>Você será redirecionado para login do Zoho</li>
            <li>Faça login com sua conta</li>
            <li>Autorize as permissões solicitadas</li>
            <li>Será redirecionado de volta automaticamente</li>
        </ol>
    `);
});

// ETAPA 4 e 5: Receber code e trocar por tokens
app.get('/auth/callback', async (req, res) => {
    const code = req.query.code;

    if (!code) {
        return res.status(400).send('Código de autorização não recebido');
    }

    console.log('Código recebido:', code.substring(0, 20) + '...');

    try {
        // Trocar code por tokens
        const params = new URLSearchParams({
            grant_type: 'authorization_code',
            client_id: config.zoho.clientId,
            client_secret: config.zoho.clientSecret,
            code: code,
            redirect_uri: config.zoho.redirectUri
        });

        console.log('Trocando código por tokens...');
        
        const response = await axios.post(
            config.zoho.tokenUrl,
            params.toString(),
            {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            }
        );

        const tokens = response.data;
        tokenManager.saveTokens(tokens);

        console.log('Tokens obtidos com sucesso!');
        console.log('Access Token:', tokens.access_token.substring(0, 30) + '...');
        console.log('Refresh Token:', tokens.refresh_token ? 'Recebido' : 'Não recebido');

        res.send(`
            <h1>Autorização Concluída!</h1>
            <h2>Tokens Recebidos:</h2>
            <ul>
                <li>Access Token: ${tokens.access_token.substring(0, 30)}...</li>
                <li>Refresh Token: ${tokens.refresh_token ? 'Recebido' : 'Não disponível'}</li>
                <li>Expira em: ${tokens.expires_in} segundos</li>
            </ul>
            <hr>
            <h3>Próximos Passos:</h3>
            <p><a href="/test-token">Testar Token</a></p>
            <p><a href="/">Voltar ao Início</a></p>
        `);

    } catch (error) {
        console.error('Erro ao obter tokens:', error.response?.data || error.message);
        res.status(500).send(`
            <h1>Erro na Autorização</h1>
            <p>Detalhes: ${error.response?.data?.error || error.message}</p>
            <a href="/auth">Tentar Novamente</a>
        `);
    }
});

// Testar se o token está funcionando
app.get('/test-token', async (req, res) => {
    try {
        const accessToken = await tokenManager.getValidAccessToken();
        
        // Fazer requisição de teste para API do Cliq
        const response = await axios.get(
            `${config.zoho.apiDomain}/api/v2/users`,
            {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                }
            }
        );

        res.send(`
            <h1>Token Válido!</h1>
            <p>Conexão com Zoho Cliq estabelecida com sucesso.</p>
            <h3>Usuários encontrados: ${response.data.data?.length || 0}</h3>
            <a href="/">Voltar</a>
        `);

    } catch (error) {
        console.error('Erro ao testar token:', error.response?.data || error.message);
        res.status(500).send(`
            <h1>Erro ao Testar Token</h1>
            <p>${error.message}</p>
            <a href="/auth">Autorizar Novamente</a>
        `);
    }
});

// Renovar token manualmente
app.get('/refresh', async (req, res) => {
    try {
        const newToken = await tokenManager.refreshAccessToken();
        
        res.send(`
            <h1>Token Renovado!</h1>
            <p>Novo Access Token: ${newToken.substring(0, 30)}...</p>
            <a href="/test-token">Testar Token</a>
        `);
    } catch (error) {
        res.status(500).send(`
            <h1>Erro ao Renovar Token</h1>
            <p>${error.message}</p>
            <a href="/auth">Autorizar Novamente</a>
        `);
    }
});

// Iniciar servidor
const PORT = config.server.port;
app.listen(PORT, () => {
    console.log(`\nServidor rodando na porta ${PORT}`);
    console.log(`Acesse: http://localhost:${PORT}`);
    console.log(`\nPara começar: http://localhost:${PORT}/auth\n`);
});
```

---

## Passo 6: Configurar Scripts no package.json

Editar `package.json`:

```json
{
  "name": "cliq-productivity-bot",
  "version": "1.0.0",
  "main": "src/app.js",
  "scripts": {
    "start": "node src/app.js",
    "dev": "nodemon src/app.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "axios": "^1.4.0",
    "dotenv": "^16.0.3"
  },
  "devDependencies": {
    "nodemon": "^2.0.22"
  }
}
```

---

## Passo 7: Executar o Projeto

### Iniciar servidor

```bash
npm start
```

### Testar o fluxo OAuth

1. Acesse: `http://localhost:3000`
2. Clique em "Iniciar Autorização OAuth"
3. Faça login no Zoho
4. Autorize as permissões
5. Será redirecionado automaticamente
6. Tokens salvos em `tokens.json`

---

## Próximos Passos

Com o OAuth funcionando, você pode:
1. Implementar envio de mensagens no Cliq
2. Integrar com Google Sheets
3. Criar rotinas automatizadas

Consulte o arquivo `05-tokens-gerenciamento.md` para detalhes sobre uso avançado de tokens.
# 05 - Gerenciamento de Tokens

Este documento explica como gerenciar, armazenar e renovar tokens de forma segura e eficiente.

---

## Tipos de Tokens

### Access Token

**Função:** Usado em todas as requisições à API do Zoho Cliq

**Características:**
- Curta duração (geralmente 1 hora)
- Deve ser incluído no header Authorization
- Precisa ser renovado frequentemente
- Formato: `1000.abc123def456...`

**Como usar:**

```javascript
const response = await axios.get(
    'https://cliq.zoho.com/api/v2/users',
    {
        headers: {
            'Authorization': `Bearer ${accessToken}`
        }
    }
);
```

### Refresh Token

**Função:** Usado para gerar novos access tokens

**Características:**
- Longa duração (não expira automaticamente)
- Extremamente sensível
- Só é fornecido uma vez no fluxo OAuth
- Se perdido, precisa refazer autorização completa

**Como usar:**

```javascript
const params = new URLSearchParams({
    grant_type: 'refresh_token',
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET,
    refresh_token: REFRESH_TOKEN
});

const response = await axios.post(
    'https://accounts.zoho.com/oauth/v2/token',
    params.toString()
);

const newAccessToken = response.data.access_token;
```

---

## Armazenamento de Tokens

### Opção 1: Arquivo JSON (Desenvolvimento)

**Vantagens:**
- Simples de implementar
- Fácil de debugar
- Adequado para desenvolvimento

**Desvantagens:**
- Não escala bem
- Segurança limitada
- Não funciona em múltiplas instâncias

**Implementação:**

```javascript
const fs = require('fs');
const path = require('path');

const TOKEN_FILE = path.join(__dirname, 'tokens.json');

function saveTokens(tokens) {
    const data = {
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        expires_at: Date.now() + (tokens.expires_in * 1000)
    };
    
    fs.writeFileSync(TOKEN_FILE, JSON.stringify(data, null, 2));
}

function loadTokens() {
    if (fs.existsSync(TOKEN_FILE)) {
        return JSON.parse(fs.readFileSync(TOKEN_FILE, 'utf8'));
    }
    return null;
}
```

### Opção 2: Variáveis de Ambiente (Produção Simples)

**Vantagens:**
- Mais seguro que arquivo
- Fácil deploy
- Adequado para servidor único

**Desvantagens:**
- Renovação requer restart
- Não persiste após restart
- Não funciona em múltiplas instâncias

**Implementação:**

```bash
# .env
ZOHO_ACCESS_TOKEN=1000.abc123...
ZOHO_REFRESH_TOKEN=1000.xyz789...
```

```javascript
const accessToken = process.env.ZOHO_ACCESS_TOKEN;
const refreshToken = process.env.ZOHO_REFRESH_TOKEN;
```

### Opção 3: Banco de Dados (Produção Escalável)

**Vantagens:**
- Altamente seguro
- Escalável
- Múltiplas instâncias
- Auditoria completa

**Desvantagens:**
- Mais complexo
- Requer infraestrutura adicional

**Exemplo com PostgreSQL:**

```sql
CREATE TABLE oauth_tokens (
    id SERIAL PRIMARY KEY,
    access_token TEXT NOT NULL,
    refresh_token TEXT NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

```javascript
async function saveTokens(tokens) {
    const expiresAt = new Date(Date.now() + tokens.expires_in * 1000);
    
    await db.query(`
        INSERT INTO oauth_tokens (access_token, refresh_token, expires_at)
        VALUES ($1, $2, $3)
        ON CONFLICT (id) DO UPDATE
        SET access_token = $1, refresh_token = $2, expires_at = $3, updated_at = NOW()
    `, [tokens.access_token, tokens.refresh_token, expiresAt]);
}
```

---

## Estratégias de Renovação

### Estratégia 1: Renovação Reativa

Renova apenas quando o token expira.

**Quando usar:** Aplicações com baixo volume de requisições

```javascript
async function getValidToken() {
    const tokens = loadTokens();
    
    if (Date.now() >= tokens.expires_at) {
        return await refreshAccessToken();
    }
    
    return tokens.access_token;
}
```

### Estratégia 2: Renovação Proativa

Renova antes da expiração com margem de segurança.

**Quando usar:** Aplicações críticas, alto volume

```javascript
async function getValidToken() {
    const tokens = loadTokens();
    const bufferTime = 5 * 60 * 1000; // 5 minutos antes
    
    if (Date.now() >= (tokens.expires_at - bufferTime)) {
        return await refreshAccessToken();
    }
    
    return tokens.access_token;
}
```

### Estratégia 3: Renovação Agendada

Renova em intervalos regulares usando cron.

**Quando usar:** Sistemas com requisições frequentes

```javascript
const cron = require('node-cron');

// Renova a cada 50 minutos
cron.schedule('*/50 * * * *', async () => {
    try {
        await refreshAccessToken();
        console.log('Token renovado automaticamente');
    } catch (error) {
        console.error('Erro ao renovar token:', error);
    }
});
```

---

## Implementação Completa de Gerenciador

```javascript
const fs = require('fs');
const path = require('path');
const axios = require('axios');

class TokenManager {
    constructor(config) {
        this.config = config;
        this.tokenFile = path.join(__dirname, '../tokens.json');
        this.tokens = this.loadTokens();
    }

    loadTokens() {
        try {
            if (fs.existsSync(this.tokenFile)) {
                return JSON.parse(fs.readFileSync(this.tokenFile, 'utf8'));
            }
        } catch (error) {
            console.error('Erro ao carregar tokens:', error);
        }
        return null;
    }

    saveTokens(tokens) {
        const data = {
            access_token: tokens.access_token,
            refresh_token: tokens.refresh_token || this.tokens?.refresh_token,
            expires_at: Date.now() + (tokens.expires_in * 1000),
            updated_at: Date.now()
        };
        
        fs.writeFileSync(this.tokenFile, JSON.stringify(data, null, 2));
        this.tokens = data;
    }

    isTokenValid() {
        if (!this.tokens?.access_token) return false;
        
        const bufferTime = 5 * 60 * 1000; // 5 min
        return Date.now() < (this.tokens.expires_at - bufferTime);
    }

    async getValidAccessToken() {
        if (this.isTokenValid()) {
            return this.tokens.access_token;
        }

        if (this.tokens?.refresh_token) {
            return await this.refreshAccessToken();
        }

        throw new Error('Nenhum token disponível. Execute OAuth.');
    }

    async refreshAccessToken() {
        try {
            const params = new URLSearchParams({
                grant_type: 'refresh_token',
                client_id: this.config.clientId,
                client_secret: this.config.clientSecret,
                refresh_token: this.tokens.refresh_token
            });

            const response = await axios.post(
                this.config.tokenUrl,
                params.toString(),
                {
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded'
                    }
                }
            );

            this.saveTokens(response.data);
            console.log('Token renovado:', new Date().toISOString());
            
            return response.data.access_token;
        } catch (error) {
            console.error('Erro ao renovar token:', error.response?.data);
            throw error;
        }
    }

    async makeAuthenticatedRequest(url, options = {}) {
        const accessToken = await this.getValidAccessToken();
        
        return axios({
            ...options,
            url,
            headers: {
                ...options.headers,
                'Authorization': `Bearer ${accessToken}`
            }
        });
    }
}

module.exports = TokenManager;
```

---

## Uso do Gerenciador

```javascript
const TokenManager = require('./token-manager');

const tokenManager = new TokenManager({
    clientId: process.env.ZOHO_CLIENT_ID,
    clientSecret: process.env.ZOHO_CLIENT_SECRET,
    tokenUrl: 'https://accounts.zoho.com/oauth/v2/token'
});

// Fazer requisição autenticada
async function sendMessage(userId, message) {
    try {
        const response = await tokenManager.makeAuthenticatedRequest(
            'https://cliq.zoho.com/api/v2/buddymessage',
            {
                method: 'POST',
                data: {
                    user_id: userId,
                    text: message
                }
            }
        );
        
        return response.data;
    } catch (error) {
        console.error('Erro ao enviar mensagem:', error);
        throw error;
    }
}
```

---

## Boas Práticas

### Segurança

1. **Nunca versione tokens**
   ```bash
   # .gitignore
   tokens.json
   .env
   ```

2. **Criptografe em produção**
   ```javascript
   const crypto = require('crypto');
   
   function encrypt(text) {
       const cipher = crypto.createCipher('aes-256-cbc', SECRET_KEY);
       let encrypted = cipher.update(text, 'utf8', 'hex');
       encrypted += cipher.final('hex');
       return encrypted;
   }
   ```

3. **Use HTTPS em produção**

4. **Implemente rate limiting**

### Monitoramento

1. **Log de renovações**
   ```javascript
   console.log(`[${new Date().toISOString()}] Token renovado`);
   ```

2. **Alertas de falha**
   ```javascript
   if (renewalFailed) {
       sendAlert('Token renewal failed - manual intervention needed');
   }
   ```

3. **Métricas**
   - Número de renovações
   - Tempo de resposta
   - Taxa de falhas

### Performance

1. **Cache em memória**
   ```javascript
   let cachedToken = null;
   let cacheExpiry = 0;
   
   function getToken() {
       if (Date.now() < cacheExpiry) {
           return cachedToken;
       }
       // Buscar do arquivo/banco
   }
   ```

2. **Pool de conexões** para banco de dados

3. **Retry com backoff exponencial**
   ```javascript
   async function refreshWithRetry(maxRetries = 3) {
       for (let i = 0; i < maxRetries; i++) {
           try {
               return await refreshAccessToken();
           } catch (error) {
               if (i === maxRetries - 1) throw error;
               await sleep(Math.pow(2, i) * 1000);
           }
       }
   }
   ```
---

## Próximos Passos

Com tokens gerenciados corretamente, você pode:
1. Implementar envio automático de mensagens
2. Criar rotinas agendadas
3. Integrar com outras APIs

Consulte `06-troubleshooting.md` para problemas comuns.
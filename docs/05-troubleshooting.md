# 06 - Troubleshooting

Guia de resolução de problemas comuns no fluxo OAuth e integração com Zoho Cliq.

---

## Problemas na Autorização

### Erro: "invalid_client"

**Sintoma:**
```json
{
  "error": "invalid_client"
}
```

**Causas possíveis:**
1. Client ID ou Client Secret incorretos
2. Client foi deletado ou desativado no Zoho Console
3. Credenciais não correspondem ao ambiente (sandbox vs produção)

**Solução:**
1. Verificar credenciais no arquivo `.env`
2. Confirmar no Zoho Developer Console que o client existe
3. Gerar novas credenciais se necessário

**Verificação:**
```bash
# Verificar se as variáveis estão carregadas
node -e "require('dotenv').config(); console.log(process.env.ZOHO_CLIENT_ID)"
```

---

### Erro: "redirect_uri_mismatch"

**Sintoma:**
```json
{
  "error": "redirect_uri_mismatch"
}
```

**Causas:**
1. Redirect URI no código diferente da configurada no Zoho
2. Protocolo (http/https) diferente
3. Porta diferente
4. Trailing slash (/) presente em uma e ausente em outra

**Solução:**
1. Verificar configuração no Zoho Console
2. Garantir que URI no código é EXATAMENTE igual

**Exemplo correto:**
```javascript
// No Zoho Console:
http://192.168.1.100:3000/auth/callback

// No código (.env):
ZOHO_REDIRECT_URI=http://192.168.1.100:3000/auth/callback
```

**Atenção:**
- `http://localhost` é diferente de `http://127.0.0.1`
- `http://server:3000/callback` é diferente de `http://server:3000/callback/`

---

### Erro: "invalid_scope"

**Sintoma:**
```json
{
  "error": "invalid_scope"
}
```

**Causas:**
1. Escopo solicitado não existe
2. Escopo não está habilitado para o client
3. Erro de digitação no nome do escopo

**Solução:**
1. Verificar documentação de escopos do Zoho
2. Confirmar escopo correto: `ZohoCliq.Bot.ALL`
3. Verificar se há espaços extras

**Escopos válidos para Cliq:**
```
ZohoCliq.Bot.ALL
ZohoCliq.Channels.READ
ZohoCliq.Channels.CREATE
ZohoCliq.Messages.CREATE
```

---

### Erro: "authorization_code_expired"

**Sintoma:**
```json
{
  "error": "authorization_code_expired"
}
```

**Causa:**
O código de autorização expira em poucos minutos (geralmente 5-10 min)

**Solução:**
1. Refazer o fluxo de autorização
2. Processar o code imediatamente após recebê-lo
3. Não recarregar a página de callback

---

## Problemas com Tokens

### Access Token Expirado

**Sintoma:**
```json
{
  "error": "INVALID_OAUTH_TOKEN",
  "message": "Invalid OAuth access token"
}
```

**Causa:**
Access token expirou (geralmente após 1 hora)

**Solução:**
Renovar usando refresh token

```javascript
async function refreshAccessToken() {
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

    return response.data.access_token;
}
```

---

### Refresh Token Inválido

**Sintoma:**
```json
{
  "error": "invalid_grant"
}
```

**Causas possíveis:**
1. Refresh token foi revogado
2. Refresh token expirou (raro, mas possível)
3. Usuário alterou senha
4. Permissões foram revogadas manualmente

**Solução:**
Refazer fluxo OAuth completo (não há outra opção)

**Prevenção:**
1. Armazenar refresh token de forma segura
2. Fazer backup do refresh token
3. Monitorar logs para detectar revogação

---

### Token Não Renovando Automaticamente

**Sintoma:**
Sistema para de funcionar após 1 hora

**Causa:**
Lógica de renovação não está implementada ou não está funcionando

**Diagnóstico:**
```javascript
// Adicionar logs
console.log('Token expira em:', new Date(expiresAt));
console.log('Tempo atual:', new Date());
console.log('Token válido:', Date.now() < expiresAt);
```

**Solução:**
Implementar verificação antes de cada requisição:

```javascript
async function getValidToken() {
    const bufferTime = 5 * 60 * 1000; // 5 minutos
    
    if (Date.now() >= (tokens.expires_at - bufferTime)) {
        console.log('Renovando token...');
        return await refreshAccessToken();
    }
    
    return tokens.access_token;
}
```

---

## Problemas de Requisição API

### Erro 401: Unauthorized

**Causa:**
Token inválido ou ausente

**Verificação:**
```javascript
// Verificar se token está sendo enviado
console.log('Authorization Header:', 
    request.headers['Authorization']);
```

**Solução:**
```javascript
headers: {
    'Authorization': `Bearer ${accessToken}`,  // Não esquecer "Bearer "
    'Content-Type': 'application/json'
}
```

---

### Erro 403: Forbidden

**Causa:**
Token válido mas sem permissões necessárias

**Solução:**
1. Verificar escopos autorizados
2. Refazer OAuth com escopos corretos
3. Verificar se bot tem permissões no canal/chat

---

### Erro 429: Too Many Requests

**Causa:**
Rate limit excedido

**Solução:**
Implementar retry com backoff:

```javascript
async function requestWithRetry(url, options, maxRetries = 3) {
    for (let i = 0; i < maxRetries; i++) {
        try {
            return await axios(url, options);
        } catch (error) {
            if (error.response?.status === 429 && i < maxRetries - 1) {
                const delay = Math.pow(2, i) * 1000;
                console.log(`Rate limit. Aguardando ${delay}ms...`);
                await sleep(delay);
                continue;
            }
            throw error;
        }
    }
}
```

---

### Erro: ECONNREFUSED

**Sintoma:**
```
Error: connect ECONNREFUSED 127.0.0.1:3000
```

**Causa:**
Servidor não está rodando ou porta está errada

**Solução:**
1. Verificar se servidor está ativo: `netstat -an | grep 3000`
2. Verificar porta no código e na URL
3. Verificar firewall

---

## Problemas de Configuração

### Variáveis de Ambiente Não Carregam

**Sintoma:**
`undefined` ao acessar `process.env.ZOHO_CLIENT_ID`

**Causa:**
Arquivo `.env` não está sendo carregado

**Solução:**
```javascript
// No início do arquivo principal
require('dotenv').config();

// Verificar
console.log('Client ID:', process.env.ZOHO_CLIENT_ID);
```

**Localização do .env:**
Deve estar na raiz do projeto, mesmo nível que `package.json`

---

### Arquivo tokens.json Não Existe

**Sintoma:**
```
Error: ENOENT: no such file or directory
```

**Causa:**
Tentando ler arquivo que ainda não foi criado

**Solução:**
```javascript
function loadTokens() {
    try {
        if (fs.existsSync(TOKEN_FILE)) {
            return JSON.parse(fs.readFileSync(TOKEN_FILE, 'utf8'));
        }
    } catch (error) {
        console.error('Erro ao carregar tokens:', error);
    }
    return null;
}
```

---

## Problemas Específicos do Zoho Cliq

### Bot Não Envia Mensagens

**Verificações:**
1. Bot está ativo no Cliq?
2. Bot tem permissões no canal/chat?
3. User ID está correto?

**Teste manual:**
```bash
curl -X POST https://cliq.zoho.com/api/v2/buddymessage \
  -H "Authorization: Bearer SEU_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "USER_ID",
    "text": "Teste de mensagem"
  }'
```

---

### Erro: "Bot not found"

**Causa:**
Bot não existe ou não está associado ao token

**Solução:**
1. Verificar se bot foi criado no Cliq
2. Confirmar que está usando o token do workspace correto
3. Verificar se bot não foi deletado

---

## Debug Avançado

### Habilitar Logs Detalhados

```javascript
// Adicionar interceptor do axios
axios.interceptors.request.use(request => {
    console.log('Request:', {
        method: request.method,
        url: request.url,
        headers: request.headers,
        data: request.data
    });
    return request;
});

axios.interceptors.response.use(
    response => {
        console.log('Response:', response.status, response.data);
        return response;
    },
    error => {
        console.error('Error:', {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message
        });
        return Promise.reject(error);
    }
);
```

---

### Verificar Conectividade

```javascript
// Testar conexão com Zoho
async function testConnection() {
    try {
        const response = await axios.get(
            'https://accounts.zoho.com/oauth/v2/auth'
        );
        console.log('Conexão OK');
    } catch (error) {
        console.error('Sem conexão com Zoho:', error.message);
    }
}
```

---

## Checklist de Diagnóstico

Ao encontrar problemas, siga esta ordem:

1. [ ] Verificar logs do servidor
2. [ ] Confirmar variáveis de ambiente carregadas
3. [ ] Verificar credenciais no Zoho Console
4. [ ] Testar conectividade de rede
5. [ ] Validar formato das requisições
6. [ ] Verificar tokens (expiração, validade)
7. [ ] Testar com curl/Postman
8. [ ] Revisar documentação da API
9. [ ] Verificar status do serviço Zoho

---

## Recursos Adicionais

**Documentação Oficial:**
- Zoho OAuth: https://www.zoho.com/accounts/protocol/oauth.html
- Zoho Cliq API: https://www.zoho.com/cliq/help/restapi/

**Suporte:**
- Zoho Forums: https://help.zoho.com/portal/en/community
- Stack Overflow: Tag `zoho-cliq`

**Ferramentas:**
- Postman para testar APIs
- curl para requisições manuais
- JWT.io para inspecionar tokens (se forem JWT)
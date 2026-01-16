# 02 - Configuração e Fluxo OAuth (Zoho)

Objetivo: configurar o client no Zoho e obter o primeiro refresh token.

Pré-requisito:
- servidor já rodando
- conceitos do OAuth compreendidos

---

## Visão Geral do Processo

```
ETAPA 1: Criar aplicação no Zoho Console
    ↓
ETAPA 2: Gerar URL de autorização
    ↓
ETAPA 3: Usuário autoriza no navegador
    ↓
ETAPA 4: Receber código temporário
    ↓
ETAPA 5: Trocar código por tokens
    ↓
ETAPA 6: Usar tokens nas requisições à API
```

---

## ETAPA 1: Criar Aplicação no Zoho Developer Console

### Objetivo

Registrar nossa aplicação no Zoho para obter credenciais OAuth (Client ID e Client Secret).

**Importante:** Esta aplicação representa nosso backend Node.js, não o bot em si. O bot já deve ter sido criado previamente no Zoho Cliq.

### Passo 1.1: Acessar o Console

1. Abra seu navegador
2. Acesse: https://api-console.zoho.com/
3. Faça login com sua conta Zoho

### Passo 1.2: Criar um Novo Client

1. No painel principal, clique em **"Add Client"**
2. Selecione o tipo: **"Server-based Applications"**
   - Este tipo é adequado para aplicações que rodam em servidor próprio

### Passo 1.3: Preencher Informações da Aplicação

Configure os seguintes campos:

**Client Name:**
```
CliqBot-Produtividade
```
Pode usar qualquer nome descritivo para identificar sua aplicação.

**Homepage URL:**
```
https://cliq.zoho.com
```
URL principal da aplicação. Como estamos integrando com o Cliq, usamos a URL dele.

**Authorized Redirect URIs:**
```
http://SEU_IP_SERVIDOR:3000/auth/callback
```

**Atenção especial sobre Redirect URI:**
- Substitua `SEU_IP_SERVIDOR` pelo IP real do seu servidor
- Para testes locais: `http://localhost:3000/auth/callback`
- Esta URL é para onde o Zoho redirecionará após autorização
- Deve corresponder EXATAMENTE à URL configurada no código
- Diferenças de maiúscula/minúscula, protocolo (http/https) e trailing slash importam

**Exemplo de preenchimento:**
```
Client Name: CliqBot-Produtividade
Homepage URL: https://cliq.zoho.com
Redirect URI: http://192.168.1.100:3000/auth/callback
```

### Passo 1.4: Confirmar Criação

1. Revise todas as informações
2. Clique em **"Create"** ou **"Save"**
3. Aguarde a confirmação

### Passo 1.5: Obter e Guardar Credenciais

Após criar o client, você verá uma tela com suas credenciais:

**Client ID:**
```
Exemplo: 1000.ABCDEFG123456789
```

**Client Secret:**
```
Exemplo: abc123def456ghi789jkl012mno345pqr678
```

**CRÍTICO:**
- Copie AMBAS as credenciais imediatamente
- O Client Secret só é mostrado uma vez
- Guarde em local seguro
- Nunca compartilhe publicamente
- Nunca versione no Git

### Passo 1.6: Configurar Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto:

```bash
# Credenciais OAuth
ZOHO_CLIENT_ID=seu_client_id_aqui
ZOHO_CLIENT_SECRET=seu_client_secret_aqui
ZOHO_REDIRECT_URI=http://SEU_IP:3000/auth/callback

# Escopo de permissões
ZOHO_SCOPE=ZohoCliq.Bot.ALL

# Configuração do servidor
PORT=3000
```

### Checklist da Etapa 1

Após concluir, você deve ter:

- [ ] Client criado no Zoho Developer Console
- [ ] Client ID copiado e salvo
- [ ] Client Secret copiado e salvo
- [ ] Redirect URI configurada corretamente
- [ ] Arquivo `.env` criado com as credenciais
- [ ] `.env` adicionado ao `.gitignore`

### Status após esta etapa:
- Aplicação registrada no Zoho
- Credenciais obtidas
- Pronto para iniciar o fluxo de autorização

---

## ETAPA 2: Gerar URL de Autorização

### Objetivo

Criar uma URL especial que o usuário acessará para autorizar a aplicação.

### O que acontece

Nosso sistema não começa com tokens. Ele precisa primeiro pedir autorização ao usuário através de uma URL específica do Zoho.

### URL Base

```
https://accounts.zoho.com/oauth/v2/auth
```

### Parâmetros Obrigatórios

A URL precisa incluir os seguintes parâmetros:

| Parâmetro | Valor | Descrição |
|-----------|-------|-----------|
| `client_id` | Seu Client ID | Identifica sua aplicação |
| `scope` | `ZohoCliq.Bot.ALL` | Permissões solicitadas |
| `redirect_uri` | URL do callback | Para onde redirecionar após autorização |
| `response_type` | `code` | Tipo de resposta (sempre code para server-side) |
| `access_type` | `offline` | Necessário para receber refresh token |
| `prompt` | `consent` | Força mostrar tela de permissões |

### Exemplo de URL Completa

```
https://accounts.zoho.com/oauth/v2/auth?client_id=1000.ABCD1234&scope=ZohoCliq.Bot.ALL&redirect_uri=http://192.168.1.100:3000/auth/callback&response_type=code&access_type=offline&prompt=consent
```

### Como Gerar no Código

```javascript
const params = new URLSearchParams({
    client_id: process.env.ZOHO_CLIENT_ID,
    scope: process.env.ZOHO_SCOPE,
    redirect_uri: process.env.ZOHO_REDIRECT_URI,
    response_type: 'code',
    access_type: 'offline',
    prompt: 'consent'
});

const authUrl = `https://accounts.zoho.com/oauth/v2/auth?${params.toString()}`;
console.log('Acesse esta URL:', authUrl);
```

### Status após esta etapa:
- URL de autorização gerada
- Pronta para ser acessada pelo usuário no navegador

---

## ETAPA 3: Consentimento do Usuário

### Objetivo

Usuário acessa a URL e autoriza a aplicação a acessar o Zoho Cliq.

### Fluxo Detalhado

1. **Usuário clica na URL** gerada na Etapa 2
2. **Redirecionado para Zoho Accounts** (página de login)
3. **Faz login** com suas credenciais Zoho (se não estiver logado)
4. **Vê tela de consentimento** mostrando:
   - Nome da aplicação: `CliqBot-Produtividade`
   - Permissões solicitadas: `ZohoCliq.Bot.ALL`
   - Descrição do que a aplicação poderá fazer
5. **Escolhe uma opção:**
   - "Negar" (cancela o processo)
   - "Autorizar" (concede permissões)

### Exemplo de Tela de Consentimento

```
┌─────────────────────────────────────┐
│ Autorizar CliqBot-Produtividade     │
├─────────────────────────────────────┤
│                                     │
│ Esta aplicação deseja:              │
│  • Enviar mensagens no Cliq         │
│  • Interagir com canais             │
│  • Responder usuários               │
│                                     │
│ [Negar]          [Autorizar]        │
└─────────────────────────────────────┘
```

### Importante

- Esta etapa acontece **UMA única vez** por usuário
- Ou quando o refresh token for revogado/expirar
- É a **única interação humana** necessária em todo o fluxo
- Após autorizar, o processo continua automaticamente

### Status após esta etapa:
- Usuário autorizou o acesso
- Zoho vai redirecionar para sua aplicação com um código

---

## ETAPA 4: Receber Código Temporário

### Objetivo

Capturar o código de autorização que o Zoho envia após o usuário autorizar.

### O que acontece

Após o usuário clicar em "Autorizar", o Zoho redireciona o navegador para:

```
http://SEU_IP:3000/auth/callback?code=1000.abc123def456ghi789jkl012
```

### Características do Authorization Code

**Temporário:**
- Expira em poucos minutos (5-10 minutos)
- Deve ser processado imediatamente

**Uso único:**
- Só pode ser usado UMA vez
- Após a troca por tokens, torna-se inválido

**Não serve para API:**
- Não pode ser usado diretamente em requisições
- Precisa ser trocado por tokens (Etapa 5)

**Formato:**
```
1000.abc123def456ghi789jkl012mno345pqr678stu901vwx234
```

### Como Capturar no Código

```javascript
app.get('/auth/callback', async (req, res) => {
    const code = req.query.code;
    
    if (!code) {
        return res.status(400).send('Código não recebido');
    }
    
    console.log('Código recebido:', code.substring(0, 20) + '...');
    
    // Imediatamente processar para Etapa 5
    await trocarCodePorTokens(code);
});
```

### O que seu backend deve fazer

1. Capturar o parâmetro `code` da query string
2. Validar que o código existe
3. **Imediatamente** trocar por tokens (não esperar)
4. Não armazenar o code (é descartável)
5. Não recarregar a página de callback

### Erros Comuns

**Code expirado:**
```json
{
  "error": "authorization_code_expired"
}
```
Solução: Refazer o fluxo desde a Etapa 2.

**Code já usado:**
```json
{
  "error": "invalid_grant"
}
```
Solução: Não pode reusar o code. Refazer o fluxo.

### Status após esta etapa:
- Code recebido e validado
- Pronto para ser trocado por tokens

---

## ETAPA 5: Trocar Code por Tokens

### Objetivo

Enviar o código temporário para o Zoho e receber os tokens de acesso.

### Requisição ao Zoho

**URL:**
```
https://accounts.zoho.com/oauth/v2/token
```

**Método:** POST

**Content-Type:** `application/x-www-form-urlencoded`

**Parâmetros:**

| Parâmetro | Valor | Obrigatório |
|-----------|-------|-------------|
| `grant_type` | `authorization_code` | Sim |
| `client_id` | Seu Client ID | Sim |
| `client_secret` | Seu Client Secret | Sim |
| `code` | Code da Etapa 4 | Sim |
| `redirect_uri` | Mesma URI usada antes | Sim |

### Exemplo de Implementação

```javascript
async function trocarCodePorTokens(code) {
    const params = new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: process.env.ZOHO_CLIENT_ID,
        client_secret: process.env.ZOHO_CLIENT_SECRET,
        code: code,
        redirect_uri: process.env.ZOHO_REDIRECT_URI
    });

    try {
        const response = await axios.post(
            'https://accounts.zoho.com/oauth/v2/token',
            params.toString(),
            {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            }
        );

        const tokens = response.data;
        return tokens;
        
    } catch (error) {
        console.error('Erro ao trocar code por tokens:', error.response?.data);
        throw error;
    }
}
```

### Resposta do Zoho

**Sucesso (200 OK):**
```json
{
  "access_token": "1000.abc123def456ghi789jkl012mno345pqr678",
  "refresh_token": "1000.xyz789ghi012jkl345mno678pqr901stu234",
  "expires_in": 3600,
  "api_domain": "https://www.zohoapis.com",
  "token_type": "Bearer"
}
```

### O que fazer com os tokens

**Access Token:**
- Armazenar em memória ou arquivo
- Usar nas requisições à API
- Renovar quando expirar

**Refresh Token:**
- Armazenar de forma **muito segura**
- Nunca expor publicamente
- Usar para gerar novos access tokens
- É o mais importante - se perder, precisa refazer OAuth

**Expires In:**
- Tempo de vida do access token em segundos (geralmente 3600 = 1 hora)
- Calcular timestamp de expiração: `Date.now() + (expires_in * 1000)`

### Exemplo de Armazenamento

```javascript
function salvarTokens(tokens) {
    const data = {
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        expires_at: Date.now() + (tokens.expires_in * 1000),
        created_at: Date.now()
    };
    
    fs.writeFileSync('tokens.json', JSON.stringify(data, null, 2));
    console.log('Tokens salvos com sucesso');
}
```

### Status após esta etapa:
- Tokens obtidos com sucesso
- Sistema completamente autorizado
- Pronto para fazer chamadas à API do Cliq

---

## ETAPA 6: Usar Tokens nas Requisições

### Objetivo

Utilizar os tokens para fazer requisições autenticadas à API do Zoho Cliq.

### Usar o Access Token

O access token deve ser incluído no header `Authorization` de todas as requisições.

**Formato do Header:**
```
Authorization: Bearer [SEU_ACCESS_TOKEN]
```

**Exemplo de Requisição:**

```javascript
async function enviarMensagem(userId, mensagem) {
    const accessToken = await obterTokenValido();
    
    const response = await axios.post(
        'https://cliq.zoho.com/api/v2/buddymessage',
        {
            user_id: userId,
            text: mensagem
        },
        {
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            }
        }
    );
    
    return response.data;
}
```

### Renovar Access Token

Quando o access token expira (após ~1 hora), use o refresh token para obter um novo.

**URL:**
```
https://accounts.zoho.com/oauth/v2/token
```

**Parâmetros:**

```javascript
const params = new URLSearchParams({
    grant_type: 'refresh_token',
    client_id: process.env.ZOHO_CLIENT_ID,
    client_secret: process.env.ZOHO_CLIENT_SECRET,
    refresh_token: REFRESH_TOKEN_SALVO
});
```

**Resposta:**
```json
{
  "access_token": "1000.novo_token_abc123...",
  "expires_in": 3600,
  "api_domain": "https://www.zohoapis.com",
  "token_type": "Bearer"
}
```

**Observação importante:** O refresh token **NÃO é alterado**. Você continua usando o mesmo refresh token. Apenas o access token é renovado.

### Implementação de Renovação Automática

```javascript
async function obterTokenValido() {
    const tokens = carregarTokens();
    
    // Verificar se está próximo de expirar (5 min de margem)
    const bufferTime = 5 * 60 * 1000;
    const precisaRenovar = Date.now() >= (tokens.expires_at - bufferTime);
    
    if (precisaRenovar) {
        console.log('Token expirando. Renovando...');
        return await renovarAccessToken();
    }
    
    return tokens.access_token;
}

async function renovarAccessToken() {
    const tokens = carregarTokens();
    
    const params = new URLSearchParams({
        grant_type: 'refresh_token',
        client_id: process.env.ZOHO_CLIENT_ID,
        client_secret: process.env.ZOHO_CLIENT_SECRET,
        refresh_token: tokens.refresh_token
    });

    const response = await axios.post(
        'https://accounts.zoho.com/oauth/v2/token',
        params.toString(),
        {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        }
    );

    const novosTokens = {
        access_token: response.data.access_token,
        refresh_token: tokens.refresh_token, // Mantém o mesmo
        expires_at: Date.now() + (response.data.expires_in * 1000)
    };

    salvarTokens(novosTokens);
    console.log('Token renovado com sucesso');
    
    return novosTokens.access_token;
}
```

### Status após esta etapa:
- Sistema totalmente funcional
- Pode enviar mensagens automaticamente
- Renovação automática configurada
- Pronto para uso em produção

---

## Resumo do Fluxo Completo

```
ETAPA 1: Criar app no Zoho Console
   ↓
   Client ID e Secret obtidos
   ↓
ETAPA 2: Gerar URL de autorização
   ↓
   URL com parâmetros OAuth criada
   ↓
ETAPA 3: Usuário autoriza
   ↓
   Permissões concedidas
   ↓
ETAPA 4: Receber code temporário
   ↓
   Code capturado na URL de callback
   ↓
ETAPA 5: Trocar code por tokens
   ↓
   POST para /oauth/v2/token
   Access token + Refresh token recebidos
   ↓
ETAPA 6: Usar tokens
   ↓
   Access token nas requisições
   Refresh token para renovar
   Sistema funcionando automaticamente
```

---

## Pontos Críticos para Lembrar

1. **Redirect URI deve ser EXATA** no Zoho Console e no código
2. **Client Secret nunca deve ser exposto** publicamente
3. **Code expira rápido** - processar imediatamente
4. **Refresh token é crítico** - se perder, refaz tudo
5. **Access token expira em ~1 hora** - implementar renovação
6. **Sempre usar HTTPS em produção**

---

## Próximos Passos

Com OAuth configurado e funcionando:
1. Implementar o código Node.js completo (arquivo 03)
2. Configurar gerenciamento avançado de tokens (arquivo 04)
3. Testar envio de mensagens no Cliq
4. Configurar rotinas automatizadas

## Próximo arquivo

Vá para: `03-implementacao-nodejs.md`
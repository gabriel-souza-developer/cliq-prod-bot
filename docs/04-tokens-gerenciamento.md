# 05 - Gerenciamento de Tokens

Este documento explica como gerenciar, armazenar e renovar tokens de forma segura e eficiente.

---

## Tipos de Tokens

- Access Token: expira rápido
- Refresh Token: usado para gerar novos access tokens

## Access Token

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

## Refresh Token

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

## Armazenamento por fase

1. Arquivo (`tokens.json`) — MVP
2. Banco de dados — escala
3. Secret manager — produção madura

## Boas práticas

- nunca versionar tokens
- nunca logar refresh token
- usar HTTPS em produção


---

## Estratégia recomendada (simples e segura)

Use renovação **proativa**:
- sempre que for chamar a API, verifique se faltam menos de 5 min para expirar
- se faltar, renove antes

Isso evita erro em produção e é fácil de debugar.

---

## Exemplo (funções que você pode adicionar no app depois)

Pseudofluxo:

1) carregar tokens
2) se expirando, renovar
3) retornar access token válido
4) usar na requisição

---

## Onde armazenar tokens (decisão por fase)

1) **Arquivo (`tokens.json`)** — desenvolvimento / MVP  
2) **Banco** — quando tiver mais estabilidade e/ou múltiplas instâncias  
3) **Secret manager** — produção com boas práticas (infra)

Regra prática:
- para iniciar: arquivo é suficiente
- para escalar: banco + criptografia/segredos

---

## Segurança mínima

- `tokens.json` e `.env` no `.gitignore`
- nunca colar refresh token em prints/logs públicos
- usar HTTPS em produção

---

## Próximo arquivo

Se algo der errado no OAuth/tokens, vá para: `05-troubleshooting.md`

# 03 - Implementação em Node.js

Este documento contém a implementação prática do fluxo OAuth com código funcional.

Objetivo: ter 3 rotas simples:
- `/` status
- `/auth` inicia OAuth
- `/auth/callback` recebe `code` e salva tokens

Neste MVP:
- `app.js` fica na raiz (mais simples)
- tokens ficam em `tokens.json` (dev)

---

## Estrutura do Projeto

```
cliq-prod-bot/
├─ app.js
├─ package.json
├─ .env
├─ .gitignore
└─ tokens.json (gerado após OAuth)
```

---

## Instalar dependências

```bash
npm install express axios dotenv
npm install --save-dev nodemon
```

---

## Passo 4: Executar o Projeto

### Iniciar servidor

```bash
npm run dev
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

## Próximo arquivo

Vá para: `04-tokens-gerenciamento.md`
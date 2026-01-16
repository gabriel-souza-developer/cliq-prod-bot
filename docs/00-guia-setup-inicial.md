# Guia Rápido: Primeiros Passos

Guia simplificado para configurar o ambiente e rodar o projeto pela primeira vez.

---

## 1) Verificar Node.js e NPM

Abra o terminal e digite:

```bash
node --version
npm --version
```

**Se aparecerem versões, continue.** Pule para a Parte 2.

**Se der erro:** Precisa instalar.

### Instalar Node.js

1. Acesse: https://nodejs.org/
2. Baixe a versão **LTS** (recomendada)
3. Execute o instalador (aceite as opções padrão)
4. Reinicie o terminal
5. Teste novamente: `node --version`

---

## Parte 2: Conferir package.json

Consulte o arquivo `package.json` e veja se está como o exemplo abaixo:

```json
{
  "name": "cliq-prod-bot",
  "version": "1.0.0",
  "description": "Bot para automatizar envio de mensagens de produtividade no Cliq",
  "main": "app.js",
  "scripts": {
    "start": "node app.js",
    "dev": "nodemon app.js"
  },
  "keywords": ["cliq", "bot", "produtividade"],
  "author": "Gabriel Souza e Letícia Correia",
  "license": "ISC",
  "dependencies": {
    "express": "^4.18.2",
    "axios": "^1.6.0",
    "dotenv": "^16.3.1"
  },
  "devDependencies": {
    "nodemon": "^3.1.11"
  }
}
```

---

## Parte 3: Instalar Dependências

No terminal, dentro da pasta do projeto:

```bash
npm install
```

**Isso vai:**
- Baixar todas as bibliotecas necessárias
- Criar a pasta `node_modules/`
- Criar/atualizar `package-lock.json`

**Aguarde terminar** (pode demorar 1-2 minutos na primeira vez).

---

## Parte 4: Criar Arquivo .env

### O que é

Arquivo que guarda informações sensíveis (senhas, IDs, tokens).

### Como criar

Na raiz do projeto (mesmo lugar do `package.json`), crie um arquivo chamado `.env`

**Conteúdo inicial:**

```bash
# Credenciais Zoho (preencher depois)
ZOHO_CLIENT_ID=seu_client_id_aqui
ZOHO_CLIENT_SECRET=seu_client_secret_aqui
ZOHO_REDIRECT_URI=http://localhost:3000/auth/callback
ZOHO_SCOPE=ZohoCliq.Bot.ALL

# Servidor
PORT=3000
```

**Por enquanto deixe assim.** Vamos preencher as credenciais depois.

---

## Parte 5: Criar .gitignore

Crie um arquivo chamado `.gitignore` na raiz:

**Conteúdo:**

```
node_modules/
.env
tokens.json
*.log
```

**Por quê:** Isso evita versionar arquivos sensíveis ou desnecessários.

---

## Parte 6: Criar app.js Básico

Se você ainda não tem o `app.js`, crie com este conteúdo mínimo para testar:

```javascript
const express = require('express');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
    res.send('<h1>Bot funcionando!</h1><p>Servidor está rodando.</p>');
});


// INICIAR SERVIDOR

app.listen(PORT, () => {
    console.log("╔════════════════════════════════════════╗");
    console.log("║   🚀 SERVIDOR INICIADO COM SUCESSO!   ║");
    console.log("╚════════════════════════════════════════╝");
    console.log("");
    console.log(`📍 URL: http://localhost:${PORT}`);
    console.log(`🔐 OAuth: Configurado`);
    console.log(`✅ Pronto para autenticação!`);
    console.log("");
    console.log("Pressione Ctrl+C para parar o servidor");
    console.log("════════════════════════════════════════");
});
```

---

## Parte 7: Testar

### Modo Desenvolvimento (npm run dev) - RECOMENDADO

```bash
npm run dev
```
Usa `nodemon` - servidor reinicia automaticamente quando você salva alterações.

**Deve aparecer:**
```
╔════════════════════════════════════════╗
║   🚀 SERVIDOR INICIADO COM SUCESSO!   ║
╚════════════════════════════════════════╝

📍 URL: http://localhost:3000
🔐 OAuth: Configurado
✅ Pronto para autenticação!

Pressione Ctrl+C para parar o servidor
════════════════════════════════════════
```

### Abrir no navegador

Acesse: http://localhost:3000

Deve aparecer: "Bot funcionando! Servidor está rodando."

### Parar o servidor

No terminal: `Ctrl + C`

### Dica

Durante o desenvolvimento, **sempre use `npm run dev`** para não precisar reiniciar manualmente o servidor a cada mudança no código.

---

## Checklist

- [ ] Node.js instalado e funcionando
- [ ] `package.json` corrigido com as dependências
- [ ] `npm install` executado
- [ ] Arquivo `.env` criado
- [ ] Arquivo `.gitignore` criado
- [ ] `app.js` criado (mesmo que básico)
- [ ] Servidor testado e funcionando

---

## Próximo Passo

Depois que tudo estiver funcionando, o próximo passo é:

1. Entender como funciona o OAuth 2.0.
2. Configurar credenciais OAuth no Zoho Console.
3. Implementar o fluxo OAuth no código.

## Próximo arquivo

Vá para: `02-configuracao-e-fluxo.md`
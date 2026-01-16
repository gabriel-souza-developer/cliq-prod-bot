# Bot de Produtividade — Zoho Cliq

**Projeto:** Bot para envio automatizado de mensagens de produtividade via Zoho Cliq  
**Tecnologia:** Node.js + OAuth 2.0 (Zoho)  
**Nível:** Iniciante / Intermediário  
**Status:** MVP em desenvolvimento  
**Última atualização:** Janeiro de 2026

---

## Visão Geral

Este projeto tem como objetivo criar um **bot de produtividade** que envia mensagens automáticas no **Zoho Cliq**, informando metas diárias aos usuários.

Nesta fase, o foco é:
- entender OAuth 2.0;
- configurar a autenticação com o Zoho;
- estruturar um backend simples em Node.js;
- garantir um fluxo seguro e estável.

A integração com **Google Sheets ou BI** será adicionada em uma etapa posterior.

---

## Estrutura da Documentação

A documentação foi escrita para ser lida **em ordem**, acompanhando a evolução do projeto passo a passo.

### 00 — Setup Inicial
**Arquivo:** `00-guia-setup-inicial.md`  
**Conteúdo:**
- Instalação de dependências;
- Criação do ambiente;
- Primeiro `app.js` rodando.

### 01 — Conceitos Fundamentais OAuth 2.0
**Arquivo:** `01-conceitos-oauth.md`  
**Conteúdo:**
- O que é OAuth 2.0;
- Por que ele é necessário;
- Quem participa do fluxo;
- O papel dos tokens.

### 02 — Configuração e Fluxo OAuth (Zoho)
**Arquivo:** `02-configuracao-e-fluxo.md`  
**Conteúdo:**
- Criação da aplicação no Zoho Developer Console;
- Configuração do `.env`;
- Entendimento do fluxo de autorização;
- Obtenção dos tokens.

### 03 — Implementação em Node.js (MVP)
**Arquivo:** `03-implementacao-nodejs.md`  
**Conteúdo:**
- Estrutura mínima do projeto;
- Execução do servidor;
- Fluxo OAuth aplicado no `app.js`;
- Geração do arquivo `tokens.json`.

### 04 — Gerenciamento de Tokens
**Arquivo:** `04-tokens-gerenciamento.md`  
**Conteúdo:**
- Diferença entre access token e refresh token;
- Estratégia de renovação;
- Boas práticas de segurança;
- Preparação para uso contínuo.

### 05 — Troubleshooting
**Arquivo:** `05-troubleshooting.md`  
**Conteúdo:**
- Erros comuns de OAuth;
- Problemas com redirect URI;
- Tokens inválidos ou expirados;
- Checklist rápido de diagnóstico.

---

## Arquitetura do Projeto 

```
┌─────────────────────┐
│ Google Sheets ou BI │ (Fonte de dados: metas diárias) │
└────────┬────────────┘
         │
         ↓ Leitura via API
┌─────────────────┐
│ Backend Node.js │ (Processa dados + OAuth)
└────────┬────────┘
         │
         ↓ Envia mensagens
┌─────────────────┐
│  Zoho Cliq API  │ (Entrega para usuários)
└─────────────────┘
```


> Integrações com Google Sheets / BI serão adicionadas em uma próxima fase.

---

## Pré-requisitos

Antes de iniciar, você deve ter:

- Conta Zoho com acesso ao Cliq;
- Bot já criado no Zoho Cliq;
- Node.js instalado (versão LTS recomendada);
- Conhecimento básico de JavaScript;
- Acesso ao Zoho Developer Console.

---

## Como Usar Esta Documentação

### Se você está começando agora
1. Leia `00-guia-setup-inicial.md`;
2. Em seguida, `01-conceitos-oauth.md`;
3. Depois, `02-configuracao-e-fluxo.md`.

### Se você quer ir direto para a prática
1. Garanta que o setup (arquivo 00) esteja OK;
2. Siga `02-configuracao-e-fluxo.md`;
3. Implemente o MVP com `03-implementacao-nodejs.md`.

### Se algo der errado
- Consulte `05-troubleshooting.md`.

---

## Próximos Passos do Projeto

Planejamento natural de evolução:

1. Consolidar o fluxo OAuth;
2. Implementar renovação automática de tokens;
3. Criar serviço de leitura de dados (Sheets / BI);
4. Agendar envio diário de mensagens;
5. Melhorar logs e observabilidade.

---

## Observações Importantes

- Nunca versione `.env` ou `tokens.json`;
- O refresh token é crítico — se perder, será necessário refazer o OAuth;
- Sempre teste em ambiente local antes de produção;
- Este projeto cresce de forma incremental (não tente pular etapas).

---

## Status Atual

- ✔ Servidor Node.js funcional  
- ✔ OAuth conceitualmente documentado  
- ✔ Fluxo de autenticação definido  
- ⬜ Integração com dados (Sheets / BI)  
- ⬜ Envio automático de mensagens  

---

**Este README é o ponto de partida do projeto.  
Siga a documentação na ordem para evitar erros e retrabalho.**

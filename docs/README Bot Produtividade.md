# Bot de Produtividade Zoho Cliq

**Projeto:** Sistema automatizado para envio de metas diárias via Zoho Cliq  
**Tecnologia:** Node.js + Zoho OAuth 2.0  
**Nível:** Iniciante/Intermediário  
**Última atualização:** Janeiro 2026

---

## Índice da Documentação

Esta documentação está organizada em uma sequência lógica, do conceito à implementação:

### 1. Conceitos Fundamentais
**Arquivo:** `01-conceitos-oauth.md`  
**Conteúdo:** O que é OAuth 2.0, por que usamos, papéis envolvidos

### 2. Configuração no Zoho
**Arquivo:** `02-configuracao-zoho.md`  
**Conteúdo:** Passo a passo para criar aplicação no Zoho Developer Console

### 3. Fluxo OAuth Completo
**Arquivo:** `03-fluxo-completo.md`  
**Conteúdo:** As 6 etapas detalhadas do processo de autorização

### 4. Implementação em Node.js
**Arquivo:** `04-implementacao-nodejs.md`  
**Conteúdo:** Código prático, estrutura do projeto, exemplos funcionais

### 5. Gerenciamento de Tokens
**Arquivo:** `05-tokens-gerenciamento.md`  
**Conteúdo:** Como armazenar, usar e renovar tokens de acesso

### 6. Resolução de Problemas
**Arquivo:** `06-troubleshooting.md`  
**Conteúdo:** Erros comuns e suas soluções

---

## Visão Geral do Projeto

### Objetivo
Criar um bot que lê dados de produtividade de uma planilha (Google Sheets/BI) e envia mensagens automáticas diárias para usuários no Zoho Cliq, informando suas metas.

### Arquitetura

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

### Componentes Principais

1. **Servidor Node.js**
   - Gerencia autenticação OAuth
   - Lê dados da planilha
   - Envia mensagens via Cliq API

2. **OAuth 2.0**
   - Autoriza o backend a agir no Cliq
   - Gerencia tokens de acesso
   - Garante segurança

3. **Bot no Cliq**
   - Interface para envio de mensagens
   - Já deve estar criado previamente

---

## Pré-requisitos

Antes de começar, certifique-se de ter:

- Conta Zoho com acesso ao Cliq
- Conta Google (para Google Sheets/BI)
- Node.js instalado (versão 14+)
- Servidor próprio ou VPS
- Bot já criado no Zoho Cliq
- Conhecimento básico de JavaScript

---

## Como Usar Esta Documentação

### Para entender o conceito primeiro:
1. Leia `01-conceitos-oauth.md`
2. Depois `03-fluxo-completo.md`

### Para implementar diretamente:
1. Siga `02-configuracao-zoho.md`
2. Depois `04-implementacao-nodejs.md`
3. Use `05-tokens-gerenciamento.md` como referência

### Para resolver problemas:
- Consulte `06-troubleshooting.md`

---

## Próximos Passos

Recomendamos seguir esta ordem:

1. Ler conceitos básicos de OAuth (arquivo 01)
2. Criar aplicação no Zoho Console (arquivo 02)
3. Entender o fluxo completo (arquivo 03)
4. Implementar o código (arquivo 04)
5. Configurar gerenciamento de tokens (arquivo 05)

---

## Observações Importantes

- Os tokens devem ser armazenados de forma segura
- O refresh token é crítico - se perder, precisa autorizar novamente
- Teste sempre em ambiente de desenvolvimento primeiro
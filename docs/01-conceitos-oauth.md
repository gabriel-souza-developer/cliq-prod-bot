# 01 - Conceitos Fundamentais OAuth 2.0

## O que é OAuth 2.0?

OAuth 2.0 é um protocolo de autorização que permite que uma aplicação acesse recursos de outra aplicação sem compartilhar credenciais (usuário e senha).

### Analogia Prática

Imagine que você precisa que um entregador deixe um pacote dentro da sua casa:

**Método inseguro (sem OAuth):**
- Você dá a chave da sua casa para o entregador
- Ele pode entrar quando quiser
- Você perde controle

**Método seguro (com OAuth):**
- Você dá um código temporário de acesso único
- Ele funciona apenas uma vez
- Expira após o uso
- Você mantém controle total

### No Contexto do Nosso Projeto

OAuth permite que nosso backend Node.js:
- Envie mensagens no Zoho Cliq automaticamente
- Leia dados de usuários
- Interaja com canais
- Faça tudo isso SEM armazenar senhas

---

## Por Que Precisamos de OAuth?

### Sem OAuth

- Não conseguimos chamar a API do Zoho Cliq
- Não podemos enviar mensagens
- O bot fica inoperante
- Risco de segurança ao armazenar credenciais

### Com OAuth

- Sistema totalmente autorizado
- Tokens podem ser revogados a qualquer momento
- Auditoria completa de acessos
- Bot funciona de forma automática e segura

---

## Papéis no OAuth 2.0

O fluxo OAuth envolve 4 entidades principais:

### 1. Resource Owner (Dono do Recurso)
**Quem é:** Você ou o administrador que autoriza o acesso  
**Função:** Proprietário dos dados, concede permissão de acesso

### 2. Client (Cliente)
**Quem é:** Seu backend Node.js  
**Função:** Aplicação que deseja acessar os recursos protegidos

### 3. Authorization Server (Servidor de Autorização)
**Quem é:** Zoho Accounts  
**Função:** Valida identidade e emite tokens de acesso

### 4. Resource Server (Servidor de Recursos)
**Quem é:** Zoho Cliq API  
**Função:** Armazena os dados protegidos (mensagens, usuários, canais)

### Diagrama de Interação

```
┌──────────────────┐
│ Resource Owner   │
│ (Você/Admin)     │
└────────┬─────────┘
         │
         │ 1. Autoriza acesso
         ↓
┌──────────────────┐
│ Authorization    │
│ Server           │
│ (Zoho Accounts)  │
└────────┬─────────┘
         │
         │ 2. Emite tokens
         ↓
┌──────────────────┐
│ Client           │
│ (Backend Node.js)│
└────────┬─────────┘
         │
         │ 3. Usa tokens para acessar
         ↓
┌──────────────────┐
│ Resource Server  │
│ (Zoho Cliq API)  │
└──────────────────┘
```

**Regra importante:** O Node.js NUNCA acessa o Cliq diretamente. Sempre passa pelo Zoho Accounts primeiro para validar os tokens.

---

## Escopos (Scopes)

Escopos definem exatamente o que sua aplicação pode fazer após autorizada.

### Para Nosso Bot

```
ZohoCliq.Bot.ALL
```

Este escopo concede permissões para:
- Enviar mensagens
- Interagir em canais
- Responder usuários
- Executar ações do bot

### Por Que Escopos São Importantes?

- **Princípio do menor privilégio:** Sua aplicação só recebe o mínimo necessário
- **Transparência:** Usuário sabe exatamente o que está autorizando
- **Segurança:** Limita danos em caso de comprometimento

---

## Fluxo Simplificado

Visão geral de como tudo funciona:

```
1. Pedimos autorização ao Zoho
      ↓
2. Zoho pergunta: "Posso deixar esse app acessar o Cliq?"
      ↓
3. Você aceita
      ↓
4. Zoho devolve um CODE temporário
      ↓
5. Nosso sistema troca esse CODE por tokens
      ↓
6. Tokens permitem chamadas à API do Cliq
```

---

## Objetivo Final

OAuth no Zoho permite que nosso backend:
- Autentique uma única vez
- Receba um refresh token de longa duração
- Gere access tokens automaticamente
- Envie mensagens todos os dias
- Funcione sem intervenção humana

**Resumo:** OAuth é o que torna o bot verdadeiramente automático e seguro.
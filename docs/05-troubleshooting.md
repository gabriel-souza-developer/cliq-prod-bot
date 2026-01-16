# 05 -Troubleshooting (OAuth e Cliq)

Objetivo: resolver os erros mais comuns rapidamente.

Ordem de diagnóstico recomendada:
1) conferir `.env`
2) conferir Redirect URI
3) conferir se `tokens.json` existe e tem refresh token
4) conferir logs do servidor
5) testar chamada simples na API

---

## Erro: invalid_client

Causa típica:
- Client ID/Secret errado ou client não existe

Ação:
- revise `.env`
- confira o client no Zoho Console

---

## Erro: redirect_uri_mismatch

Causa típica:
- Redirect URI do console != `.env`

Ação:
- copie e cole exatamente igual nos dois lados

Atenção:
- `localhost` != `127.0.0.1`
- porta diferente quebra
- barra no final quebra

---

## Erro: invalid_scope

Causa típica:
- scope digitado errado

Ação:
- confirme `ZOHO_SCOPE=ZohoCliq.Bot.ALL`

---

## Erro: authorization_code_expired / invalid_grant

Causa típica:
- code expirou ou foi reutilizado

Ação:
- refazer `/auth` e autorizar novamente

---

## Erro: INVALID_OAUTH_TOKEN (401)

Causa:
- access token expirou

Ação:
- implementar renovação usando refresh token (ver `04`)

---

## Refresh token inválido (invalid_grant)

Causa:
- refresh token revogado / perdeu / mudou permissão

Ação:
- refazer OAuth completo (não tem atalho)

---

## Bot não envia mensagem

Checklist rápido:
- bot existe e está ativo no workspace?
- token pertence ao workspace certo?
- endpoint e payload corretos?
- permissões do bot no canal/chat?

---

## Dica de debug

Logue apenas o necessário:
- status HTTP
- mensagem de erro
- nunca logue refresh token inteiro


# Diagrama de Componentes

```mermaid
flowchart LR
    nav[Navegador<br/>HTML + CSS<br/>cookie 'token' JWT]

    subgraph servidor[Servidor Node.js - Express 5]
        mw[Middlewares globais<br/>urlencoded · cookie-parser · static]
        auth[Componente de Autenticação<br/>jsonwebtoken + bcryptjs]
        rt[Roteador<br/>routes/]
        ctl[Controllers]
        ejs[Motor de Views<br/>EJS]
        mdl[Models<br/>Mongoose ODM]
    end

    db[(MongoDB<br/>coleções: usuarios, clientes,<br/>agentes, automoveis, pedidos, contratos)]

    nav -- "HTTP GET/POST<br/>(formulários + cookie)" --> mw
    mw --> auth
    auth --> rt
    rt --> ctl
    ctl --> mdl
    ctl --> ejs
    ejs -- "HTML" --> nav
    mdl -- "driver MongoDB" --> db
```

## Fluxo de uma requisição (exemplo: agente avalia um pedido)

1. O navegador envia `POST /pedidos/:id/avaliar` com o formulário e o **cookie `token`**.
2. `cookie-parser` lê o cookie; `carregarUsuario` valida o JWT com `jwt.verify` e preenche `req.usuario`.
3. A rota aplica `exigirPerfil('agente')`; se for cliente, a resposta é **403**.
4. `pedidoController.avaliar` busca o pedido (Model), confere `podeSerAvaliado()`, grava a avaliação e muda o status.
5. O Mongoose valida e salva no MongoDB.
6. O controller redireciona para a página de detalhe, renderizada pelo EJS.

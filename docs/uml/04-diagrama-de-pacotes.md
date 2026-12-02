# Diagrama de Pacotes

Visão lógica do sistema em camadas MVC. As setas indicam **dependência** (quem usa quem).

```mermaid
flowchart TB
    subgraph src
        subgraph routes["routes (Rotas)"]
            r1[authRoutes]
            r2[clienteRoutes · agenteRoutes · automovelRoutes · pedidoRoutes · contratoRoutes]
        end
        subgraph middlewares["middlewares (Autenticação/Autorização)"]
            m1[auth: carregarUsuario · exigirLogin · exigirPerfil · gerarToken]
        end
        subgraph controllers["controllers (C do MVC)"]
            c1[authController · inicioController]
            c2[clienteController · agenteController · automovelController]
            c3[pedidoController · contratoController]
        end
        subgraph models["models (M do MVC)"]
            mo[Usuario · Cliente · Agente · Automovel · Pedido · ContratoCredito]
        end
        subgraph views["views (V do MVC) - EJS"]
            v[partials · auth · clientes · agentes · automoveis · pedidos · contratos]
        end
        subgraph utils
            u[erros · formatos · formulario]
        end
        subgraph config
            cf[db - conexão MongoDB]
        end
    end

    routes --> middlewares
    routes --> controllers
    controllers --> models
    controllers --> views
    controllers --> utils
    controllers --> middlewares
    models --> mongoose[(Mongoose / MongoDB)]
    config --> mongoose
```

| Pacote | Responsabilidade |
|---|---|
| `routes` | Mapeia URL + método HTTP para a função do controller e aplica os middlewares de permissão. |
| `middlewares` | Lê o JWT do cookie, descobre o usuário e bloqueia acesso por perfil. |
| `controllers` | Recebe a requisição, aplica regras de permissão, chama os models e escolhe a view. |
| `models` | Esquemas do MongoDB, validações e regras de negócio do domínio. |
| `views` | Páginas HTML geradas com EJS. |
| `utils` | Funções auxiliares (formatação, mensagens de erro, leitura de formulários). |
| `config` | Conexão com o banco. |

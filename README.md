---

# 🏷 AlugaCar – Sistema Web de Aluguel de Automóveis 👨💻

> [!NOTE]
> Sistema web para gestão de pedidos de aluguel de automóveis: clientes se cadastram e pedem o aluguel de um carro; agentes (empresas e bancos) fazem a análise financeira e aprovam ou reprovam; bancos podem conceder um contrato de crédito ao pedido.

## 🚧 Status do Projeto

![Node.js](https://img.shields.io/badge/Node.js-24-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![EJS](https://img.shields.io/badge/Views-EJS-B4CA65?style=for-the-badge)
![JWT](https://img.shields.io/badge/Auth-JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![Status](https://img.shields.io/badge/status-protótipo_funcional-blue?style=for-the-badge)

## 📚 Índice
- [Sobre o Projeto](#-sobre-o-projeto)
- [Funcionalidades Principais](#-funcionalidades-principais)
- [Regras de Negócio](#-regras-de-negócio)
- [Status dos Pedidos](#-status-dos-pedidos)
- [Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [Arquitetura](#-arquitetura)
- [Instalação e Execução](#-instalação-e-execução)
  - [Variáveis de Ambiente](#-variáveis-de-ambiente)
  - [Instalação de Dependências](#-instalação-de-dependências)
  - [Inicialização do Banco de Dados](#-inicialização-do-banco-de-dados-mongodb)
  - [Como Executar](#-como-executar-a-aplicação)
- [Estrutura de Pastas](#-estrutura-de-pastas)
- [Modelos UML](#-modelos-uml)
- [Demonstração](#-demonstração)
- [Funcionalidades implementadas e pendências](#-funcionalidades-implementadas-e-pendências)
- [Documentações utilizadas](#-documentações-utilizadas)
- [Autores](#-autores)
- [Licença](#-licença)

## 📝 Sobre o Projeto

Locadoras e bancos precisam analisar a situação financeira de quem pede um carro alugado antes de liberar o contrato. O **AlugaCar** organiza esse fluxo em um único sistema web:

1. O **cliente** se cadastra (com seus vínculos empregatícios e rendimentos) e cria pedidos de aluguel.
2. O **agente** (empresa ou banco) vê os pedidos pendentes, consulta a renda do cliente e registra uma **avaliação financeira** (aprovado/reprovado + justificativa).
3. Se aprovado, o cliente confirma e o pedido vai para **contrato em execução**.
4. Opcionalmente, um **banco** concede um **contrato de crédito** (valor financiado, prazo e juros) ao pedido.

O projeto foi desenvolvido para a disciplina de Desenvolvimento e Integração de Aplicações Web, seguindo arquitetura **MVC** com **Node.js** e **MongoDB**.

## ✨ Funcionalidades Principais

- **Autenticação com JWT:** login com e-mail e senha (hash bcrypt). O token JWT fica em um cookie `httpOnly`.
- **Perfis de acesso:** Cliente e Agente (Empresa ou Banco). Cada rota verifica o perfil.
- **CRUD de clientes:** cadastro com até 3 vínculos empregatícios; o cliente mantém o próprio cadastro e o agente consulta todos (com busca por nome/CPF).
- **CRUD de agentes:** cadastro de empresas e bancos (nome, CNPJ, endereço, telefone, tipo).
- **CRUD de automóveis:** marca, modelo, ano, placa, matrícula e proprietário (cliente, empresa ou banco).
- **Pedidos de aluguel:** o cliente cria, consulta, edita (em análise), cancela e confirma seus pedidos.
- **Histórico de status:** cada mudança de status fica registrada com data e descrição.
- **Avaliação financeira:** o agente registra o parecer e o pedido muda de status automaticamente.
- **Contrato de crédito:** bancos concedem, editam e excluem contratos (com cálculo da parcela estimada).
- **Painel inicial** diferente para cliente e agente.

## 📏 Regras de Negócio

| Regra | Onde está no código |
|---|---|
| Apenas usuários cadastrados usam o sistema | `router.use(exigirLogin)` em `src/routes/index.js` |
| Cliente só cria/edita/consulta/cancela os **próprios** pedidos | `buscarPedidoPermitido` / `buscarPedidoDoCliente` em `pedidoController.js` |
| Pedido cancelado não pode ser aprovado nem entrar em execução | `podeSerAvaliado()` e `podeEntrarEmExecucao()` em `models/Pedido.js` |
| Apenas agentes fazem avaliação financeira | `exigirPerfil('agente')` em `pedidoRoutes.js` |
| A avaliação registra qual agente a fez | `pedido.avaliacao.agente = req.usuario.agenteId` (vem do JWT) |
| Cliente tem no máximo 3 vínculos empregatícios | validador de `empregos` em `models/Cliente.js` |
| Contrato de crédito só é concedido por agente do tipo BANCO | `pre('validate')` em `models/ContratoCredito.js` + `exigirBanco()` no controller |
| Todo automóvel tem proprietário identificado (cliente, empresa ou banco) | `proprietario` obrigatório com `refPath` em `models/Automovel.js` |

Regras adicionais definidas pelo grupo:
- O pedido só pode ser **editado** enquanto está *Em análise*.
- Um pedido tem no máximo **um** contrato de crédito, e só pode recebê-lo se estiver *Aprovado* ou *Contrato em execução*.
- Ao cancelar um pedido com contrato de crédito, o contrato também fica *CANCELADO*.
- Não é possível excluir automóveis usados em pedidos, nem clientes/agentes com histórico ativo.

## 🔄 Status dos Pedidos

| Status | Significado |
|---|---|
| `EM_ANALISE` – Em análise | Pedido criado pelo cliente e aguardando avaliação. |
| `APROVADO` – Aprovado | Aprovado financeiramente por um agente. |
| `REPROVADO` – Reprovado | Recusado na análise financeira. |
| `CANCELADO` – Cancelado | Cancelado pelo cliente. |
| `CONTRATO_EM_EXECUCAO` – Contrato em execução | Pedido aprovado e confirmado pelo cliente. |

Dados mínimos definidos para o **Agente**: nome/razão social, CNPJ (14 dígitos, único), endereço, telefone (opcional) e tipo (`EMPRESA` ou `BANCO`).
Dados do **Contrato de crédito**: pedido, banco, valor financiado, prazo em meses (1 a 120), taxa de juros mensal, situação (`ATIVO`, `QUITADO`, `CANCELADO`) e data de concessão.

## 🛠 Tecnologias Utilizadas

### 💻 Front-end
- **Views renderizadas no servidor:** EJS (Embedded JavaScript Templates)
- **Estilização:** CSS puro (`public/css/estilo.css`)

### 🖥 Back-end
- **Runtime:** Node.js 24
- **Framework:** Express 5
- **Banco de Dados:** MongoDB (local ou MongoDB Atlas)
- **ODM:** Mongoose
- **Autenticação:** jsonwebtoken (JWT) + cookie-parser + bcryptjs (hash de senhas)
- **Configuração:** dotenv

## 🏗 Arquitetura

O sistema segue o padrão **MVC (Model-View-Controller)**:

- **Model** (`src/models`): esquemas do Mongoose com validações e regras de negócio (ex.: `Pedido.podeSerAvaliado()`).
- **View** (`src/views`): páginas EJS que recebem os dados do controller e geram o HTML.
- **Controller** (`src/controllers`): recebe a requisição, verifica permissões, chama os models e escolhe a view.
- **Rotas** (`src/routes`) ligam URL + método HTTP ao controller e aplicam os **middlewares** de autenticação (`src/middlewares/auth.js`).

**Fluxo de uma requisição:**
`Navegador → Express → cookie-parser → carregarUsuario (valida JWT) → rota → exigirPerfil → controller → model (MongoDB) → view EJS → HTML`

**Autenticação (JWT em cookie):**
1. `POST /login`: o servidor confere a senha com `bcrypt.compare` e gera um JWT (`jwt.sign`) com `id`, `nome`, `perfil`, `clienteId`/`agenteId` e `tipoAgente`, válido por 1 dia.
2. O token é enviado no cookie `token` com `httpOnly` (o JavaScript da página não consegue ler) e `sameSite=lax`.
3. A cada requisição, o middleware `carregarUsuario` faz `jwt.verify` com o `JWT_SECRET`; se o token for inválido ou estiver expirado, o cookie é apagado.
4. `POST /logout` apaga o cookie.

Diagramas completos em [`docs/uml`](docs/uml).

## 🔧 Instalação e Execução

### Pré-requisitos
- Node.js 20 ou superior (testado com 24)
- npm
- MongoDB: local (Community Server) **ou** um cluster gratuito no MongoDB Atlas

### 🔑 Variáveis de Ambiente

Copie `.env.example` para `.env` e preencha:

| Variável | Descrição | Exemplo |
|---|---|---|
| `PORT` | Porta do servidor web | `3000` |
| `MONGODB_URI` | String de conexão do MongoDB | `mongodb://127.0.0.1:27017/alugacar` ou `mongodb+srv://usuario:senha@cluster.mongodb.net/alugacar` |
| `JWT_SECRET` | Chave secreta usada para assinar os tokens JWT | um texto longo e aleatório |

### 📦 Instalação de Dependências

```bash
git clone <url-do-repositorio>
cd <pasta-do-projeto>
npm install
```

### 💾 Inicialização do Banco de Dados (MongoDB)

O MongoDB cria o banco e as coleções sozinho na primeira gravação. Para carregar **dados de exemplo**:

```bash
npm run seed
```

> ⚠️ O seed **apaga** os dados atuais das coleções do sistema antes de inserir os exemplos.

Usuários criados pelo seed (senha **`123456`** para todos):

| Perfil | E-mail |
|---|---|
| Cliente | `ana@email.com` |
| Cliente | `bruno@email.com` |
| Agente – Empresa | `locadora@email.com` |
| Agente – Banco | `banco@email.com` |

### ⚡ Como Executar a Aplicação

```bash
npm start      # modo normal
npm run dev    # reinicia sozinho ao salvar arquivos (node --watch)
```

Acesse **http://localhost:3000**.

## 📂 Estrutura de Pastas

```
.
├── server.js                  # ponto de entrada: carrega .env, conecta no Mongo e sobe o servidor
├── package.json
├── .env.example               # modelo das variáveis de ambiente
├── scripts/
│   └── seed.js                # dados de exemplo
├── public/
│   └── css/estilo.css
├── docs/
│   └── uml/                   # casos de uso, histórias, classes, pacotes, componentes
└── src/
    ├── app.js                 # configuração do Express (middlewares, views, rotas, erros)
    ├── config/db.js           # conexão com o MongoDB
    ├── middlewares/auth.js    # JWT: gerar token, ler cookie, exigir login/perfil
    ├── models/                # M - Usuario, Cliente, Agente, Automovel, Pedido, ContratoCredito
    ├── controllers/           # C - regras de cada recurso
    ├── routes/                # URLs -> controllers
    ├── views/                 # V - telas EJS
    └── utils/                 # erros, formatação, leitura de formulários
```

## 📐 Modelos UML

| Diagrama | Arquivo |
|---|---|
| Casos de Uso | [docs/uml/01-casos-de-uso.md](docs/uml/01-casos-de-uso.md) |
| Histórias de Usuário | [docs/uml/02-historias-de-usuario.md](docs/uml/02-historias-de-usuario.md) |
| Classes (+ estados do pedido) | [docs/uml/03-diagrama-de-classes.md](docs/uml/03-diagrama-de-classes.md) |
| Pacotes | [docs/uml/04-diagrama-de-pacotes.md](docs/uml/04-diagrama-de-pacotes.md) |
| Componentes | [docs/uml/05-diagrama-de-componentes.md](docs/uml/05-diagrama-de-componentes.md) |

Os diagramas estão em **Mermaid**, que o GitHub mostra como imagem automaticamente.

**Evolução dos modelos:** a primeira versão dos diagramas está em [docs/uml/historico](docs/uml/historico), e a comparação com a versão final, com o motivo de cada mudança, está em [docs/uml/EVOLUCAO.md](docs/uml/EVOLUCAO.md).

## 🎥 Demonstração

### 🌐 Aplicação Web

Fluxo principal para demonstrar:
1. Entrar como **ana@email.com** → criar um pedido → ver o status *Em análise*.
2. Sair e entrar como **locadora@email.com** → *Pedidos* (pendentes) → abrir o pedido → aprovar com observação.
3. Entrar como **banco@email.com** → abrir o pedido aprovado → *Conceder contrato de crédito*.
4. Voltar como **ana@email.com** → ver o status *Aprovado*, a avaliação e o contrato → *Confirmar e iniciar contrato*.
5. Testar a regra: cancelar um pedido e ver que ele não pode mais ser avaliado.

**Telas do sistema** (dados do `npm run seed`):

| | |
|---|---|
| **Login**<br>![Login](docs/img/01-login.png) | **Início do cliente**<br>![Início do cliente](docs/img/02-inicio-cliente.png) |
| **Automóveis**<br>![Automóveis](docs/img/03-automoveis.png) | **Novo pedido (cliente)**<br>![Novo pedido](docs/img/04-novo-pedido.png) |
| **Pedido criado: Em análise**<br>![Pedido em análise](docs/img/05-pedido-em-analise.png) | **Início do agente**<br>![Início do agente](docs/img/06-inicio-agente.png) |
| **Pedidos pendentes (agente)**<br>![Pedidos pendentes](docs/img/07-pedidos-pendentes.png) | **Avaliação financeira**<br>![Avaliação financeira](docs/img/08-avaliacao-financeira.png) |
| **Pedido aprovado**<br>![Pedido aprovado](docs/img/09-pedido-aprovado.png) | **Contrato de crédito (banco)**<br>![Contrato de crédito](docs/img/10-contrato-credito.png) |
| **Contrato em execução, com avaliação, contrato e histórico**<br>![Contrato em execução](docs/img/11-contrato-em-execucao.png) | **Regra de perfil: cliente tentando listar clientes**<br>![Acesso negado](docs/img/12-acesso-negado.png) |

## ✅ Funcionalidades implementadas e pendências

**Implementado:** autenticação JWT com perfis, CRUD de clientes, agentes, automóveis e contratos de crédito, pedidos (criar, consultar, editar, cancelar, confirmar), avaliação financeira, histórico de status, todas as regras de negócio mínimas e dados de exemplo.

**Limitações conhecidas / decisões:**
- Não existe painel administrativo (opcional no enunciado). O cadastro de clientes e agentes é feito pela própria pessoa, na tela de cadastro.
- O agente consulta clientes, mas não edita nem exclui dados de clientes. Cada cliente mantém o próprio cadastro.
- O sistema não verifica conflito de datas (o mesmo carro em dois pedidos no mesmo período).
- Não há testes automatizados.

## 🔗 Documentações utilizadas

- [Express 5](https://expressjs.com/)
- [Mongoose](https://mongoosejs.com/docs/)
- [EJS](https://ejs.co/)
- [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken)
- [bcryptjs](https://github.com/dcodeIO/bcrypt.js)
- [Mermaid](https://mermaid.js.org/)

## 👥 Autores

| Nome | GitHub |
|---|---|
| Jose Uliana | [@joseulianadev](https://github.com/joseulianadev) |

## 📄 Licença

Projeto acadêmico, distribuído sob a licença MIT.

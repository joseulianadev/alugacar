# Evolução dos modelos UML

Este documento compara o **modelo inicial** (versão 1, em [`historico/`](historico/)) com o **modelo final** (os arquivos `01` a `05` desta pasta) e explica cada mudança.

| Diagrama | Versão 1 (inicial) | Versão final |
|---|---|---|
| Casos de uso | [v1-casos-de-uso.md](historico/v1-casos-de-uso.md) | [01-casos-de-uso.md](01-casos-de-uso.md) |
| Histórias de usuário | (escritas junto com os casos de uso) | [02-historias-de-usuario.md](02-historias-de-usuario.md) |
| Classes | [v1-diagrama-de-classes.md](historico/v1-diagrama-de-classes.md) | [03-diagrama-de-classes.md](03-diagrama-de-classes.md) |
| Pacotes | [v1-diagrama-de-pacotes.md](historico/v1-diagrama-de-pacotes.md) | [04-diagrama-de-pacotes.md](04-diagrama-de-pacotes.md) |
| Componentes | (não existia na versão 1) | [05-diagrama-de-componentes.md](05-diagrama-de-componentes.md) |

## Diagrama de classes

| # | Versão 1 | Versão final | Por que mudou |
|---|---|---|---|
| 1 | `Cliente` e `Agente` **herdavam** de `Usuario` | `Usuario` guarda só o login (e-mail, senha, perfil) e **referencia** um `Cliente` ou um `Agente` | O MongoDB não tem herança de tabelas. Separar o login dos dados de negócio deixa cada coleção com um só formato e mantém a senha isolada dos dados que outros perfis consultam. |
| 2 | Duas listas soltas: `entidadesEmpregadoras[]` e `rendimentos[]` | Subdocumento `Emprego { entidade, rendimento }`, com no máximo 3 itens | Com duas listas, nada garantia que o rendimento da posição 2 era da entidade da posição 2. O subdocumento mantém o par junto, e o limite de 3 virou um validador do Model. |
| 3 | `AvaliacaoFinanceira` era uma classe/coleção separada | `Avaliacao` é um **subdocumento embutido** no `Pedido` | Cada pedido tem no máximo uma avaliação e ela sempre é lida junto com o pedido. Embutir evita uma consulta extra e impede avaliação sem pedido. |
| 4 | `Pedido` tinha só o `status` atual | Ganhou `historico[]` (`HistoricoStatus`) e o método `mudarStatus()` | O enunciado pede que o cliente acompanhe o histórico. Toda troca de status passa a ser registrada automaticamente. |
| 5 | Regras de status ficavam implícitas nos métodos `editar()`, `cancelar()`, `avaliar()` | Métodos de regra no `Pedido`: `podeSerEditado()`, `podeSerCancelado()`, `podeSerAvaliado()`, `podeEntrarEmExecucao()` + **diagrama de estados** | Deixa explícita a regra "pedido cancelado não pode ser aprovado nem executado". A mesma regra é usada no controller (bloqueia) e na view (esconde o botão). |
| 6 | `dataCriacao` declarada à mão | `createdAt` gerado por `timestamps` do Mongoose | Menos código e a data nunca fica vazia. |
| 7 | `Automovel.proprietario` era um texto | Referência polimórfica (`proprietario` + `proprietarioModelo`, via `refPath`) + `proprietarioTipo` (CLIENTE, EMPRESA, BANCO) | O texto não garantia que o proprietário existisse. Agora ele aponta para um Cliente ou Agente real, cumprindo a regra "automóvel com proprietário identificado". |
| 8 | `ContratoCredito` com só `valor` e `prazo` | `valorFinanciado`, `prazoMeses`, `taxaJurosMensal`, `situacao` (ATIVO, QUITADO, CANCELADO), `dataConcessao`, parcela calculada; um contrato por pedido | O enunciado pede a situação do crédito. O Model passou a validar que quem concede é um agente do tipo BANCO. |
| 9 | `Agente.tipo` como texto livre | `tipo` com valores fixos EMPRESA ou BANCO; campo `telefone` | O tipo decide quem pode conceder crédito, então não pode aceitar qualquer valor. |
| 10 | Enumerações não apareciam | Enumerações `Perfil`, `TipoAgente`, `TipoProprietario`, `StatusPedido`, `Parecer`, `SituacaoCredito` | Documentam exatamente os valores aceitos pelo código. |

## Diagrama de casos de uso

| Versão 1 | Versão final | Por que mudou |
|---|---|---|
| Dois atores: Cliente e Agente | Ator **Visitante** (cadastro e login) e **Empresa** e **Banco** como especializações de Agente | Só o banco concede contrato de crédito, então o diagrama precisava diferenciar os dois tipos de agente. |
| Sem casos de manutenção de cadastro | Consultar/editar/excluir o próprio cadastro, consultar clientes, CRUD de automóveis, confirmar pedido aprovado, CRUD de contratos | O enunciado pede CRUD de clientes, automóveis e agentes e o status "Contrato em execução", que precisa de uma ação de confirmação. |

## Diagrama de pacotes

| Versão 1 | Versão final | Por que mudou |
|---|---|---|
| Só View, Controller e Model | Acrescentados `routes`, `middlewares`, `utils` e `config` | Na implementação, autenticação (JWT) e autorização por perfil viraram middlewares reaproveitados por todas as rotas; formatação e tratamento de erros viraram utilitários. |

## Diagrama de componentes

Não existia na versão 1. Foi criado para mostrar as peças em execução: navegador, servidor Express (rotas, middlewares de autenticação, controllers, views EJS) e o MongoDB, com o fluxo do token JWT no cookie.

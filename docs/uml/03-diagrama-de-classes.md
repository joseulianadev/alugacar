# Diagrama de Classes

Cada classe corresponde a um **Model do Mongoose** em `src/models/`.
`Emprego`, `Avaliacao` e `HistoricoStatus` são **sub-documentos** (ficam dentro do documento pai no MongoDB = composição).

```mermaid
classDiagram
    direction LR

    class Usuario {
        +ObjectId _id
        +String email
        +String senha (hash bcrypt)
        +Perfil perfil
        +conferirSenha(senha) Boolean
    }

    class Cliente {
        +ObjectId _id
        +String nome
        +String cpf
        +String rg
        +String endereco
        +String profissao
        +Emprego[] empregos  (máx. 3)
        +rendaTotal() Number
    }

    class Emprego {
        +String entidade
        +Number rendimento
    }

    class Agente {
        +ObjectId _id
        +String nome
        +String cnpj
        +String endereco
        +String telefone
        +TipoAgente tipo
    }

    class Automovel {
        +ObjectId _id
        +String marca
        +String modelo
        +Number ano
        +String placa
        +String matricula
        +TipoProprietario proprietarioTipo
        +ObjectId proprietario
    }

    class Pedido {
        +ObjectId _id
        +Date dataInicio
        +Date dataFim
        +StatusPedido status
        +Date createdAt
        +podeSerEditado() Boolean
        +podeSerCancelado() Boolean
        +podeSerAvaliado() Boolean
        +podeEntrarEmExecucao() Boolean
        +mudarStatus(status, descricao)
    }

    class Avaliacao {
        +Date data
        +Parecer parecer
        +String observacao
    }

    class HistoricoStatus {
        +StatusPedido status
        +Date data
        +String descricao
    }

    class ContratoCredito {
        +ObjectId _id
        +Number valorFinanciado
        +Number prazoMeses
        +Number taxaJurosMensal
        +SituacaoCredito situacao
        +Date dataConcessao
        +valorParcela() Number
    }

    class Perfil {
        <<enumeration>>
        cliente
        agente
    }
    class TipoAgente {
        <<enumeration>>
        EMPRESA
        BANCO
    }
    class TipoProprietario {
        <<enumeration>>
        CLIENTE
        EMPRESA
        BANCO
    }
    class StatusPedido {
        <<enumeration>>
        EM_ANALISE
        APROVADO
        REPROVADO
        CANCELADO
        CONTRATO_EM_EXECUCAO
    }
    class Parecer {
        <<enumeration>>
        APROVADO
        REPROVADO
    }
    class SituacaoCredito {
        <<enumeration>>
        ATIVO
        QUITADO
        CANCELADO
    }

    Usuario "0..1" --> "1" Cliente : acessa como
    Usuario "0..1" --> "1" Agente : acessa como
    Cliente "1" *-- "0..3" Emprego : empregos
    Cliente "1" --> "0..*" Pedido : solicita
    Pedido "0..*" --> "1" Automovel : aluga
    Pedido "0..*" --> "0..1" Agente : analisado por
    Pedido "1" *-- "0..1" Avaliacao
    Pedido "1" *-- "1..*" HistoricoStatus
    Avaliacao "0..*" --> "1" Agente : realizada por
    Pedido "1" -- "0..1" ContratoCredito
    ContratoCredito "0..*" --> "1" Agente : banco (tipo = BANCO)
    Automovel "0..*" --> "1" Cliente : proprietário (ou)
    Automovel "0..*" --> "1" Agente : proprietário (ou)
```

## Restrições (regras de negócio no modelo)

- `Cliente.empregos`: no máximo 3 itens (validador no schema).
- `ContratoCredito.banco`: o agente precisa ter `tipo = BANCO` (hook `pre('validate')`).
- `ContratoCredito.pedido`: único, ou seja, no máximo um contrato por pedido.
- `Automovel.proprietario`: obrigatório; usa `refPath` (pode apontar para `Cliente` ou `Agente`).
- `Pedido.dataFim > Pedido.dataInicio` (hook `pre('validate')`).
- Pedido `CANCELADO` não pode ser avaliado (`podeSerAvaliado`) nem entrar em execução (`podeEntrarEmExecucao`).

## Diagrama de estados do Pedido

```mermaid
stateDiagram-v2
    [*] --> EM_ANALISE : cliente cria
    EM_ANALISE --> EM_ANALISE : cliente edita
    EM_ANALISE --> APROVADO : agente aprova
    EM_ANALISE --> REPROVADO : agente reprova
    EM_ANALISE --> CANCELADO : cliente cancela
    APROVADO --> CONTRATO_EM_EXECUCAO : cliente confirma
    APROVADO --> CANCELADO : cliente cancela
    REPROVADO --> [*]
    CANCELADO --> [*]
    CONTRATO_EM_EXECUCAO --> [*]
```

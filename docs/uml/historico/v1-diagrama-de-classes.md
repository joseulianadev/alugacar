# Diagrama de Classes: versão 1 (modelo inicial)

Primeira versão do modelo, feita a partir do texto do enunciado, antes da implementação.
A versão final está em [`../03-diagrama-de-classes.md`](../03-diagrama-de-classes.md) e as mudanças estão explicadas em [`../EVOLUCAO.md`](../EVOLUCAO.md).

```mermaid
classDiagram
    direction LR

    class Usuario {
        +String nome
        +String email
        +String senha
        +String perfil
        +login()
    }

    class Cliente {
        +String cpf
        +String rg
        +String endereco
        +String profissao
        +String[] entidadesEmpregadoras
        +Number[] rendimentos
    }

    class Agente {
        +String cnpj
        +String endereco
        +String tipo
    }

    class Automovel {
        +String marca
        +String modelo
        +Number ano
        +String placa
        +String matricula
        +String proprietario
    }

    class Pedido {
        +Date dataInicio
        +Date dataFim
        +Date dataCriacao
        +String status
        +criar()
        +editar()
        +cancelar()
    }

    class AvaliacaoFinanceira {
        +Date data
        +String parecer
        +String observacao
        +avaliar()
    }

    class ContratoCredito {
        +Number valor
        +Number prazo
    }

    Usuario <|-- Cliente
    Usuario <|-- Agente
    Cliente "1" --> "*" Pedido : faz
    Pedido "*" --> "1" Automovel : de
    AvaliacaoFinanceira "*" --> "1" Pedido : avalia
    AvaliacaoFinanceira "*" --> "1" Agente : feita por
    ContratoCredito "0..1" --> "1" Pedido : financia
    ContratoCredito "*" --> "1" Agente : concedido por
```

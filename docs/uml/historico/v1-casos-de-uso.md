# Diagrama de Casos de Uso: versão 1 (modelo inicial)

Primeira versão, com apenas os dois perfis citados no enunciado.
A versão final está em [`../01-casos-de-uso.md`](../01-casos-de-uso.md).

```mermaid
flowchart LR
    C((Cliente))
    A((Agente))

    subgraph Sistema de Aluguel
        UC1([Cadastrar-se])
        UC2([Fazer login])
        UC3([Criar pedido])
        UC4([Consultar pedidos])
        UC5([Editar pedido])
        UC6([Cancelar pedido])
        UC7([Consultar pedidos pendentes])
        UC8([Avaliar pedido])
        UC9([Cadastrar automóvel])
        UC10([Conceder contrato de crédito])
    end

    C --- UC1
    C --- UC2
    C --- UC3
    C --- UC4
    C --- UC5
    C --- UC6
    A --- UC2
    A --- UC7
    A --- UC8
    A --- UC9
    A --- UC10
```

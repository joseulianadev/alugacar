# Diagrama de Casos de Uso

Atores: **Cliente**, **Agente** (generalização de **Empresa** e **Banco**) e **Visitante** (não logado).

```mermaid
flowchart LR
    V((Visitante))
    C((Cliente))
    A((Agente))
    B((Banco))
    E((Empresa))

    B -- é um --> A
    E -- é um --> A

    subgraph Sistema AlugaCar
        UC1([Cadastrar-se como cliente])
        UC2([Cadastrar-se como agente])
        UC3([Fazer login / logout])
        UC4([Consultar / editar / excluir o próprio cadastro])
        UC5([Criar pedido de aluguel])
        UC6([Consultar pedidos e status / histórico])
        UC7([Editar pedido em análise])
        UC8([Cancelar pedido])
        UC9([Confirmar pedido aprovado - iniciar contrato])
        UC10([Consultar automóveis])
        UC11([Cadastrar / editar / excluir automóvel])
        UC12([Consultar clientes])
        UC13([Consultar pedidos pendentes])
        UC14([Registrar avaliação financeira])
        UC15([Conceder / editar / excluir contrato de crédito])
        UC16([Consultar agentes])
        UC17([Consultar contratos de crédito])
    end

    V --> UC1
    V --> UC2
    V --> UC3

    C --> UC3
    C --> UC4
    C --> UC5
    C --> UC6
    C --> UC7
    C --> UC8
    C --> UC9
    C --> UC10
    C --> UC16
    C --> UC17

    A --> UC3
    A --> UC4
    A --> UC10
    A --> UC11
    A --> UC12
    A --> UC13
    A --> UC14
    A --> UC16
    A --> UC17
    B --> UC15

    UC14 -. include .-> UC13
    UC15 -. extend .-> UC14
```

## Descrição resumida

| Caso de uso | Ator | Regra principal |
|---|---|---|
| Criar pedido | Cliente | O cliente do pedido vem do token JWT (não do formulário). Status inicial: Em análise. |
| Editar pedido | Cliente | Só o dono, e só enquanto está **Em análise**. |
| Cancelar pedido | Cliente | Só o dono; permitido em **Em análise** ou **Aprovado**. Cancela também o contrato de crédito, se houver. |
| Confirmar pedido | Cliente | Só pedidos **Aprovados** passam para **Contrato em execução**. |
| Registrar avaliação | Agente | Só pedidos **Em análise**. Registra agente, data, parecer e observação. |
| Conceder contrato | Agente do tipo Banco | Só para pedidos Aprovados ou em execução; no máximo um contrato por pedido. |

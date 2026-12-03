# Diagrama de Pacotes: versão 1 (modelo inicial)

Visão lógica inicial: só as três camadas do MVC.
A versão final está em [`../04-diagrama-de-pacotes.md`](../04-diagrama-de-pacotes.md).

```mermaid
flowchart TB
    subgraph views [View]
        V[Páginas HTML]
    end
    subgraph controllers [Controller]
        CT[Controllers]
    end
    subgraph models [Model]
        M[Models]
    end
    DB[(MongoDB)]

    V --> CT
    CT --> M
    M --> DB
```

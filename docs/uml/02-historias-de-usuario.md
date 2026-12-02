# Histórias de Usuário

Formato: **Como** [perfil], **quero** [ação] **para** [objetivo]. Cada história tem critérios de aceitação.

## Cliente

**HU01 – Cadastro de cliente**
Como visitante, quero me cadastrar como cliente informando nome, CPF, RG, endereço, profissão e até 3 vínculos empregatícios, para poder usar o sistema.
- CPF com 11 dígitos e único no sistema.
- No máximo 3 vínculos (entidade + rendimento).
- E-mail único e senha com no mínimo 6 caracteres (guardada com hash bcrypt).

**HU02 – Login**
Como usuário cadastrado, quero entrar com e-mail e senha para acessar as funções do meu perfil.
- Ao logar, o sistema gera um token JWT e o guarda em cookie httpOnly.
- Sem login, qualquer página redireciona para /login.

**HU03 – Manter meu cadastro**
Como cliente, quero consultar, editar e excluir meu cadastro.
- Só posso ver/editar/excluir o **meu** cadastro.
- Não posso excluir a conta com pedidos ativos.

**HU04 – Criar pedido de aluguel**
Como cliente, quero escolher um automóvel e um período para criar um pedido de aluguel.
- A data de fim deve ser depois da data de início.
- O pedido nasce com status **Em análise** e data de criação automática.

**HU05 – Acompanhar meus pedidos**
Como cliente, quero ver a lista dos meus pedidos com o status atualizado e o histórico de cada um.
- Vejo apenas os meus pedidos.
- Cada mudança de status aparece no histórico com data e descrição.

**HU06 – Editar pedido**
Como cliente, quero alterar o automóvel ou o período de um pedido enquanto ele estiver em análise.

**HU07 – Cancelar pedido**
Como cliente, quero cancelar um pedido em análise ou aprovado.
- Pedido cancelado não pode mais ser aprovado nem entrar em execução.

**HU08 – Confirmar pedido aprovado**
Como cliente, quero confirmar um pedido aprovado para iniciar o contrato (status **Contrato em execução**).

## Agente (Empresa ou Banco)

**HU09 – Cadastro de agente**
Como visitante, quero me cadastrar como agente (empresa ou banco) com nome, CNPJ, endereço, telefone e tipo.
- CNPJ com 14 dígitos e único.

**HU10 – Consultar pedidos pendentes**
Como agente, quero ver os pedidos com status **Em análise** para analisá-los.

**HU11 – Avaliar pedido**
Como agente, quero registrar um parecer (aprovado/reprovado) com observação.
- Apenas agentes podem avaliar.
- A avaliação guarda o agente responsável e a data da análise.
- O status do pedido muda para Aprovado ou Reprovado.

**HU12 – Consultar clientes**
Como agente, quero consultar os dados e a renda dos clientes para apoiar a análise financeira.

**HU13 – Manter automóveis**
Como agente, quero cadastrar, editar e excluir automóveis informando marca, modelo, ano, placa, matrícula e proprietário (cliente, empresa ou banco).
- Todo automóvel tem um proprietário identificado.
- Automóvel em pedido não pode ser excluído.

**HU14 – Conceder contrato de crédito**
Como agente do tipo **banco**, quero conceder um contrato de crédito (valor, prazo, juros) para um pedido aprovado.
- Somente bancos concedem crédito.
- Um pedido tem no máximo um contrato.

**HU15 – Manter meu cadastro de agente**
Como agente, quero consultar, editar e excluir meu cadastro.

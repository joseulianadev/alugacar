// Leitura de dados de formulários.

// O formulário de cliente tem 3 linhas de emprego: empregos[0][entidade], empregos[0][rendimento]...
// Com express.urlencoded({ extended: true }) isso chega como um array de objetos.
// Aqui ignoramos as linhas deixadas em branco.
function lerEmpregos(body) {
  const lista = Array.isArray(body.empregos) ? body.empregos : Object.values(body.empregos || {});
  return lista
    .filter((e) => e && String(e.entidade || '').trim() !== '')
    .map((e) => ({ entidade: e.entidade.trim(), rendimento: e.rendimento === '' ? undefined : Number(e.rendimento) }));
}

function lerDadosCliente(body) {
  return {
    nome: body.nome,
    cpf: body.cpf,
    rg: body.rg,
    endereco: body.endereco,
    profissao: body.profissao,
    empregos: lerEmpregos(body),
  };
}

function lerDadosAgente(body) {
  return {
    nome: body.nome,
    cnpj: body.cnpj,
    endereco: body.endereco,
    telefone: body.telefone,
    tipo: body.tipo,
  };
}

module.exports = { lerEmpregos, lerDadosCliente, lerDadosAgente };

// Utilitários de erro.

// Erro de regra de negócio (ex.: "pedido cancelado não pode ser aprovado").
class ErroNegocio extends Error {
  constructor(mensagem, status = 400) {
    super(mensagem);
    this.name = 'ErroNegocio';
    this.status = status;
  }
}

// Transforma erros do Mongoose/MongoDB em uma frase amigável para a tela.
function mensagemErro(erro) {
  if (erro.name === 'ValidationError') {
    return Object.values(erro.errors).map((e) => e.message).join(' ');
  }
  // 11000 = código do MongoDB para valor duplicado em campo "unique".
  if (erro.code === 11000) {
    const campo = Object.keys(erro.keyValue || {})[0] || 'campo';
    return `Já existe um cadastro com esse ${campo}.`;
  }
  if (erro.name === 'ErroNegocio') return erro.message;
  if (erro.name === 'CastError') return 'Valor inválido informado.';
  return 'Ocorreu um erro inesperado.';
}

// Escapa caracteres especiais para usar texto digitado dentro de uma RegExp (busca).
function escaparRegex(texto) {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = { ErroNegocio, mensagemErro, escaparRegex };

// Model Pedido: pedido de aluguel feito por um cliente.
// Aqui também ficam as REGRAS DE NEGÓCIO sobre status (métodos podeSer...).
const mongoose = require('mongoose');

// Todos os status possíveis do pedido.
const STATUS = {
  EM_ANALISE: 'EM_ANALISE',
  APROVADO: 'APROVADO',
  REPROVADO: 'REPROVADO',
  CANCELADO: 'CANCELADO',
  CONTRATO_EM_EXECUCAO: 'CONTRATO_EM_EXECUCAO',
};

// Texto bonito para mostrar na tela.
const ROTULOS = {
  EM_ANALISE: 'Em análise',
  APROVADO: 'Aprovado',
  REPROVADO: 'Reprovado',
  CANCELADO: 'Cancelado',
  CONTRATO_EM_EXECUCAO: 'Contrato em execução',
};

// Avaliação financeira: fica embutida no pedido (cada pedido tem no máximo uma).
const avaliacaoSchema = new mongoose.Schema(
  {
    agente: { type: mongoose.Schema.Types.ObjectId, ref: 'Agente', required: true },
    data: { type: Date, default: Date.now },
    parecer: { type: String, enum: ['APROVADO', 'REPROVADO'], required: [true, 'Informe o parecer.'] },
    observacao: { type: String, required: [true, 'Informe a observação/justificativa.'], trim: true },
  },
  { _id: false }
);

// Histórico: cada mudança de status vira uma linha (para o cliente acompanhar).
const historicoSchema = new mongoose.Schema(
  {
    status: { type: String, enum: Object.values(STATUS) },
    data: { type: Date, default: Date.now },
    descricao: String,
  },
  { _id: false }
);

const pedidoSchema = new mongoose.Schema(
  {
    cliente: { type: mongoose.Schema.Types.ObjectId, ref: 'Cliente', required: true },
    automovel: { type: mongoose.Schema.Types.ObjectId, ref: 'Automovel', required: [true, 'Escolha um automóvel.'] },
    dataInicio: { type: Date, required: [true, 'Informe a data de início.'] },
    dataFim: { type: Date, required: [true, 'Informe a data de fim.'] },
    status: { type: String, enum: Object.values(STATUS), default: STATUS.EM_ANALISE },
    // Agente responsável pela análise (preenchido quando ele avalia).
    agente: { type: mongoose.Schema.Types.ObjectId, ref: 'Agente' },
    avaliacao: avaliacaoSchema,
    historico: [historicoSchema],
  },
  // timestamps cria createdAt (= data de criação do pedido) e updatedAt automaticamente.
  { timestamps: true }
);

// Validação extra: o período precisa fazer sentido.
pedidoSchema.pre('validate', function () {
  if (this.dataInicio && this.dataFim && this.dataFim <= this.dataInicio) {
    this.invalidate('dataFim', 'A data de fim deve ser depois da data de início.');
  }
});

// ---------- Regras de negócio sobre o status ----------

// Cliente só edita enquanto ninguém analisou.
pedidoSchema.methods.podeSerEditado = function () {
  return this.status === STATUS.EM_ANALISE;
};

// Cliente pode cancelar enquanto não está em execução nem já foi finalizado.
pedidoSchema.methods.podeSerCancelado = function () {
  return [STATUS.EM_ANALISE, STATUS.APROVADO].includes(this.status);
};

// Só pedidos em análise podem ser avaliados.
// REGRA: pedido CANCELADO nunca chega aqui, então nunca pode ser aprovado.
pedidoSchema.methods.podeSerAvaliado = function () {
  return this.status === STATUS.EM_ANALISE;
};

// Só pedido APROVADO entra em execução. REGRA: cancelado não pode ir para execução.
pedidoSchema.methods.podeEntrarEmExecucao = function () {
  return this.status === STATUS.APROVADO;
};

// Troca o status e já registra no histórico.
pedidoSchema.methods.mudarStatus = function (novoStatus, descricao) {
  this.status = novoStatus;
  this.historico.push({ status: novoStatus, descricao });
};

pedidoSchema.statics.STATUS = STATUS;
pedidoSchema.statics.ROTULOS = ROTULOS;

module.exports = mongoose.model('Pedido', pedidoSchema);

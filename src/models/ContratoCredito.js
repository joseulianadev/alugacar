// Model ContratoCredito: financiamento (opcional) de um pedido de aluguel.
const mongoose = require('mongoose');

const contratoSchema = new mongoose.Schema(
  {
    // unique: um pedido tem no máximo UM contrato de crédito.
    pedido: { type: mongoose.Schema.Types.ObjectId, ref: 'Pedido', required: true, unique: true },
    banco: { type: mongoose.Schema.Types.ObjectId, ref: 'Agente', required: true },
    valorFinanciado: {
      type: Number,
      required: [true, 'Informe o valor financiado.'],
      min: [1, 'O valor financiado deve ser maior que zero.'],
    },
    prazoMeses: {
      type: Number,
      required: [true, 'Informe o prazo.'],
      min: [1, 'Prazo mínimo de 1 mês.'],
      max: [120, 'Prazo máximo de 120 meses.'],
    },
    taxaJurosMensal: { type: Number, min: [0, 'Taxa inválida.'], default: 0 },
    situacao: { type: String, enum: ['ATIVO', 'QUITADO', 'CANCELADO'], default: 'ATIVO' },
    dataConcessao: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// REGRA DE NEGÓCIO: o contrato só pode ser concedido por um agente do tipo BANCO.
// Fica no Model para valer em QUALQUER lugar que salve um contrato.
contratoSchema.pre('validate', async function () {
  const Agente = mongoose.model('Agente');
  const banco = await Agente.findById(this.banco);
  if (!banco || banco.tipo !== 'BANCO') {
    this.invalidate('banco', 'O contrato de crédito só pode ser concedido por um agente do tipo BANCO.');
  }
});

// Valor aproximado da parcela (juros compostos - tabela Price).
contratoSchema.virtual('valorParcela').get(function () {
  const i = (this.taxaJurosMensal || 0) / 100;
  const n = this.prazoMeses;
  if (!i) return this.valorFinanciado / n;
  return (this.valorFinanciado * i) / (1 - Math.pow(1 + i, -n));
});

module.exports = mongoose.model('ContratoCredito', contratoSchema, 'contratos');

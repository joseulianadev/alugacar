// Model Cliente: pessoa que pede o aluguel de um automóvel.
const mongoose = require('mongoose');

// Sub-documento: cada vínculo empregatício fica DENTRO do documento do cliente
// (no MongoDB isso é natural: um array de objetos dentro do documento).
const empregoSchema = new mongoose.Schema(
  {
    entidade: { type: String, required: [true, 'Informe a entidade empregadora.'], trim: true },
    rendimento: {
      type: Number,
      required: [true, 'Informe o rendimento.'],
      min: [0, 'O rendimento não pode ser negativo.'],
    },
  },
  { _id: false }
);

const clienteSchema = new mongoose.Schema(
  {
    nome: { type: String, required: [true, 'Nome é obrigatório.'], trim: true },
    cpf: {
      type: String,
      required: [true, 'CPF é obrigatório.'],
      unique: true,
      // Guardamos só os números; o "set" limpa pontos e traços antes de salvar.
      set: (v) => String(v || '').replace(/\D/g, ''),
      match: [/^\d{11}$/, 'CPF deve ter 11 dígitos.'],
    },
    rg: { type: String, required: [true, 'RG é obrigatório.'], trim: true },
    endereco: { type: String, required: [true, 'Endereço é obrigatório.'], trim: true },
    profissao: { type: String, required: [true, 'Profissão é obrigatória.'], trim: true },
    empregos: {
      type: [empregoSchema],
      // REGRA DE NEGÓCIO: no máximo 3 vínculos empregador/rendimento.
      validate: {
        validator: (lista) => lista.length <= 3,
        message: 'Um cliente pode ter no máximo 3 vínculos empregatícios.',
      },
    },
  },
  { timestamps: true }
);

// Campo calculado (não é salvo no banco): soma dos rendimentos.
// Útil para o agente na análise financeira.
clienteSchema.virtual('rendaTotal').get(function () {
  return (this.empregos || []).reduce((soma, e) => soma + (e.rendimento || 0), 0);
});

module.exports = mongoose.model('Cliente', clienteSchema);

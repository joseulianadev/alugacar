// Model Agente: empresa ou banco que analisa financeiramente os pedidos.
const mongoose = require('mongoose');

const agenteSchema = new mongoose.Schema(
  {
    nome: { type: String, required: [true, 'Nome é obrigatório.'], trim: true },
    cnpj: {
      type: String,
      required: [true, 'CNPJ é obrigatório.'],
      unique: true,
      set: (v) => String(v || '').replace(/\D/g, ''),
      match: [/^\d{14}$/, 'CNPJ deve ter 14 dígitos.'],
    },
    endereco: { type: String, required: [true, 'Endereço é obrigatório.'], trim: true },
    telefone: { type: String, trim: true },
    // O tipo é importante: só BANCO pode conceder contrato de crédito.
    tipo: {
      type: String,
      enum: { values: ['EMPRESA', 'BANCO'], message: 'Tipo deve ser EMPRESA ou BANCO.' },
      required: [true, 'Tipo é obrigatório.'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Agente', agenteSchema);

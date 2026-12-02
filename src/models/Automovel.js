// Model Automovel.
const mongoose = require('mongoose');

const automovelSchema = new mongoose.Schema(
  {
    marca: { type: String, required: [true, 'Marca é obrigatória.'], trim: true },
    modelo: { type: String, required: [true, 'Modelo é obrigatório.'], trim: true },
    ano: {
      type: Number,
      required: [true, 'Ano é obrigatório.'],
      min: [1950, 'Ano inválido.'],
      max: [new Date().getFullYear() + 1, 'Ano inválido.'],
    },
    placa: {
      type: String,
      required: [true, 'Placa é obrigatória.'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    // Matrícula = identificador do veículo (ex.: RENAVAM).
    matricula: { type: String, required: [true, 'Matrícula é obrigatória.'], unique: true, trim: true },

    // REGRA DE NEGÓCIO: todo automóvel tem um proprietário identificado.
    // O proprietário pode estar em DUAS coleções diferentes (Cliente ou Agente).
    // O "refPath" diz ao Mongoose: "olhe o campo proprietarioModelo para saber em qual coleção buscar".
    proprietarioModelo: { type: String, enum: ['Cliente', 'Agente'], required: true },
    proprietario: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: 'proprietarioModelo',
      required: [true, 'O automóvel precisa de um proprietário.'],
    },
    // Tipo legível do proprietário: CLIENTE, EMPRESA ou BANCO.
    proprietarioTipo: { type: String, enum: ['CLIENTE', 'EMPRESA', 'BANCO'], required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Automovel', automovelSchema, 'automoveis');

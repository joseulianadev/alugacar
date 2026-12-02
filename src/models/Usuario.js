// Model Usuario: guarda os dados de LOGIN (e-mail, senha e perfil).
// Os dados "de negócio" ficam em Cliente ou Agente; o usuário só aponta para um deles.
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const usuarioSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'E-mail é obrigatório.'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    // Nunca guardamos a senha "pura": antes de salvar ela vira um hash (ver pre('save')).
    senha: { type: String, required: [true, 'Senha é obrigatória.'] },
    // O perfil decide o que a pessoa pode fazer no sistema.
    perfil: { type: String, enum: ['cliente', 'agente'], required: true },
    cliente: { type: mongoose.Schema.Types.ObjectId, ref: 'Cliente' },
    agente: { type: mongoose.Schema.Types.ObjectId, ref: 'Agente' },
  },
  { timestamps: true }
);

// Hook (gatilho) que roda ANTES de salvar: gera o hash da senha com bcrypt.
// O "10" é o custo (salt rounds): quanto maior, mais lento para um atacante testar senhas.
usuarioSchema.pre('save', async function () {
  if (this.isModified('senha')) {
    this.senha = await bcrypt.hash(this.senha, 10);
  }
});

// Compara a senha digitada no login com o hash guardado no banco.
usuarioSchema.methods.conferirSenha = function (senhaDigitada) {
  return bcrypt.compare(senhaDigitada, this.senha);
};

module.exports = mongoose.model('Usuario', usuarioSchema);

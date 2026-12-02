// Popula o banco com dados de exemplo:  npm run seed
// ATENÇÃO: apaga os dados atuais das coleções do sistema antes de inserir.
require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const conectarBanco = require('../src/config/db');
const Usuario = require('../src/models/Usuario');
const Cliente = require('../src/models/Cliente');
const Agente = require('../src/models/Agente');
const Automovel = require('../src/models/Automovel');
const Pedido = require('../src/models/Pedido');
const ContratoCredito = require('../src/models/ContratoCredito');

const SENHA = '123456';

// Datas relativas a hoje, para os exemplos sempre fazerem sentido.
function diasAPartirDeHoje(dias) {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + dias);
  return d;
}

async function popular() {
  await conectarBanco();

  await Promise.all([
    Usuario.deleteMany({}), Cliente.deleteMany({}), Agente.deleteMany({}),
    Automovel.deleteMany({}), Pedido.deleteMany({}), ContratoCredito.deleteMany({}),
  ]);
  // Garante que os índices "unique" existam.
  await Promise.all([Usuario, Cliente, Agente, Automovel, ContratoCredito].map((m) => m.syncIndexes()));

  // ---------- Clientes ----------
  const ana = await Cliente.create({
    nome: 'Ana Souza', cpf: '123.456.789-09', rg: 'MG-12.345.678', endereco: 'Rua das Flores, 100 - Belo Horizonte/MG',
    profissao: 'Engenheira',
    empregos: [{ entidade: 'Construtora Alfa', rendimento: 8500 }, { entidade: 'Consultoria Beta', rendimento: 2000 }],
  });
  const bruno = await Cliente.create({
    nome: 'Bruno Lima', cpf: '987.654.321-00', rg: 'MG-98.765.432', endereco: 'Av. Afonso Pena, 2000 - Belo Horizonte/MG',
    profissao: 'Professor',
    empregos: [{ entidade: 'Escola Estadual Central', rendimento: 4200 }],
  });

  // ---------- Agentes ----------
  const locadora = await Agente.create({
    nome: 'Locadora Rápida Ltda', cnpj: '11.222.333/0001-81', endereco: 'Av. do Contorno, 500 - BH/MG',
    telefone: '(31) 3333-0000', tipo: 'EMPRESA',
  });
  const banco = await Agente.create({
    nome: 'Banco Crédito Fácil S.A.', cnpj: '44.555.666/0001-99', endereco: 'Rua da Bahia, 900 - BH/MG',
    telefone: '(31) 4000-1234', tipo: 'BANCO',
  });

  // ---------- Usuários (login) ----------
  // create() um por um para o pre('save') gerar o hash de cada senha.
  await Usuario.create({ email: 'ana@email.com', senha: SENHA, perfil: 'cliente', cliente: ana._id });
  await Usuario.create({ email: 'bruno@email.com', senha: SENHA, perfil: 'cliente', cliente: bruno._id });
  await Usuario.create({ email: 'locadora@email.com', senha: SENHA, perfil: 'agente', agente: locadora._id });
  await Usuario.create({ email: 'banco@email.com', senha: SENHA, perfil: 'agente', agente: banco._id });

  // ---------- Automóveis (proprietários de tipos diferentes) ----------
  const onix = await Automovel.create({
    marca: 'Chevrolet', modelo: 'Onix', ano: 2023, placa: 'ABC1D23', matricula: '00123456789',
    proprietarioModelo: 'Agente', proprietario: locadora._id, proprietarioTipo: 'EMPRESA',
  });
  const corolla = await Automovel.create({
    marca: 'Toyota', modelo: 'Corolla', ano: 2024, placa: 'XYZ9K87', matricula: '00987654321',
    proprietarioModelo: 'Agente', proprietario: banco._id, proprietarioTipo: 'BANCO',
  });
  const gol = await Automovel.create({
    marca: 'Volkswagen', modelo: 'Gol', ano: 2020, placa: 'QWE4R56', matricula: '00555444333',
    proprietarioModelo: 'Cliente', proprietario: bruno._id, proprietarioTipo: 'CLIENTE',
  });

  // ---------- Pedidos em vários status ----------
  const { STATUS } = Pedido;

  const p1 = new Pedido({ cliente: ana._id, automovel: onix._id, dataInicio: diasAPartirDeHoje(5), dataFim: diasAPartirDeHoje(12) });
  p1.historico.push({ status: STATUS.EM_ANALISE, descricao: 'Pedido criado pelo cliente.' });
  await p1.save();

  const p2 = new Pedido({ cliente: ana._id, automovel: corolla._id, dataInicio: diasAPartirDeHoje(10), dataFim: diasAPartirDeHoje(40) });
  p2.historico.push({ status: STATUS.EM_ANALISE, descricao: 'Pedido criado pelo cliente.' });
  p2.agente = banco._id;
  p2.avaliacao = { agente: banco._id, parecer: 'APROVADO', observacao: 'Renda compatível com o valor do aluguel.' };
  p2.mudarStatus(STATUS.APROVADO, `Avaliado por ${banco.nome}: Renda compatível com o valor do aluguel.`);
  await p2.save();
  await ContratoCredito.create({ pedido: p2._id, banco: banco._id, valorFinanciado: 6000, prazoMeses: 12, taxaJurosMensal: 1.5 });

  const p3 = new Pedido({ cliente: bruno._id, automovel: onix._id, dataInicio: diasAPartirDeHoje(3), dataFim: diasAPartirDeHoje(6) });
  p3.historico.push({ status: STATUS.EM_ANALISE, descricao: 'Pedido criado pelo cliente.' });
  p3.agente = locadora._id;
  p3.avaliacao = { agente: locadora._id, parecer: 'REPROVADO', observacao: 'Documentação de renda insuficiente.' };
  p3.mudarStatus(STATUS.REPROVADO, `Avaliado por ${locadora.nome}: Documentação de renda insuficiente.`);
  await p3.save();

  const p4 = new Pedido({ cliente: bruno._id, automovel: corolla._id, dataInicio: diasAPartirDeHoje(20), dataFim: diasAPartirDeHoje(25) });
  p4.historico.push({ status: STATUS.EM_ANALISE, descricao: 'Pedido criado pelo cliente.' });
  p4.mudarStatus(STATUS.CANCELADO, 'Pedido cancelado pelo cliente.');
  await p4.save();

  console.log('\nBanco populado! Logins de exemplo (senha 123456 para todos):');
  console.log('  Cliente: ana@email.com | bruno@email.com');
  console.log('  Agente EMPRESA: locadora@email.com');
  console.log('  Agente BANCO:   banco@email.com\n');
  console.log(`Automóveis: ${[onix, corolla, gol].length} · Pedidos: 4 · Contratos: 1`);
}

popular()
  .catch((erro) => {
    console.error('Erro ao popular:', erro);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());

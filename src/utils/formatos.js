// Funções de formatação usadas nas views (registradas em app.locals no app.js).

// Datas "só dia" (início/fim do aluguel) são salvas em UTC meia-noite,
// por isso formatamos em UTC para não "voltar um dia" no fuso do Brasil.
function formatarData(data) {
  if (!data) return '-';
  return new Date(data).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
}

function formatarDataHora(data) {
  if (!data) return '-';
  return new Date(data).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
}

// Formato aceito pelo <input type="date">: AAAA-MM-DD
function dataParaInput(data) {
  if (!data) return '';
  return new Date(data).toISOString().slice(0, 10);
}

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatarCpf(cpf) {
  return String(cpf || '').replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

function formatarCnpj(cnpj) {
  return String(cnpj || '').replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
}

module.exports = { formatarData, formatarDataHora, dataParaInput, formatarMoeda, formatarCpf, formatarCnpj };

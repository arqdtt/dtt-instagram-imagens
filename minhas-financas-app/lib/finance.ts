// Regras e listas do app (as mesmas do app original).

/** d = despesa, r = receita, i = investimento */
export type Tipo = 'd' | 'r' | 'i';

export type Lancamento = {
  id: string;
  t: Tipo;
  v: number; // valor em reais
  d: string; // data no formato AAAA-MM-DD
  desc: string;
  cat: string;
  pay: string;
  paid: boolean;
  resp: string; // responsável pelo pagamento (só despesas)
};

export type Limites = Record<string, number>;

export const CATS: Record<Tipo, string[]> = {
  d: ['Moradia', 'Contas da casa', 'Mercado', 'Alimentação fora', 'Transporte', 'Saúde', 'Educação', 'Lazer', 'Assinaturas', 'Compras', 'Cartão de crédito', 'Impostos e taxas', 'Outros'],
  r: ['Salário', 'Freelance / extra', 'Rendimentos', 'Resgate de investimento', 'Reembolso', 'Outros'],
  i: ['Reserva de emergência', 'Tesouro Direto', 'CDB / LCI / LCA', 'Ações', 'Fundos imobiliários (FIIs)', 'Fundos de investimento', 'Previdência privada', 'Criptomoedas', 'Poupança', 'Outros'],
};

export const PAYS = ['Pix', 'Cartão de crédito', 'Cartão de débito', 'Dinheiro', 'Boleto', 'Transferência', 'Débito automático'];

export const REPETIR = [1, 2, 3, 4, 5, 6, 10, 12, 18, 24];

export const TIPO_NOME: Record<Tipo, string> = { d: 'Despesa', r: 'Receita', i: 'Investimento' };

// ---------- dinheiro ----------

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const fm = (v: number) => brl.format(v || 0);

/** Lê "1.234,56", "1234.56" ou "R$ 50" e devolve o número (ou NaN). */
export function parseValor(s: string): number {
  let t = String(s).trim().replace(/[R$\s]/g, '');
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  const n = parseFloat(t);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN;
}

export const valorParaCampo = (v: number) => v.toFixed(2).replace('.', ',');

// ---------- datas ----------

const pad = (n: number) => String(n).padStart(2, '0');

export const isoDe = (dt: Date) => `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
export const hoje = () => isoDe(new Date());
export const dataDeIso = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

/** Soma k meses a "AAAA-MM". */
export function addMes(ym: string, k: number): string {
  let [y, m] = ym.split('-').map(Number);
  m += k;
  y += Math.floor((m - 1) / 12);
  m = (((m - 1) % 12) + 12) % 12 + 1;
  return `${y}-${pad(m)}`;
}

/** Mesma data k meses depois (dia 31 vira o último dia do mês, se precisar). */
export function moverData(d: string, k: number): string {
  const ym = addMes(d.slice(0, 7), k);
  const [y, m] = ym.split('-').map(Number);
  const ultimo = new Date(y, m, 0).getDate();
  return `${ym}-${pad(Math.min(Number(d.slice(8)), ultimo))}`;
}

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

export function nomeMes(ym: string, curto = false): string {
  const [y, m] = ym.split('-').map(Number);
  const nome = MESES[m - 1];
  return curto ? nome.slice(0, 3) : `${nome[0].toUpperCase()}${nome.slice(1)} de ${y}`;
}

export const diaSemana = (iso: string) => SEMANA[dataDeIso(iso).getDay()];
export const dataBR = (iso: string) => iso.split('-').reverse().join('/');

export const novoId = () => 'tx_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// ---------- contas ----------

export const doMes = (tx: Lancamento[], ym: string) =>
  tx
    .filter((t) => t.d && t.d.startsWith(ym))
    .sort((a, b) => b.d.localeCompare(a.d) || (a.t > b.t ? -1 : 1));

export function resumo(tx: Lancamento[], ym: string) {
  let rec = 0, desp = 0, pend = 0, inv = 0;
  for (const t of doMes(tx, ym)) {
    if (t.t === 'r') rec += t.v;
    else if (t.t === 'i') inv += t.v;
    else {
      desp += t.v;
      if (!t.paid) pend += t.v;
    }
  }
  let acumulado = 0, totalInvestido = 0;
  for (const t of tx) {
    if (t.d && t.d.slice(0, 7) <= ym) {
      acumulado += t.t === 'r' ? t.v : -t.v;
      if (t.t === 'i') totalInvestido += t.v;
    }
  }
  return { rec, desp, pend, inv, saldo: rec - desp - inv, acumulado, totalInvestido };
}

export const rotuloPendente = (t: Tipo) => (t === 'r' ? 'a receber' : t === 'i' ? 'a aplicar' : 'a pagar');

/** Extrato do mês em CSV (abre no Excel / Google Planilhas). */
export function csvDoMes(tx: Lancamento[], ym: string): string {
  const linhas = [['Data', 'Tipo', 'Descrição', 'Categoria', 'Forma', 'Responsável', 'Valor', 'Situação']].concat(
    doMes(tx, ym).map((t) => [
      dataBR(t.d),
      TIPO_NOME[t.t],
      t.desc,
      t.cat,
      t.pay,
      t.resp || '',
      (t.t === 'r' ? t.v : -t.v).toFixed(2).replace('.', ','),
      t.paid ? 'Pago' : 'Pendente',
    ]),
  );
  return linhas.map((l) => l.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(';')).join('\n');
}

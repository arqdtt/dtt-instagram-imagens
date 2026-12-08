import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Barra, Chip, SeletorMes, T, Titulo, useCores } from '@/components/ui';
import { CATS, addMes, doMes, fm, nomeMes, parseValor, valorParaCampo } from '@/lib/finance';
import { useFinance } from '@/lib/store';

export default function Relatorios() {
  const { tx, mes, limites, setLimite } = useFinance();
  const c = useCores();
  const [editarLimites, setEditarLimites] = useState(false);
  const doMesAtual = doMes(tx, mes);

  // Gastos por categoria
  const gasto: Record<string, number> = {};
  for (const t of doMesAtual) if (t.t === 'd') gasto[t.cat] = (gasto[t.cat] || 0) + t.v;
  const cats = editarLimites ? CATS.d : [...new Set([...Object.keys(gasto), ...Object.keys(limites)])].sort((a, b) => (gasto[b] || 0) - (gasto[a] || 0));
  const maxCat = Math.max(1, ...cats.map((k) => Math.max(gasto[k] || 0, limites[k] || 0)));

  // Por responsável
  const porResp: Record<string, number> = {};
  const faltaResp: Record<string, number> = {};
  for (const t of doMesAtual)
    if (t.t === 'd') {
      const k = t.resp || 'Sem responsável';
      porResp[k] = (porResp[k] || 0) + t.v;
      if (!t.paid) faltaResp[k] = (faltaResp[k] || 0) + t.v;
    }
  const pessoas = Object.keys(porResp).sort((a, b) => porResp[b] - porResp[a]);
  const totalResp = pessoas.reduce((s, k) => s + porResp[k], 0) || 1;

  // Investimentos por tipo (no mês e acumulado até ele)
  const invMes: Record<string, number> = {};
  const invTotal: Record<string, number> = {};
  for (const t of tx)
    if (t.t === 'i' && t.d) {
      if (t.d.slice(0, 7) <= mes) invTotal[t.cat] = (invTotal[t.cat] || 0) + t.v;
      if (t.d.startsWith(mes)) invMes[t.cat] = (invMes[t.cat] || 0) + t.v;
    }
  const tiposInv = Object.keys(invTotal).sort((a, b) => invTotal[b] - invTotal[a]);
  const maxInv = Math.max(1, ...tiposInv.map((k) => invTotal[k]));

  const linha = [s.linha, { borderColor: c.line }];

  return (
    <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={s.pag} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <SeletorMes />

      <Titulo>Últimos 6 meses</Titulo>
      <Grafico />

      <View style={[s.topo, { marginTop: 28 }]}>
        <Titulo style={{ marginBottom: 0, marginTop: 0, flex: 1 }}>Gastos por categoria</Titulo>
        <Chip label={editarLimites ? 'Concluir' : 'Definir limites'} ativo={editarLimites} onPress={() => setEditarLimites(!editarLimites)} />
      </View>
      <T mut style={s.ajuda}>Defina um limite mensal por categoria; a barra fica vermelha quando passar.</T>
      {cats.length === 0 ? (
        <T mut style={s.vazio}>Sem despesas neste mês.</T>
      ) : (
        cats.map((k) => {
          const g = gasto[k] || 0;
          const lim = limites[k];
          const pct = lim ? (g / lim) * 100 : (g / maxCat) * 100;
          return (
            <View key={k} style={linha}>
              <View style={s.rotulos}>
                <T style={{ flex: 1, fontSize: 15 }}>{k}</T>
                {editarLimites ? (
                  <TextInput
                    defaultValue={lim ? valorParaCampo(lim) : ''}
                    placeholder="sem limite"
                    placeholderTextColor={c.mut}
                    keyboardType="decimal-pad"
                    accessibilityLabel={`Limite ${k}`}
                    onChangeText={(texto) => {
                      const v = parseValor(texto);
                      setLimite(k, v > 0 ? v : null);
                    }}
                    style={[s.limite, { borderColor: c.line, color: c.ink }]}
                  />
                ) : (
                  <T mut style={{ fontSize: 15 }}>
                    {fm(g)}
                    {lim ? ` de ${fm(lim)}` : ''}
                  </T>
                )}
              </View>
              <Barra pct={pct} cor={lim && g > lim ? c.red : c.ink} />
            </View>
          );
        })
      )}

      <Titulo style={{ marginTop: 28 }}>Despesas por responsável</Titulo>
      <T mut style={s.ajuda}>Quanto cada pessoa paga neste mês, e quanto ainda falta.</T>
      {pessoas.length === 0 ? (
        <T mut style={s.vazio}>Sem despesas neste mês.</T>
      ) : (
        pessoas.map((k) => (
          <View key={k} style={linha}>
            <View style={s.rotulos}>
              <T style={{ flex: 1, fontSize: 15 }}>
                {k} <T mut style={{ fontSize: 15 }}>{Math.round((porResp[k] / totalResp) * 100)}%</T>
              </T>
              <T mut style={{ fontSize: 15 }}>
                {fm(porResp[k])}
                {faltaResp[k] ? <T style={{ color: c.red, fontSize: 15 }}> · falta {fm(faltaResp[k])}</T> : null}
              </T>
            </View>
            <Barra pct={(porResp[k] / totalResp) * 100} />
          </View>
        ))
      )}

      <Titulo style={{ marginTop: 28 }}>Investimentos por tipo</Titulo>
      <T mut style={s.ajuda}>Aplicado neste mês e o total acumulado até ele.</T>
      {tiposInv.length === 0 ? (
        <T mut style={s.vazio}>Nenhum investimento lançado ainda. Use “Investimento” na aba Lançar.</T>
      ) : (
        tiposInv.map((k) => (
          <View key={k} style={linha}>
            <View style={s.rotulos}>
              <T style={{ flex: 1, fontSize: 15 }}>{k}</T>
              <T mut style={{ fontSize: 15 }}>
                {invMes[k] ? `+${fm(invMes[k])} no mês · ` : ''}
                {fm(invTotal[k])}
              </T>
            </View>
            <Barra pct={(invTotal[k] / maxInv) * 100} cor={c.inv} />
          </View>
        ))
      )}
    </ScrollView>
  );
}

/** Gráfico de barras: receitas, despesas e investimentos dos últimos 6 meses. */
function Grafico() {
  const { tx, mes } = useFinance();
  const c = useCores();
  const meses = [5, 4, 3, 2, 1, 0].map((k) => addMes(mes, -k));
  const dados = meses.map((m) => {
    let r = 0, d = 0, i = 0;
    for (const t of tx)
      if (t.d && t.d.startsWith(m)) {
        if (t.t === 'r') r += t.v;
        else if (t.t === 'i') i += t.v;
        else d += t.v;
      }
    return { m, r, d, i };
  });
  const max = Math.max(1, ...dados.flatMap((x) => [x.r, x.d, x.i]));
  const ALTURA = 180;

  return (
    <View>
      <View style={{ flexDirection: 'row', gap: 16, marginBottom: 10 }}>
        <Legenda cor={c.ink} nome="Receitas" />
        <Legenda cor={c.red} nome="Despesas" />
        <Legenda cor={c.inv} nome="Investimentos" />
      </View>
      <View style={{ flexDirection: 'row', height: ALTURA, alignItems: 'flex-end', borderBottomWidth: 2, borderColor: c.ink }}>
        {dados.map((x) => (
          <View key={x.m} style={{ flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: 2, opacity: x.m === mes ? 1 : 0.75 }}>
            {[
              [x.r, c.ink],
              [x.d, c.red],
              [x.i, c.inv],
            ].map(([v, cor], k) => (
              <View key={k} style={{ width: 10, height: Math.max((Number(v) / max) * (ALTURA - 8), v ? 2 : 0), backgroundColor: String(cor) }} />
            ))}
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', marginTop: 6 }}>
        {dados.map((x) => (
          <T key={x.m} style={{ flex: 1, textAlign: 'center', fontSize: 13, fontWeight: x.m === mes ? '800' : '400' }}>
            {nomeMes(x.m, true)}
          </T>
        ))}
      </View>
      <T mut style={{ fontSize: 12, marginTop: 6 }}>
        Maior valor no período: {fm(max === 1 ? 0 : max)} · Use ‹ › no topo para mudar o mês.
      </T>
    </View>
  );
}

function Legenda({ cor, nome }: { cor: string; nome: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 12, height: 12, backgroundColor: cor }} />
      <T mut style={{ fontSize: 14 }}>{nome}</T>
    </View>
  );
}

const s = StyleSheet.create({
  pag: { padding: 16, paddingBottom: 48 },
  topo: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  ajuda: { fontSize: 14, marginTop: 6, marginBottom: 8 },
  vazio: { paddingVertical: 20 },
  linha: { paddingVertical: 8, borderBottomWidth: 1 },
  rotulos: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  limite: { width: 120, height: 40, borderWidth: 1, paddingHorizontal: 8, textAlign: 'right', fontSize: 16 },
});

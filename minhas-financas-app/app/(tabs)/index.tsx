import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Botao, SeletorMes, T, Titulo, useCores } from '@/components/ui';
import { doMes, fm, resumo } from '@/lib/finance';
import { useFinance } from '@/lib/store';

export default function Inicio() {
  const { tx, mes, salvar } = useFinance();
  const c = useCores();
  const r = resumo(tx, mes);
  const pendentes = doMes(tx, mes).filter((t) => t.t === 'd' && !t.paid).sort((a, b) => a.d.localeCompare(b.d));

  return (
    <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={s.pag}>
      <View style={{ height: 8, backgroundColor: c.ink, marginHorizontal: -16, marginTop: -16, marginBottom: 16 }} />
      <SeletorMes />

      <View style={{ borderTopWidth: 2, borderColor: c.ink, paddingVertical: 12 }}>
        <T mut style={{ fontSize: 14 }}>Saldo do mês</T>
        <T numberOfLines={1} style={[s.grande, r.saldo < 0 && { color: c.red }]}>{fm(r.saldo)}</T>
      </View>
      <View style={s.grade}>
        <Caixa rotulo="Receitas" valor={r.rec} />
        <Caixa rotulo="Despesas" valor={r.desp} cor={c.red} />
        <Caixa rotulo="Investido no mês" valor={r.inv} cor={c.inv} />
        <Caixa rotulo="Falta pagar" valor={r.pend} cor={r.pend > 0 ? c.red : undefined} />
      </View>
      <T mut style={{ fontSize: 13, marginTop: 10 }}>
        Saldo acumulado: {fm(r.acumulado)} · Total investido: {fm(r.totalInvestido)}
      </T>

      <View style={{ flexDirection: 'row', marginTop: 20 }}>
        <Botao label="+ Novo lançamento" onPress={() => router.navigate('/lancar')} />
      </View>

      <Titulo style={{ marginTop: 28 }}>Falta pagar</Titulo>
      {pendentes.length === 0 ? (
        <T mut>{tx.length ? 'Nenhuma conta pendente neste mês. 🎉' : 'Comece pela aba “Lançar”: lance seu salário e suas contas fixas (aluguel, luz, internet) com “Repetir” para não precisar digitar todo mês.'}</T>
      ) : (
        <View style={{ borderTopWidth: 2, borderColor: c.ink }}>
          {pendentes.map((t) => (
            <View key={t.id} style={[s.linha, { borderColor: c.line }]}>
              <T style={{ fontWeight: '800', fontSize: 18, width: 34 }}>{t.d.slice(8)}</T>
              <View style={{ flex: 1 }}>
                <T style={{ fontWeight: '600' }}>{t.desc}</T>
                <T mut style={{ fontSize: 13 }}>
                  {t.cat}
                  {t.resp ? ` · ${t.resp}` : ''}
                </T>
              </View>
              <T style={{ fontWeight: '800', color: c.red }}>{fm(t.v)}</T>
              <Pressable onPress={() => salvar([{ ...t, paid: true }])} accessibilityLabel={`Marcar ${t.desc} como pago`} style={[s.pagar, { borderColor: c.ink }]}>
                <T style={{ fontSize: 13, fontWeight: '700' }}>Pagar</T>
              </Pressable>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

function Caixa({ rotulo, valor, cor }: { rotulo: string; valor: number; cor?: string }) {
  const c = useCores();
  return (
    <View style={[s.caixa, { borderColor: c.line }]}>
      <T mut style={{ fontSize: 14 }}>{rotulo}</T>
      <T numberOfLines={1} style={[s.num, cor ? { color: cor } : null]}>{fm(valor)}</T>
    </View>
  );
}

const s = StyleSheet.create({
  pag: { padding: 16, paddingBottom: 40 },
  grande: { fontSize: 40, fontWeight: '800', letterSpacing: -0.5 },
  grade: { flexDirection: 'row', flexWrap: 'wrap' },
  caixa: { width: '50%', paddingVertical: 12, paddingRight: 10, borderBottomWidth: 1 },
  num: { fontSize: 20, fontWeight: '800' },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, borderBottomWidth: 1 },
  pagar: { borderWidth: 2, paddingHorizontal: 10, height: 36, justifyContent: 'center' },
});

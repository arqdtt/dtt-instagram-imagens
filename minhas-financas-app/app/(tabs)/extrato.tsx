import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';

import { Chip, SeletorMes, T, useCores } from '@/components/ui';
import { csvDoMes, diaSemana, doMes, fm, nomeMes, rotuloPendente, type Lancamento } from '@/lib/finance';
import { useFinance } from '@/lib/store';

type Filtro = 'all' | 'd' | 'r' | 'i' | 'p';
const FILTROS: [Filtro, string][] = [
  ['all', 'Todos'],
  ['d', 'Despesas'],
  ['r', 'Receitas'],
  ['i', 'Investimentos'],
  ['p', 'A pagar'],
];

export default function Extrato() {
  const { tx, mes, salvar, apagar, setEditandoId } = useFinance();
  const c = useCores();
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState<Filtro>('all');
  const [apagado, setApagado] = useState<Lancamento | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const q = busca.trim().toLowerCase();
  const lista = doMes(tx, mes).filter(
    (t) =>
      (filtro === 'all' || (filtro === 'p' ? t.t === 'd' && !t.paid : t.t === filtro)) &&
      (!q || `${t.desc} ${t.cat} ${t.resp || ''}`.toLowerCase().includes(q)),
  );

  function remover(t: Lancamento) {
    apagar(t.id);
    setApagado(t);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setApagado(null), 6000);
  }

  function editar(t: Lancamento) {
    setEditandoId(t.id);
    router.navigate('/lancar');
  }

  async function compartilharCsv() {
    await Share.share({ title: `Extrato ${nomeMes(mes)}`, message: csvDoMes(tx, mes) }).catch(() => {});
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={s.pag} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
        <SeletorMes />
        <TextInput
          value={busca}
          onChangeText={setBusca}
          placeholder="Buscar descrição, categoria ou pessoa"
          placeholderTextColor={c.mut}
          clearButtonMode="while-editing"
          style={[s.busca, { borderColor: c.line, color: c.ink }]}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }} style={{ marginVertical: 10 }}>
          {FILTROS.map(([f, nome]) => (
            <Chip key={f} label={nome} ativo={filtro === f} onPress={() => setFiltro(f)} />
          ))}
        </ScrollView>

        <View style={{ borderTopWidth: 2, borderColor: c.ink }}>
          {lista.length === 0 ? (
            <T mut style={{ paddingVertical: 28 }}>
              {tx.length
                ? `Nenhum lançamento neste mês${q || filtro !== 'all' ? ' com esse filtro' : ''}.`
                : 'Comece pela aba “Lançar”: lance seu salário e suas contas fixas (aluguel, luz, internet) com “Repetir” para não precisar digitar todo mês.'}
            </T>
          ) : (
            lista.map((t) => {
              const cor = t.t === 'd' ? c.red : t.t === 'i' ? c.inv : c.ink;
              const sinal = t.t === 'd' ? '−' : t.t === 'i' ? '↗' : '+';
              return (
                <View key={t.id} style={[s.item, { borderColor: c.line }]}>
                  <View style={{ width: 40 }}>
                    <T style={{ fontWeight: '800', fontSize: 20 }}>{t.d.slice(8)}</T>
                    <T mut style={{ fontSize: 12 }}>{diaSemana(t.d)}</T>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: c.ink, fontWeight: '600', fontSize: 16 }}>
                      {t.desc}
                      {!t.paid && <Text style={{ color: c.red, fontSize: 12, fontWeight: '400' }}>{'  '}{rotuloPendente(t.t)}</Text>}
                    </Text>
                    <T mut style={{ fontSize: 13 }}>
                      {t.cat} · {t.pay}
                      {t.resp ? ` · ${t.resp}` : ''}
                    </T>
                    <View style={s.acoes}>
                      <Acao rotulo={t.paid ? 'Marcar como pendente' : 'Marcar como pago'} icone={t.paid ? '✓' : '○'} onPress={() => salvar([{ ...t, paid: !t.paid }])} />
                      <Acao rotulo="Editar" icone="✎" onPress={() => editar(t)} />
                      <Acao rotulo="Apagar" icone="✕" onPress={() => remover(t)} />
                    </View>
                  </View>
                  <T style={{ fontWeight: '800', color: cor }}>
                    {sinal} {fm(t.v)}
                  </T>
                </View>
              );
            })
          )}
        </View>

        <View style={{ flexDirection: 'row', marginTop: 16 }}>
          <Chip label="Enviar extrato do mês (CSV)" onPress={compartilharCsv} />
        </View>
        <T mut style={{ fontSize: 13, marginTop: 6 }}>Abre o menu de compartilhar: mande para você mesmo e cole no Excel ou Google Planilhas.</T>
      </ScrollView>

      {apagado && (
        <View style={[s.toast, { backgroundColor: c.ink }]}>
          <Text style={{ color: c.bg, flex: 1 }}>Lançamento apagado.</Text>
          <Pressable
            onPress={() => {
              salvar([apagado]);
              setApagado(null);
            }}
            hitSlop={10}>
            <Text style={{ color: c.red, fontWeight: '800' }}>Desfazer</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

function Acao({ rotulo, icone, onPress }: { rotulo: string; icone: string; onPress: () => void }) {
  const c = useCores();
  return (
    <Pressable onPress={onPress} accessibilityLabel={rotulo} accessibilityRole="button" style={({ pressed }) => [s.acao, { backgroundColor: pressed ? c.soft : 'transparent' }]}>
      <Text style={{ color: c.mut, fontSize: 18 }}>{icone}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  pag: { padding: 16, paddingBottom: 90 },
  busca: { height: 44, borderWidth: 1, paddingHorizontal: 10, fontSize: 16 },
  item: { flexDirection: 'row', gap: 12, paddingTop: 12, paddingBottom: 4, borderBottomWidth: 1, alignItems: 'flex-start' },
  acoes: { flexDirection: 'row', gap: 2, marginTop: 2, marginLeft: -10 },
  acao: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  toast: { position: 'absolute', left: 16, right: 16, bottom: 16, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 12 },
});

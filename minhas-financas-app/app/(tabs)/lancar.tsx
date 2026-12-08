import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { Botao, Chip, T, Titulo, useCores } from '@/components/ui';
import { CATS, PAYS, REPETIR, TIPO_NOME, dataBR, dataDeIso, hoje, isoDe, moverData, novoId, parseValor, valorParaCampo, type Lancamento, type Tipo } from '@/lib/finance';
import { useFinance } from '@/lib/store';

export default function Lancar() {
  const { tx, mes, setMes, salvar, editandoId, setEditandoId } = useFinance();
  const c = useCores();

  const dataPadrao = () => (mes === hoje().slice(0, 7) ? hoje() : mes + '-01');

  const [tipo, setTipo] = useState<Tipo>('d');
  const [valor, setValor] = useState('');
  const [data, setData] = useState(dataPadrao());
  const [desc, setDesc] = useState('');
  const [cat, setCat] = useState(CATS.d[0]);
  const [pay, setPay] = useState(PAYS[0]);
  const [resp, setResp] = useState('');
  const [pago, setPago] = useState(true);
  const [repetir, setRepetir] = useState(1);
  const [msg, setMsg] = useState<{ texto: string; erro?: boolean } | null>(null);

  const editando = tx.find((t) => t.id === editandoId) ?? null;

  // Quando alguém toca em "Editar" no Extrato, carrega o lançamento aqui.
  const [carregadoId, setCarregadoId] = useState<string | null>(null);
  if (editando && editando.id !== carregadoId) {
    setCarregadoId(editando.id);
    setTipo(editando.t);
    setValor(valorParaCampo(editando.v));
    setData(editando.d);
    setDesc(editando.desc);
    setCat(editando.cat);
    setPay(editando.pay);
    setResp(editando.resp || '');
    setPago(!!editando.paid);
    setRepetir(1);
    setMsg(null);
  }

  const responsaveis = useMemo(() => [...new Set(tx.map((t) => t.resp).filter(Boolean))].sort(), [tx]);
  const categorias = CATS[tipo].includes(cat) ? CATS[tipo] : [...CATS[tipo], cat];

  function trocarTipo(t: Tipo) {
    setTipo(t);
    setCat(CATS[t][0]);
  }

  function limpar() {
    setEditandoId(null);
    setCarregadoId(null);
    setTipo('d');
    setValor('');
    setData(dataPadrao());
    setDesc('');
    setCat(CATS.d[0]);
    setPay(PAYS[0]);
    setResp('');
    setPago(true);
    setRepetir(1);
  }

  function enviar() {
    const v = parseValor(valor);
    if (!(v > 0)) {
      setMsg({ texto: 'Informe um valor maior que zero.', erro: true });
      return;
    }
    const base: Omit<Lancamento, 'id'> = { t: tipo, v, d: data || hoje(), desc: desc.trim() || '(sem descrição)', cat, pay, paid: pago, resp: tipo === 'd' ? resp.trim() : '' };

    if (editando) {
      salvar([{ id: editando.id, ...base }]);
      setMes(base.d.slice(0, 7));
      limpar();
      setMsg({ texto: 'Alteração salva.' });
      router.navigate('/extrato');
      return;
    }

    const n = repetir;
    const itens: Lancamento[] = Array.from({ length: n }, (_, i) => ({
      id: novoId() + i,
      ...base,
      d: moverData(base.d, i),
      desc: n > 1 ? `${base.desc} (${i + 1}/${n})` : base.desc,
      paid: i === 0 ? base.paid : false, // só a 1ª parcela fica como paga
    }));
    salvar(itens);
    setMes(base.d.slice(0, 7));
    limpar();
    setMsg({ texto: n > 1 ? `${n} lançamentos criados, um por mês.` : 'Lançamento adicionado.' });
  }

  const rotuloPago = tipo === 'd' ? 'Já foi pago' : tipo === 'i' ? 'Já foi aplicado' : 'Já foi recebido';
  const campo = [s.campo, { borderColor: c.line, backgroundColor: c.bg, color: c.ink }];

  return (
    <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={s.pag} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      {editando && <Titulo>Editar lançamento</Titulo>}

      <View style={[s.seg, { borderColor: c.ink }]}>
        {(['d', 'r', 'i'] as Tipo[]).map((t) => (
          <Pressable key={t} onPress={() => trocarTipo(t)} accessibilityRole="radio" accessibilityState={{ selected: tipo === t }} style={[s.segItem, tipo === t && { backgroundColor: c.ink }]}>
            <Text style={{ color: tipo === t ? c.bg : c.ink, fontWeight: '700', fontSize: 15 }}>{TIPO_NOME[t]}</Text>
          </Pressable>
        ))}
      </View>

      <View style={s.duas}>
        <View style={{ flex: 1 }}>
          <Rotulo>Valor (R$)</Rotulo>
          <TextInput value={valor} onChangeText={setValor} keyboardType="decimal-pad" placeholder="0,00" placeholderTextColor={c.mut} style={campo} />
        </View>
        <View style={{ flex: 1 }}>
          <Rotulo>Data</Rotulo>
          <CampoData valor={data} onChange={setData} />
        </View>
      </View>

      <Rotulo>Descrição</Rotulo>
      <TextInput value={desc} onChangeText={setDesc} maxLength={80} placeholder="Ex.: Aluguel, mercado, salário" placeholderTextColor={c.mut} style={campo} returnKeyType="done" />

      <Rotulo>Categoria</Rotulo>
      <Chips opcoes={categorias} valor={cat} onChange={setCat} />

      <Rotulo>Forma de pagamento</Rotulo>
      <Chips opcoes={PAYS} valor={pay} onChange={setPay} />

      {tipo === 'd' && (
        <>
          <Rotulo>Responsável pelo pagamento</Rotulo>
          <TextInput value={resp} onChangeText={setResp} maxLength={40} placeholder="Ex.: Eu, Maria, João" placeholderTextColor={c.mut} style={campo} />
          {responsaveis.length > 0 && <Chips opcoes={responsaveis} valor={resp} onChange={(r) => setResp(r === resp ? '' : r)} style={{ marginTop: 8 }} />}
        </>
      )}

      <View style={s.linhaPago}>
        <T>{rotuloPago}</T>
        <Switch value={pago} onValueChange={setPago} trackColor={{ true: c.red }} />
      </View>

      {!editando && (
        <>
          <Rotulo>Repetir (parcelas / conta fixa)</Rotulo>
          <Chips opcoes={REPETIR.map((n) => (n === 1 ? 'Não repetir' : `${n} meses`))} valor={repetir === 1 ? 'Não repetir' : `${repetir} meses`} onChange={(o) => setRepetir(o === 'Não repetir' ? 1 : parseInt(o, 10))} />
        </>
      )}

      <View style={[s.duas, { marginTop: 20 }]}>
        <Botao label={editando ? 'Salvar' : 'Adicionar'} onPress={enviar} />
        {editando && <Botao alt label="Cancelar" onPress={limpar} />}
      </View>
      {msg && <T style={{ marginTop: 10, fontSize: 14, color: msg.erro ? c.red : c.mut }}>{msg.texto}</T>}
    </ScrollView>
  );
}

function Rotulo({ children }: { children: React.ReactNode }) {
  return (
    <T mut style={{ fontSize: 14, marginTop: 14, marginBottom: 6 }}>
      {children}
    </T>
  );
}

function Chips({ opcoes, valor, onChange, style }: { opcoes: string[]; valor: string; onChange: (v: string) => void; style?: object }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 6 }} style={style}>
      {opcoes.map((o) => (
        <Chip key={o} label={o} ativo={o === valor} onPress={() => onChange(o)} />
      ))}
    </ScrollView>
  );
}

/** Data: no iPhone usa o seletor nativo; no Android abre o calendário; na web, digitação. */
function CampoData({ valor, onChange }: { valor: string; onChange: (iso: string) => void }) {
  const c = useCores();
  if (Platform.OS === 'ios') {
    return (
      <View style={{ height: 46, justifyContent: 'center', alignItems: 'flex-start' }}>
        <DateTimePicker value={dataDeIso(valor)} mode="date" display="compact" locale="pt-BR" onValueChange={(_, d) => onChange(isoDe(d))} />
      </View>
    );
  }
  if (Platform.OS === 'android') {
    return (
      <Pressable
        onPress={() => DateTimePickerAndroid.open({ value: dataDeIso(valor), mode: 'date', onValueChange: (_, d) => onChange(isoDe(d)) })}
        style={[s.campo, { borderColor: c.line, justifyContent: 'center' }]}>
        <T>{dataBR(valor)}</T>
      </Pressable>
    );
  }
  return (
    <TextInput
      key={valor}
      defaultValue={dataBR(valor)}
      placeholder="DD/MM/AAAA"
      onChangeText={(texto) => {
        const m = texto.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
        if (m) onChange(`${m[3]}-${m[2]}-${m[1]}`);
      }}
      style={[s.campo, { borderColor: c.line, color: c.ink }]}
    />
  );
}

const s = StyleSheet.create({
  pag: { padding: 16, paddingBottom: 48 },
  seg: { flexDirection: 'row', borderWidth: 2 },
  segItem: { flex: 1, alignItems: 'center', paddingVertical: 11 },
  duas: { flexDirection: 'row', gap: 10 },
  campo: { height: 46, borderWidth: 1, paddingHorizontal: 10, fontSize: 16 },
  linhaPago: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, minHeight: 44 },
});

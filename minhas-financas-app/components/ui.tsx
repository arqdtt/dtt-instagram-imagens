// Peças visuais reaproveitadas pelas telas, no estilo do app original:
// preto e branco, vermelho para despesas, azul para investimentos, cantos retos.
import { Pressable, StyleSheet, Text, View, useColorScheme, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { addMes, hoje, nomeMes } from '@/lib/finance';
import { useFinance } from '@/lib/store';

const claro = { bg: '#ffffff', ink: '#111111', mut: '#6b6b6b', line: '#e2e2e2', red: '#e4002b', soft: '#f4f4f4', inv: '#1d4ed8' };
const escuro = { bg: '#0e0e0e', ink: '#f1f1f1', mut: '#9a9a9a', line: '#2a2a2a', red: '#ff3b5c', soft: '#181818', inv: '#6f93ff' };
export type Cores = typeof claro;

export function useCores(): Cores {
  return useColorScheme() === 'dark' ? escuro : claro;
}

export function T({ style, mut, children, numberOfLines }: { style?: StyleProp<TextStyle>; mut?: boolean; children: React.ReactNode; numberOfLines?: number }) {
  const c = useCores();
  return (
    <Text numberOfLines={numberOfLines} style={[{ color: mut ? c.mut : c.ink, fontSize: 16 }, style]}>
      {children}
    </Text>
  );
}

export function Titulo({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  return <T style={[{ fontSize: 22, fontWeight: '800', marginBottom: 10, marginTop: 8 }, style]}>{children}</T>;
}

export function Chip({ label, ativo, onPress, style }: { label: string; ativo?: boolean; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  const c = useCores();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!ativo }}
      style={({ pressed }) => [
        { minHeight: 38, paddingHorizontal: 12, justifyContent: 'center', borderWidth: 1, borderColor: ativo ? c.ink : c.line, backgroundColor: ativo ? c.ink : 'transparent', opacity: pressed ? 0.6 : 1 },
        style,
      ]}>
      <Text style={{ color: ativo ? c.bg : c.ink, fontSize: 14, fontWeight: ativo ? '700' : '400' }}>{label}</Text>
    </Pressable>
  );
}

export function Botao({ label, onPress, alt, disabled }: { label: string; onPress: () => void; alt?: boolean; disabled?: boolean }) {
  const c = useCores();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => ({ flex: 1, height: 50, alignItems: 'center', justifyContent: 'center', backgroundColor: alt ? 'transparent' : c.red, borderWidth: alt ? 2 : 0, borderColor: c.ink, opacity: pressed || disabled ? 0.6 : 1 })}>
      <Text style={{ color: alt ? c.ink : '#fff', fontWeight: '800', fontSize: 16 }}>{label}</Text>
    </Pressable>
  );
}

/** Barra horizontal de progresso (0 a 100). */
export function Barra({ pct, cor }: { pct: number; cor?: string }) {
  const c = useCores();
  return (
    <View style={{ height: 10, backgroundColor: c.soft, marginTop: 6 }}>
      <View style={{ height: 10, width: `${Math.max(0, Math.min(100, pct))}%`, backgroundColor: cor ?? c.ink }} />
    </View>
  );
}

/** ‹ dezembro de 2026 › Hoje */
export function SeletorMes() {
  const { mes, setMes } = useFinance();
  const c = useCores();
  const atual = hoje().slice(0, 7);
  return (
    <View style={st.mnav}>
      <Seta s="‹" rotulo="Mês anterior" onPress={() => setMes(addMes(mes, -1))} cor={c.ink} />
      <Text style={{ flex: 1, textAlign: 'center', color: c.ink, fontWeight: '700', fontSize: 17 }}>{nomeMes(mes)}</Text>
      <Seta s="›" rotulo="Próximo mês" onPress={() => setMes(addMes(mes, 1))} cor={c.ink} />
      {mes !== atual && (
        <Pressable onPress={() => setMes(atual)} style={[st.seta, { borderColor: c.ink, width: undefined, paddingHorizontal: 12 }]}>
          <Text style={{ color: c.ink, fontWeight: '600' }}>Hoje</Text>
        </Pressable>
      )}
    </View>
  );
}

function Seta({ s, rotulo, onPress, cor }: { s: string; rotulo: string; onPress: () => void; cor: string }) {
  return (
    <Pressable onPress={onPress} accessibilityLabel={rotulo} style={[st.seta, { borderColor: cor }]}>
      <Text style={{ color: cor, fontSize: 22, fontWeight: '800' }}>{s}</Text>
    </Pressable>
  );
}

const st = StyleSheet.create({
  mnav: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 },
  seta: { width: 44, height: 44, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});

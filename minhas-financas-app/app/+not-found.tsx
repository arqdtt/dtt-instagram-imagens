import { Link, Stack } from 'expo-router';
import { View } from 'react-native';

import { T, useCores } from '@/components/ui';

export default function NaoEncontrada() {
  const c = useCores();
  return (
    <>
      <Stack.Screen options={{ title: 'Ops!' }} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, backgroundColor: c.bg }}>
        <T style={{ fontSize: 20, fontWeight: '800' }}>Esta tela não existe.</T>
        <Link href="/" style={{ marginTop: 15, paddingVertical: 15, color: c.red, fontSize: 16 }}>
          Voltar para o início
        </Link>
      </View>
    </>
  );
}

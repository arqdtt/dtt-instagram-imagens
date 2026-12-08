import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';

import { useCores } from '@/components/ui';

type Icone = SymbolViewProps['name'];

const icone = (name: Icone) =>
  function TabIcon({ color }: { color: ColorValue }) {
    return <SymbolView name={name} tintColor={color ?? undefined} size={26} />;
  };

export default function TabLayout() {
  const c = useCores();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: c.red,
        tabBarInactiveTintColor: c.mut,
        headerTitleStyle: { fontWeight: '800' },
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Início', headerTitle: 'Minhas finanças', tabBarIcon: icone({ ios: 'house.fill', android: 'home', web: 'home' }) }}
      />
      <Tabs.Screen
        name="lancar"
        options={{ title: 'Lançar', headerTitle: 'Novo lançamento', tabBarIcon: icone({ ios: 'plus.circle.fill', android: 'add_circle', web: 'add_circle' }) }}
      />
      <Tabs.Screen
        name="extrato"
        options={{ title: 'Extrato', headerTitle: 'Extrato do mês', tabBarIcon: icone({ ios: 'list.bullet.rectangle', android: 'receipt_long', web: 'receipt_long' }) }}
      />
      <Tabs.Screen
        name="relatorios"
        options={{ title: 'Relatórios', tabBarIcon: icone({ ios: 'chart.bar.fill', android: 'bar_chart', web: 'bar_chart' }) }}
      />
    </Tabs>
  );
}

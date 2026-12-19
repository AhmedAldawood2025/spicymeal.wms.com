import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { useSession } from '@/lib/session';
import { color } from '@/lib/theme';

export default function DriverTabs() {
  const { t } = useSession();
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: color.accent, tabBarInactiveTintColor: color.ink3, tabBarStyle: { backgroundColor: color.panel, borderTopColor: color.line } }}>
      <Tabs.Screen name="index" options={{ title: t('Today'), tabBarIcon: ({ color: c, size }) => <Ionicons name="car-outline" color={c as string} size={size} /> }} />
      <Tabs.Screen name="tasks" options={{ title: t('Tasks'), tabBarIcon: ({ color: c, size }) => <Ionicons name="checkbox-outline" color={c as string} size={size} /> }} />
      <Tabs.Screen name="account" options={{ title: t('Account'), tabBarIcon: ({ color: c, size }) => <Ionicons name="person-circle-outline" color={c as string} size={size} /> }} />
    </Tabs>
  );
}

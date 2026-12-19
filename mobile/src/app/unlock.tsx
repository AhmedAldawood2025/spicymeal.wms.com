import { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Button, Screen, T } from '@/components/ui';
import { useSession } from '@/lib/session';
import { space } from '@/lib/theme';

// Shown when the app opens and Face ID / fingerprint is switched on.
export default function Unlock() {
  const { unlock, signOut, t, user } = useSession();
  const [busy, setBusy] = useState(false);
  const go = async () => { setBusy(true); try { await unlock(); } finally { setBusy(false); } };
  useEffect(() => { void go(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Screen edges={['top', 'bottom']}>
      <View style={s.wrap}>
        <Image source={require('../../assets/icon.png')} style={s.logo} accessibilityIgnoresInvertColors />
        <T size="xl" bold>{t('Unlock SpicyMeal')}</T>
        {user ? <T muted>{user.name}</T> : null}
        <Button label={t('Unlock')} onPress={go} busy={busy} style={{ alignSelf: 'stretch' }} />
        <Button label={t('Use password instead')} kind="plain" onPress={signOut} style={{ alignSelf: 'stretch' }} />
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.xl, gap: space.lg },
  logo: { width: 88, height: 88, borderRadius: 20 },
});

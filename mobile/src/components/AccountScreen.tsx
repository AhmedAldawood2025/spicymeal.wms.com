import { ScrollView, Switch, View } from 'react-native';
import { useSession } from '@/lib/session';
import { color, space } from '@/lib/theme';
import { Button, Card, Screen, T, ui } from './ui';

function Body() {
  const { user, t, lang, setLang, biometricAvailable, biometricOn, setBiometricOn, signOut } = useSession();
  return (
    <View style={{ gap: space.lg }}>
      <Card>
        <T size="lg" bold>{user?.name}</T>
        <T muted>{user?.email}</T>
      </Card>
      <Card>
        <T bold>{t('Language')}</T>
        <View style={ui.row}>
          <Button label="English" kind={lang === 'en' ? 'primary' : 'plain'} onPress={() => setLang('en')} style={ui.grow} />
          <Button label="العربية" kind={lang === 'ar' ? 'primary' : 'plain'} onPress={() => setLang('ar')} style={ui.grow} />
        </View>
      </Card>
      {biometricAvailable ? (
        <Card>
          <View style={ui.row}>
            <T style={ui.grow}>{t('Ask for Face ID or fingerprint when the app opens')}</T>
            <Switch value={biometricOn} onValueChange={setBiometricOn} trackColor={{ true: color.accent, false: color.line2 }}
              accessibilityLabel={t('Ask for Face ID or fingerprint when the app opens')} />
          </View>
        </Card>
      ) : null}
      <Button label={t('Sign out')} kind="plain" onPress={signOut} />
    </View>
  );
}

export default function AccountScreen({ embedded }: { embedded?: boolean }) {
  if (embedded) return <Body />;
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: space.lg }}><Body /></ScrollView>
    </Screen>
  );
}

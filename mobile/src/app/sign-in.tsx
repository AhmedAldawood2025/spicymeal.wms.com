import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Banner, Button, Card, Field, Screen, T } from '@/components/ui';
import { ApiError } from '@/lib/api';
import { useSession } from '@/lib/session';
import { color, space } from '@/lib/theme';

export default function SignIn() {
  const { signIn, t, notice, lang, setLang } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!email.trim() || !password) return;
    setBusy(true);
    setError(null);
    try { await signIn(email.trim(), password); } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Something went wrong');
    } finally { setBusy(false); }
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={s.wrap} keyboardShouldPersistTaps="handled">
          <View style={s.brand}>
            <Image source={require('../../assets/icon.png')} style={s.logo} accessibilityIgnoresInvertColors />
            <T size="xxl" bold>{t('SpicyMeal')}</T>
            <T muted>{t('Use the account provided by the warehouse.')}</T>
          </View>
          {notice ? <Banner tone="info">{t(notice)}</Banner> : null}
          <Card style={{ gap: space.lg }}>
            <Field label={t('Username')} value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false}
              autoComplete="username" textContentType="username" returnKeyType="next" />
            <Field label={t('Password')} value={password} onChangeText={setPassword} secureTextEntry
              autoComplete="current-password" textContentType="password" returnKeyType="go" onSubmitEditing={submit} />
            {error ? <T style={{ color: color.bad }}>{t(error)}</T> : null}
            <Button label={t('Sign in')} onPress={submit} busy={busy} disabled={!email.trim() || !password} />
          </Card>
          <Pressable accessibilityRole="button" onPress={() => setLang(lang === 'ar' ? 'en' : 'ar')} style={s.lang} hitSlop={12}>
            <T bold style={{ color: color.goldInk }}>{lang === 'ar' ? 'English' : 'العربية'}</T>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const s = StyleSheet.create({
  wrap: { flexGrow: 1, justifyContent: 'center', padding: space.xl, gap: space.xl },
  brand: { alignItems: 'center', gap: space.sm },
  logo: { width: 88, height: 88, borderRadius: 20 },
  lang: { alignSelf: 'center', padding: space.md },
});

// The few building blocks every screen uses, in the website's crimson-and-ivory look.
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSession } from '@/lib/session';
import { color, radius, space, TAP, text } from '@/lib/theme';

// Lays the screen out right to left in Arabic without restarting the app.
export function Screen({ children, edges = ['top'] }: { children: ReactNode; edges?: ('top' | 'bottom')[] }) {
  const { lang } = useSession();
  return (
    <SafeAreaView edges={edges} style={[s.screen, { direction: lang === 'ar' ? 'rtl' : 'ltr' }]}>
      {children}
    </SafeAreaView>
  );
}

export function T({ children, style, muted, bold, size = 'md', numberOfLines }: {
  children: ReactNode; style?: object; muted?: boolean; bold?: boolean; size?: keyof typeof text; numberOfLines?: number;
}) {
  const { lang } = useSession();
  return (
    <Text numberOfLines={numberOfLines} style={[{ fontSize: text[size], color: muted ? color.ink3 : color.ink, fontWeight: bold ? '700' : '400', textAlign: 'auto', writingDirection: lang === 'ar' ? 'rtl' : 'ltr' }, style]}>
      {children}
    </Text>
  );
}

export function Button({ label, onPress, kind = 'primary', busy, disabled, style }: {
  label: string; onPress: () => void; kind?: 'primary' | 'dark' | 'plain'; busy?: boolean; disabled?: boolean; style?: ViewStyle;
}) {
  const bg = kind === 'primary' ? color.accent : kind === 'dark' ? color.onyx : color.panel;
  const fg = kind === 'plain' ? color.ink : color.onAccent;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!(disabled || busy), busy: !!busy }}
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => [s.btn, { backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 }, kind === 'plain' && s.btnPlain, style]}
    >
      {busy ? <ActivityIndicator color={fg} /> : <Text style={[s.btnText, { color: fg }]}>{label}</Text>}
    </Pressable>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  const { lang } = useSession();
  return (
    <View style={{ gap: space.xs }}>
      <T size="sm" bold>{label}</T>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={color.ink4}
        style={[s.input, { textAlign: lang === 'ar' ? 'right' : 'left' }]}
        {...props}
      />
    </View>
  );
}

export function Banner({ children, tone = 'warn' }: { children: ReactNode; tone?: 'warn' | 'bad' | 'info' | 'ok' }) {
  const bg = { warn: color.warnSoft, bad: color.badSoft, info: color.infoSoft, ok: color.okSoft }[tone];
  const fg = { warn: color.warn, bad: color.bad, info: color.info, ok: color.ok }[tone];
  return <View accessibilityRole="alert" style={[s.banner, { backgroundColor: bg }]}><Text style={{ color: fg, fontWeight: '600', fontSize: text.sm }}>{children}</Text></View>;
}

export function Badge({ label, tone = 'plain' }: { label: string; tone?: 'plain' | 'ok' | 'bad' | 'info' | 'gold' }) {
  const bg = { plain: color.sunk, ok: color.okSoft, bad: color.badSoft, info: color.infoSoft, gold: color.goldSoft }[tone];
  const fg = { plain: color.ink2, ok: color.ok, bad: color.bad, info: color.info, gold: color.goldInk }[tone];
  return <View style={[s.badge, { backgroundColor: bg }]}><Text style={{ color: fg, fontSize: text.xs, fontWeight: '700' }}>{label}</Text></View>;
}

export function Loading() {
  return <View style={s.center}><ActivityIndicator size="large" color={color.accent} /></View>;
}

export const ui = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  grow: { flex: 1 },
  stack: { gap: space.md },
});

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  btn: { minHeight: TAP, borderRadius: radius.md, paddingHorizontal: space.lg, alignItems: 'center', justifyContent: 'center' },
  btnPlain: { borderWidth: 1, borderColor: color.line2 },
  btnText: { fontSize: text.md, fontWeight: '700' },
  card: { backgroundColor: color.panel, borderRadius: radius.lg, borderWidth: 1, borderColor: color.line, padding: space.lg, gap: space.sm },
  input: { minHeight: TAP, borderWidth: 1, borderColor: color.line2, borderRadius: radius.md, paddingHorizontal: space.md, fontSize: text.md, color: color.ink, backgroundColor: color.panel },
  banner: { paddingVertical: space.sm, paddingHorizontal: space.lg },
  badge: { borderRadius: 999, paddingHorizontal: space.sm, paddingVertical: 3, alignSelf: 'flex-start' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});

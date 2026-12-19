import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Alert, Modal, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { Badge, Banner, Button, Card, Field, Loading, Screen, T, ui } from '@/components/ui';
import type { Task } from '@/lib/api';
import { fmtDate } from '@/lib/format';
import { useSession } from '@/lib/session';
import { color, radius, space } from '@/lib/theme';
import { hhmm, useCached } from '@/lib/useCached';

// Tasks from the warehouse manager. Mirrors DriverTasks on the website.
export default function DriverTasks() {
  const { t, lang, send } = useSession();
  const q = useCached<Task[]>('driver.tasks', '/api/driver/tasks');
  const qc = useQueryClient();
  const [doing, setDoing] = useState<Task | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  if (q.isPending) return <Screen><Loading /></Screen>;
  if (q.isError || !q.data) {
    return <Screen><View style={{ padding: space.lg, gap: space.md }}><Banner tone="bad">{t(q.error?.message || 'Something went wrong')}</Banner><Button label={t('Try again')} onPress={() => q.refetch()} /></View></Screen>;
  }
  const tasks = q.data.data;
  const open = tasks.filter((x) => x.status === 'OPEN');
  const finished = tasks.filter((x) => x.status !== 'OPEN').slice(0, 20);

  const markDone = async () => {
    if (!doing) return;
    setBusy(true);
    try {
      const how = await send({ method: 'POST', path: `/api/driver/tasks/${doing.id}/done`, body: { note }, label: `Task done: ${doing.title}` });
      setDoing(null);
      setNote('');
      if (how === 'queued') Alert.alert(t('Task done'), t('Saved on the phone. It will be sent when you are back online.'));
      await qc.invalidateQueries({ queryKey: ['driver.tasks'] });
      await qc.invalidateQueries({ queryKey: ['driver.route'] });
    } catch (e) {
      Alert.alert(t('Something went wrong'), t((e as Error).message));
    } finally { setBusy(false); }
  };

  return (
    <Screen>
      {q.data.savedAt ? <Banner tone="info">{t('Showing what was saved at {t}', { t: hhmm(q.data.savedAt) })}</Banner> : null}
      <ScrollView contentContainerStyle={s.wrap} refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={() => { void q.refetch(); }} tintColor={color.accent} />}>
        <View>
          <T size="xxl" bold>{t('My Tasks')}</T>
          <T muted>{t('{n} open', { n: open.length })}</T>
        </View>
        {open.length ? open.map((x) => (
          <Card key={x.id} style={x.overdue ? { borderColor: color.bad } : undefined}>
            <View style={ui.row}>
              <T bold size="lg" style={ui.grow}>{x.title}</T>
              {x.due_date ? <Badge tone={x.overdue ? 'bad' : 'plain'} label={x.overdue ? `${t('Overdue')} · ${fmtDate(x.due_date, lang)}` : t('Due {t}', { t: fmtDate(x.due_date, lang) })} /> : null}
            </View>
            {x.details ? <T>{x.details}</T> : null}
            <T muted size="sm">{t('From {name}', { name: x.created_by_name })}</T>
            <Button label={`✓ ${t('Mark done')}`} onPress={() => { setNote(''); setDoing(x); }} />
          </Card>
        )) : <Card><T muted>{t('No open tasks.')}</T></Card>}
        {finished.length ? (
          <Card>
            <T bold>{t('Recently finished')}</T>
            {finished.map((x) => (
              <View key={x.id} style={[ui.row, { paddingVertical: space.xs }]}>
                <View style={ui.grow}><T>{x.title}</T>{x.done_note ? <T muted size="sm">{x.done_note}</T> : null}</View>
                <Badge tone={x.status === 'DONE' ? 'ok' : 'plain'} label={x.status === 'DONE' ? t('Done') : t('Cancelled')} />
              </View>
            ))}
          </Card>
        ) : null}
      </ScrollView>

      <Modal visible={!!doing} transparent animationType="fade" onRequestClose={() => setDoing(null)}>
        <View style={s.scrim}>
          <View style={[s.sheet, { direction: lang === 'ar' ? 'rtl' : 'ltr' }]}>
            <T size="lg" bold>{t('Done: {name}?', { name: doing?.title ?? '' })}</T>
            <Field label={t('Note (optional)')} value={note} onChangeText={setNote} multiline maxLength={500} />
            <View style={ui.row}>
              <Button label={t('Cancel')} kind="plain" onPress={() => setDoing(null)} style={ui.grow} />
              <Button label={t('Mark done')} onPress={markDone} busy={busy} style={ui.grow} />
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const s = StyleSheet.create({
  wrap: { padding: space.lg, gap: space.md, paddingBottom: space.xxl },
  scrim: { flex: 1, backgroundColor: 'rgba(20,14,10,.46)', justifyContent: 'center', padding: space.xl },
  sheet: { backgroundColor: color.panel, borderRadius: radius.lg, padding: space.xl, gap: space.lg },
});

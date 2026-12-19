import * as Linking from 'expo-linking';
import { ScrollView } from 'react-native';
import AccountBody from '@/components/AccountScreen';
import { Button, Card, Screen, T } from '@/components/ui';
import { API_URL } from '@/lib/api';
import { useSession } from '@/lib/session';
import { space } from '@/lib/theme';

// Roles whose screens are not in the app yet (they come in the next steps of the plan).
export default function Other() {
  const { t } = useSession();
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg }}>
        <Card>
          <T>{t('Your screens are coming to the app soon. Until then, use the website.')}</T>
          <Button label={t('Open the website')} onPress={() => Linking.openURL(API_URL)} />
        </Card>
        <AccountBody embedded />
      </ScrollView>
    </Screen>
  );
}

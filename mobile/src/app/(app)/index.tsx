import { Redirect } from 'expo-router';
import { Loading } from '@/components/ui';
import { useSession } from '@/lib/session';

// Each role goes to its own part of the app. Roles whose screens are not in the app yet go to "other".
export default function Home() {
  const { user } = useSession();
  if (!user) return <Loading />;
  if (user.role === 'DRIVER') return <Redirect href="/driver" />;
  return <Redirect href="/other" />;
}

import { Redirect } from 'expo-router';
import { View } from 'react-native';
import { useAuth } from '@/src/auth';
import { colors } from '@/src/theme';

export default function Index() {
  const { user, ready } = useAuth();
  if (!ready) return <View style={{ flex: 1, backgroundColor: colors.navyDeep }} />;
  if (!user) return <Redirect href="/login" />;
  return <Redirect href="/(tabs)" />;
}

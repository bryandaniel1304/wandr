import { Link, Stack } from 'expo-router';
import { Text, View } from 'react-native';
import { colors, type } from '@/src/theme';

export default function NotFound() {
  return (
    <>
      <Stack.Screen options={{ title: 'Tidak ketemu', headerShown: true }} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg, padding: 24 }}>
        <Text style={{ fontFamily: type.bold, fontSize: 18, color: colors.ink }}>Halaman ini tidak ada.</Text>
        <Link href="/(tabs)" style={{ marginTop: 12 }}>
          <Text style={{ fontFamily: type.bold, color: colors.coral }}>Kembali ke beranda</Text>
        </Link>
      </View>
    </>
  );
}

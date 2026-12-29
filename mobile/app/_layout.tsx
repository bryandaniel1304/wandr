import { useFonts } from 'expo-font';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { Logo, Wordmark } from '@/components/Logo';
import { AuthProvider, useAuth } from '@/src/auth';
import { SelectionProvider } from '@/src/selection';
import { colors, type as font } from '@/src/theme';

export { ErrorBoundary } from 'expo-router';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  if (!loaded) return null;

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <SelectionProvider>
          <RootShell />
        </SelectionProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

function RootShell() {
  const { ready } = useAuth();
  const { width, height } = useWindowDimensions();
  const framed = Platform.OS === 'web' && width >= 760;
  const wide = width >= 1120;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  const stack = (
    <>
      <StatusBar style="dark" />
      <Gate />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="buat" />
        <Stack.Screen name="paket/[slug]" />
        <Stack.Screen name="kelola/[id]" />
      </Stack>
    </>
  );

  if (!framed) return <View style={{ flex: 1, backgroundColor: colors.bg }}>{stack}</View>;

  return (
    <View style={{ flex: 1, flexDirection: 'row', backgroundColor: colors.navyDeep }}>
      {wide ? <BrandPanel /> : null}
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <View
          style={{
            width: 402,
            height: Math.min(height - 40, 880),
            maxHeight: '100%',
            backgroundColor: colors.bg,
            borderRadius: 40,
            overflow: 'hidden',
            borderWidth: 8,
            borderColor: '#100C22',
          }}>
          {stack}
        </View>
      </View>
    </View>
  );
}

function BrandPanel() {
  return (
    <View style={{ width: 480, justifyContent: 'center', paddingHorizontal: 56 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Logo size={68} />
        <Wordmark size={48} />
      </View>
      <Text style={{ fontFamily: font.extrabold, fontSize: 40, color: '#fff', letterSpacing: -1.1, marginTop: 28, lineHeight: 46 }}>
        Kamu yang bertemu,{'\n'}biar kami yang merencanakan.
      </Text>
      <Text style={{ fontFamily: font.regular, fontSize: 16, color: '#D5D0E6', marginTop: 16, lineHeight: 24, maxWidth: 380 }}>
        Layanan perencana kegiatan seharian di Jakarta, mulai dari itinerary hingga semua kebutuhan di hari-H.
      </Text>
      <Text style={{ fontFamily: font.semibold, fontSize: 12, color: '#E7A15A', marginTop: 36, letterSpacing: 1.4 }}>
        DIRENCANG OLEH MARVELYN, DIAH, DINDA, JOANNA, NAUFAL
      </Text>
    </View>
  );
}

function Gate() {
  const { user, ready } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  useEffect(() => {
    if (!ready) return;
    const top = segments[0];
    if (!user && top && top !== 'login' && top !== 'index') router.replace('/login');
    if (user && top === 'login') router.replace('/(tabs)');
  }, [ready, user, segments, router]);
  return null;
}

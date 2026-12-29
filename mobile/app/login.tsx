import { useState, type ComponentProps } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Logo, Wordmark } from '@/components/Logo';
import { useAuth } from '@/src/auth';
import { colors, type } from '@/src/theme';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { login, apiUrl, setApiUrl } = useAuth();
  const [busy, setBusy] = useState<'raka' | 'sarah' | 'manual' | null>(null);
  const [error, setError] = useState('');
  const [showServer, setShowServer] = useState(false);
  const [showManual, setShowManual] = useState(false);
  const [server, setServer] = useState(apiUrl);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function enter(who: 'raka' | 'sarah' | 'manual', address: string, secret: string) {
    setBusy(who);
    setError('');
    try {
      if (server.trim() && server.trim() !== apiUrl) await setApiUrl(server);
      await login(address, secret);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Tidak bisa masuk.');
      setShowServer(true);
    } finally {
      setBusy(null);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.navyDeep, paddingTop: insets.top + 28, paddingHorizontal: 28, paddingBottom: insets.bottom + 20 }}>
      <StatusBar style="light" />
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Logo size={62} />
          <Wordmark size={40} />
        </View>
        <Text style={{ fontFamily: type.extrabold, fontSize: 32, color: '#fff', letterSpacing: -0.8, marginTop: 28, lineHeight: 38 }}>
          Kamu yang bertemu,{'\n'}biar kami yang merencanakan.
        </Text>
        <Text style={{ fontFamily: type.regular, fontSize: 15, color: '#D2CCE4', marginTop: 14, lineHeight: 22 }}>
          Itinerary seharian di Jakarta, atau biar kami yang urus reservasi, tiket, dan transport.
        </Text>
      </View>

      {error ? (
        <Text style={{ fontFamily: type.medium, color: '#FFD0C8', marginBottom: 12, lineHeight: 20 }}>{error}</Text>
      ) : null}

      <Pressable
        onPress={() => enter('raka', 'raka@wandr.id', 'wandr123')}
        style={{ backgroundColor: '#fff', borderRadius: 18, paddingVertical: 14, paddingHorizontal: 16, marginBottom: 10 }}>
        {busy === 'raka' ? <ActivityIndicator color={colors.coral} /> : (
          <>
            <Text style={{ fontFamily: type.bold, fontSize: 16, color: colors.navy }}>Masuk sebagai Raka</Text>
            <Text style={{ fontFamily: type.medium, fontSize: 13, color: colors.muted, marginTop: 2 }}>Pemesan · bersama Nadia</Text>
          </>
        )}
      </Pressable>
      <Pressable
        onPress={() => enter('sarah', 'sarah@wandr.id', 'wandr123')}
        style={{ borderRadius: 18, paddingVertical: 14, paddingHorizontal: 16, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.35)' }}>
        {busy === 'sarah' ? <ActivityIndicator color="#fff" /> : (
          <>
            <Text style={{ fontFamily: type.bold, fontSize: 16, color: '#fff' }}>Masuk sebagai Sarah</Text>
            <Text style={{ fontFamily: type.medium, fontSize: 13, color: '#D5D0E6', marginTop: 2 }}>Mode planner</Text>
          </>
        )}
      </Pressable>

      <Pressable onPress={() => setShowManual((value) => !value)} style={{ marginTop: 16 }}>
        <Text style={{ fontFamily: type.semibold, color: '#fff', fontSize: 13.5 }}>Masuk dengan email</Text>
      </Pressable>
      {showManual ? (
        <View style={{ marginTop: 10, gap: 8 }}>
          <Field value={email} onChangeText={setEmail} placeholder="Email" autoCapitalize="none" />
          <Field value={password} onChangeText={setPassword} placeholder="Kata sandi" secureTextEntry />
          <Pressable onPress={() => enter('manual', email, password)} style={{ backgroundColor: colors.coral, borderRadius: 14, paddingVertical: 12, alignItems: 'center' }}>
            {busy === 'manual' ? <ActivityIndicator color="#fff" /> : <Text style={{ fontFamily: type.bold, color: '#fff' }}>Masuk</Text>}
          </Pressable>
        </View>
      ) : null}

      <Pressable onPress={() => setShowServer((value) => !value)} style={{ marginTop: 18 }}>
        <Text style={{ fontFamily: type.medium, color: '#B7B0D0', fontSize: 12.5 }}>Atur alamat server</Text>
      </Pressable>
      {showServer ? (
        <Field value={server} onChangeText={setServer} placeholder="http://192.168.1.10:8787" autoCapitalize="none" />
      ) : null}
      <Text style={{ fontFamily: type.regular, fontSize: 12, color: '#9C95B5', marginTop: 14, lineHeight: 18 }}>
        Pembayaran di aplikasi ini disimulasikan. Tidak ada dana yang ditarik.
      </Text>
    </View>
  );
}

function Field(props: ComponentProps<typeof TextInput>) {
  return (
    <TextInput
      {...props}
      placeholderTextColor="#B7B0D0"
      style={{
        backgroundColor: 'rgba(255,255,255,0.08)',
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingVertical: 12,
        color: '#fff',
        fontFamily: type.medium,
        marginTop: 8,
      }}
    />
  );
}

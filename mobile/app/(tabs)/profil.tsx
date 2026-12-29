import { useRouter } from 'expo-router';
import { useState, type ComponentProps } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '@/components/Logo';
import { Button, Pill } from '@/components/ui';
import { api } from '@/src/api';
import { useAuth } from '@/src/auth';
import { AREAS } from '@/src/format';
import { colors, shadow, type } from '@/src/theme';
import type { User } from '@/src/types';

export default function ProfilScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, token, logout, setUser } = useAuth();
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [companion, setCompanion] = useState(user?.companionName || '');
  const [note, setNote] = useState(user?.plannerNote || '');
  const [area, setArea] = useState(user?.areaHome || 'Jakarta Selatan');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!token) return;
    setSaving(true);
    setMessage('');
    try {
      const res = await api<{ user: User }>('/api/me', {
        method: 'PATCH',
        token,
        body: {
          displayName,
          companionName: companion,
          plannerNote: note,
          areaHome: area,
        },
      });
      setUser(res.user);
      setMessage('Tersimpan.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Belum tersimpan.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingTop: insets.top + 16, paddingHorizontal: 20, paddingBottom: 36 }}>
      <View style={{ alignItems: 'center' }}>
        <Avatar initials={user?.initials || 'W'} size={76} tint={user?.role === 'planner' ? '#7DCE9A' : colors.coral} />
        <Text style={{ fontFamily: type.extrabold, fontSize: 24, color: colors.ink, marginTop: 12 }}>{user?.name}</Text>
        <Text style={{ fontFamily: type.medium, color: colors.muted, marginTop: 4 }}>{user?.email}</Text>
        {user?.title ? <Text style={{ fontFamily: type.semibold, color: colors.coral, marginTop: 4 }}>{user.title}</Text> : null}
      </View>

      {user?.role !== 'planner' ? (
        <View style={[{ backgroundColor: '#fff', borderRadius: 22, padding: 16, marginTop: 22 }, shadow]}>
          <Label>Nama di beranda</Label>
          <Field value={displayName} onChangeText={setDisplayName} />
          <Label>Nama pendamping</Label>
          <Field value={companion} onChangeText={setCompanion} placeholder="Nadia" />
          <Label>Area rumah</Label>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {AREAS.map((item) => (
              <Pill key={item} label={item.replace('Jakarta ', 'Jkt ')} selected={area === item} onPress={() => setArea(item)} />
            ))}
          </View>
          <Label>Catatan tetap untuk planner</Label>
          <Field value={note} onChangeText={setNote} multiline placeholder="Suka kopi, hindari keramaian." />
          <View style={{ marginTop: 16 }}>
            <Button label="Simpan profil" onPress={save} loading={saving} />
          </View>
          {message ? <Text style={{ fontFamily: type.medium, color: colors.muted, marginTop: 8, textAlign: 'center' }}>{message}</Text> : null}
        </View>
      ) : (
        <View style={[{ backgroundColor: '#fff', borderRadius: 22, padding: 16, marginTop: 22 }, shadow]}>
          <Text style={{ fontFamily: type.regular, color: colors.ink, lineHeight: 21 }}>
            Kamu masuk sebagai planner. Antrean ada di Beranda, status reservasi diubah lewat Kelola, dan revisi klien masuk ke Chat.
          </Text>
          <Pressable onPress={() => router.push('/(tabs)')} style={{ marginTop: 12 }}>
            <Text style={{ fontFamily: type.bold, color: colors.coral }}>Buka antrean</Text>
          </Pressable>
        </View>
      )}

      <Pressable onPress={logout} style={{ marginTop: 22, alignItems: 'center' }}>
        <Text style={{ fontFamily: type.bold, color: colors.coral, fontSize: 16 }}>Keluar</Text>
      </Pressable>
      <Text style={{ fontFamily: type.regular, fontSize: 12.5, color: colors.faint, textAlign: 'center', marginTop: 16, lineHeight: 18 }}>
        Pembayaran disimulasikan. Tidak ada kartu, QRIS sungguhan, atau dana yang bergerak.
      </Text>
    </ScrollView>
  );
}

function Label({ children }: { children: string }) {
  return <Text style={{ fontFamily: type.semibold, fontSize: 13, color: colors.muted, marginTop: 14, marginBottom: 8 }}>{children}</Text>;
}

function Field(props: ComponentProps<typeof TextInput>) {
  return (
    <TextInput
      {...props}
      placeholderTextColor={colors.faint}
      style={{
        backgroundColor: colors.field,
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontFamily: type.medium,
        fontSize: 15,
        color: colors.ink,
        minHeight: props.multiline ? 80 : undefined,
        textAlignVertical: props.multiline ? 'top' : 'center',
      }}
    />
  );
}

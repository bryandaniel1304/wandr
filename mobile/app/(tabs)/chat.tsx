import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChatThread } from '@/components/ChatThread';
import { Avatar } from '@/components/Logo';
import { EmptyState } from '@/components/ui';
import { api } from '@/src/api';
import { useAuth } from '@/src/auth';
import { chatClock, formatShortDate } from '@/src/format';
import { useSelection } from '@/src/selection';
import { colors, shadow, type } from '@/src/theme';
import type { Conversation } from '@/src/types';

export default function ChatScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { token, user } = useAuth();
  const { chatId, setChatId, setBookingId } = useSelection();
  const [items, setItems] = useState<Conversation[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [listMode, setListMode] = useState(false);

  const load = useCallback(async () => {
    if (!token) return;
    const res = await api<{ conversations: Conversation[] }>('/api/conversations', { token });
    setItems(res.conversations);
    setLoaded(true);
  }, [token]);

  useFocusEffect(useCallback(() => {
    load().catch(() => setLoaded(true));
  }, [load]));

  useEffect(() => {
    if (chatId == null && items.length === 1) setChatId(items[0].bookingId);
  }, [items, chatId, setChatId]);

  const openId = chatId && items.some((item) => item.bookingId === chatId) ? chatId : items.length === 1 ? items[0].bookingId : null;

  if (!loaded) {
    return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  }

  if (!items.length) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + 24, paddingHorizontal: 24 }}>
        <Text style={{ fontFamily: type.extrabold, fontSize: 28, color: colors.ink }}>Chat</Text>
        <EmptyState
          title="Planner-mu muncul di sini"
          body="Setelah rencana dibayar, Sarah menyapa dan mengirim draf itinerary."
          action={user?.role === 'planner' ? undefined : 'Mulai Rencana'}
          onAction={() => router.push('/buat')}
        />
      </View>
    );
  }

  if (listMode || !openId || !token || !user) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 24 }}>
        <Text style={{ fontFamily: type.extrabold, fontSize: 28, color: colors.ink, marginBottom: 14 }}>Chat</Text>
        {items.map((item) => (
          <Pressable
            key={item.bookingId}
            onPress={() => { setChatId(item.bookingId); setListMode(false); }}
            style={[{ backgroundColor: '#fff', borderRadius: 18, padding: 14, marginBottom: 10, flexDirection: 'row', gap: 12 }, shadow]}>
            <Avatar initials={item.otherInitials} size={46} tint={user?.role === 'planner' ? colors.navy : '#7DCE9A'} />
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontFamily: type.bold, fontSize: 15.5, color: colors.ink }}>{item.otherName}</Text>
                <Text style={{ fontFamily: type.medium, fontSize: 12, color: colors.faint }}>{chatClock(item.lastAt)}</Text>
              </View>
              <Text style={{ fontFamily: type.medium, fontSize: 12.5, color: colors.muted, marginTop: 2 }}>{item.title} · {formatShortDate(item.date)}</Text>
              <Text numberOfLines={1} style={{ fontFamily: type.regular, fontSize: 13.5, color: colors.ink, marginTop: 4 }}>{item.lastBody}</Text>
            </View>
            {item.unread ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.coral, marginTop: 6 }} /> : null}
          </Pressable>
        ))}
      </ScrollView>
    );
  }

  return (
    <ChatThread
      bookingId={openId}
      token={token}
      viewerRole={user.role}
      showListButton={items.length > 1}
      onShowList={() => setListMode(true)}
      onOpenBooking={(id) => {
        setBookingId(id);
        router.push('/(tabs)/rencana');
      }}
    />
  );
}

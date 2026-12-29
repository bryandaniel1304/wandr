import Ionicons from '@expo/vector-icons/Ionicons';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '@/components/Logo';
import { tap } from '@/components/ui';
import { api } from '@/src/api';
import { chatClock, chatDayLabel } from '@/src/format';
import { colors, type } from '@/src/theme';
import type { Booking, ChatMessage } from '@/src/types';

const QUICK = [
  'Boleh ganti museum-nya jadi yang ada pameran seni kontemporer?',
  'Bisa lebih hemat, budget-nya ketat.',
  'Tolong geser sunset ke jam 18.00.',
  'Tambahin jalan santai di taman, ya.',
];

export function ChatThread({
  bookingId,
  token,
  viewerRole,
  onOpenBooking,
  onShowList,
  showListButton,
}: {
  bookingId: number;
  token: string;
  viewerRole: 'user' | 'planner';
  onOpenBooking: (id: number) => void;
  onShowList?: () => void;
  showListButton?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [sheet, setSheet] = useState(false);
  const [help, setHelp] = useState(false);

  const load = useCallback(async () => {
    const [detail, thread] = await Promise.all([
      api<{ booking: Booking }>(`/api/bookings/${bookingId}`, { token }),
      api<{ messages: ChatMessage[] }>(`/api/bookings/${bookingId}/messages`, { token }),
    ]);
    setBooking(detail.booking);
    setMessages(thread.messages);
  }, [bookingId, token]);

  useEffect(() => {
    let alive = true;
    setError('');
    load().catch((err: Error) => {
      if (alive) setError(err.message);
    });
    const timer = setInterval(() => {
      load().catch(() => undefined);
    }, 4000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [load]);

  useEffect(() => {
    const timer = setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 60);
    return () => clearTimeout(timer);
  }, [messages, typing]);

  async function send(body: string) {
    const clean = body.trim();
    if (!clean || sending) return;
    setText('');
    setSheet(false);
    setSending(true);
    setError('');
    const optimistic: ChatMessage = {
      id: -Date.now(),
      bookingId,
      senderId: 0,
      senderRole: viewerRole,
      senderName: '',
      senderInitials: '',
      body: clean,
      attachment: null,
      createdAt: new Date().toISOString(),
    };
    setMessages((current) => [...current, optimistic]);
    if (viewerRole !== 'planner') setTyping(true);
    try {
      const [result] = await Promise.all([
        api<{ messages: ChatMessage[] }>(`/api/bookings/${bookingId}/messages`, {
          method: 'POST',
          token,
          body: { body: clean },
        }),
        wait(viewerRole === 'planner' ? 180 : 800),
      ]);
      setMessages(result.messages);
    } catch (err) {
      setMessages((current) => current.filter((item) => item.id !== optimistic.id));
      setText(clean);
      setError(err instanceof Error ? err.message : 'Pesan belum terkirim.');
    } finally {
      setTyping(false);
      setSending(false);
    }
  }

  const other = viewerRole === 'planner' ? booking?.user : booking?.planner;
  const title = viewerRole === 'planner' ? other?.displayName || 'Pemesan' : 'Kak Sarah';
  const subtitle = viewerRole === 'planner'
    ? `${booking?.title || 'Rencana'} · pemesan`
    : 'Planner Wandr · online';

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ paddingTop: Math.max(insets.top, 10), paddingHorizontal: 16, paddingBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff' }}>
        {showListButton && onShowList ? (
          <Pressable onPress={onShowList} hitSlop={8}>
            <Ionicons name="chevron-back" size={22} color={colors.ink} />
          </Pressable>
        ) : null}
        <Avatar initials={other?.initials || (viewerRole === 'planner' ? 'RN' : 'SA')} size={42} tint={viewerRole === 'planner' ? colors.navy : '#7DCE9A'} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: type.bold, fontSize: 16, color: colors.ink }}>{title}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 1 }}>
            {viewerRole !== 'planner' ? <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: colors.green }} /> : null}
            <Text style={{ fontFamily: type.medium, fontSize: 12.5, color: colors.muted }}>{subtitle}</Text>
          </View>
        </View>
        <Pressable onPress={() => setHelp(true)} hitSlop={8}>
          <Ionicons name="call-outline" size={22} color={colors.ink} />
        </Pressable>
      </View>

      <ScrollView ref={scrollRef} contentContainerStyle={{ padding: 16, paddingBottom: 12 }} onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}>
        {messages.length === 0 && !error ? <ActivityIndicator color={colors.coral} style={{ marginTop: 24 }} /> : null}
        {messages.map((message, index) => {
          const previous = messages[index - 1];
          const showDay = !previous || chatDayLabel(previous.createdAt) !== chatDayLabel(message.createdAt);
          const mine = message.senderRole === viewerRole;
          return (
            <View key={message.id}>
              {showDay ? (
                <View style={{ alignSelf: 'center', backgroundColor: '#ECE8F3', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4, marginBottom: 12 }}>
                  <Text style={{ fontFamily: type.semibold, fontSize: 12, color: colors.muted }}>{chatDayLabel(message.createdAt)}</Text>
                </View>
              ) : null}
              <View style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '84%', marginBottom: 10 }}>
                <View
                  style={{
                    backgroundColor: mine ? '#FFE4DC' : '#fff',
                    borderRadius: 18,
                    borderTopRightRadius: mine ? 6 : 18,
                    borderTopLeftRadius: mine ? 18 : 6,
                    paddingHorizontal: 14,
                    paddingVertical: 10,
                  }}>
                  <Text style={{ fontFamily: type.regular, fontSize: 14.5, color: colors.ink, lineHeight: 21 }}>{message.body}</Text>
                  {message.attachment ? (
                    <Pressable
                      onPress={() => onOpenBooking(message.attachment!.bookingId)}
                      style={{ marginTop: 10, backgroundColor: mine ? '#fff' : colors.bg, borderRadius: 14, padding: 10, flexDirection: 'row', gap: 10 }}>
                      <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: colors.coral, alignItems: 'center', justifyContent: 'center' }}>
                        <Ionicons name="map" size={18} color="#fff" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontFamily: type.bold, fontSize: 13.5, color: colors.ink }}>{message.attachment.title}</Text>
                        <Text style={{ fontFamily: type.medium, fontSize: 12.5, color: colors.muted, marginTop: 2 }}>{message.attachment.subtitle}</Text>
                        <Text style={{ fontFamily: type.bold, fontSize: 12.5, color: colors.coral, marginTop: 4 }}>{message.attachment.cta} →</Text>
                      </View>
                    </Pressable>
                  ) : null}
                </View>
                <Text style={{ fontFamily: type.medium, fontSize: 11, color: colors.faint, marginTop: 4, alignSelf: mine ? 'flex-end' : 'flex-start' }}>
                  {chatClock(message.createdAt)}
                </Text>
              </View>
            </View>
          );
        })}
        {typing ? (
          <View style={{ alignSelf: 'flex-start', backgroundColor: '#fff', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 8 }}>
            <Text style={{ fontFamily: type.bold, color: colors.faint, letterSpacing: 2 }}>• • •</Text>
          </View>
        ) : null}
        {error ? <Text style={{ fontFamily: type.medium, color: colors.coral, marginTop: 6 }}>{error}</Text> : null}
      </ScrollView>

      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, paddingHorizontal: 12, paddingTop: 8, paddingBottom: 10, backgroundColor: '#fff' }}>
        <Pressable
          onPress={() => { tap(); setSheet(true); }}
          style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: colors.field, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="add" size={22} color={colors.ink} />
        </Pressable>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Tulis pesan..."
          placeholderTextColor={colors.faint}
          multiline
          style={{
            flex: 1,
            maxHeight: 110,
            minHeight: 42,
            backgroundColor: colors.field,
            borderRadius: 21,
            paddingHorizontal: 16,
            paddingTop: 10,
            paddingBottom: 10,
            fontFamily: type.medium,
            fontSize: 15,
            color: colors.ink,
          }}
        />
        <Pressable
          onPress={() => send(text)}
          style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: colors.coral, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="send" size={18} color="#fff" />
        </Pressable>
      </View>

      <Modal visible={sheet} transparent animationType="fade" onRequestClose={() => setSheet(false)}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(28,21,51,0.28)', justifyContent: 'flex-end' }} onPress={() => setSheet(false)}>
          <Pressable style={{ backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 18 }} onPress={() => undefined}>
            <Text style={{ fontFamily: type.bold, fontSize: 16, color: colors.ink, marginBottom: 10 }}>Minta revisi</Text>
            {QUICK.map((item) => (
              <Pressable key={item} onPress={() => send(item)} style={{ paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.line }}>
                <Text style={{ fontFamily: type.medium, fontSize: 14.5, color: colors.ink }}>{item}</Text>
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      </Modal>

      <Modal visible={help} transparent animationType="fade" onRequestClose={() => setHelp(false)}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(28,21,51,0.28)', justifyContent: 'flex-end' }} onPress={() => setHelp(false)}>
          <View style={{ backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 22 }}>
            <Text style={{ fontFamily: type.bold, fontSize: 18, color: colors.ink }}>Siaga hari-H lewat chat</Text>
            <Text style={{ fontFamily: type.regular, fontSize: 14.5, color: colors.muted, marginTop: 8, lineHeight: 21 }}>
              Sarah membalas di percakapan ini. Panggilan telepon tidak diaktifkan, jadi tidak ada nomor yang dihubungi.
            </Text>
            <Pressable onPress={() => setHelp(false)} style={{ marginTop: 16 }}>
              <Text style={{ fontFamily: type.bold, color: colors.coral }}>Mengerti</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </KeyboardAvoidingView>
  );
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

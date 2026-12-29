import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

type SelectionValue = {
  bookingId: number | null;
  setBookingId: (id: number | null) => void;
  chatId: number | null;
  setChatId: (id: number | null) => void;
};

const SelectionContext = createContext<SelectionValue | null>(null);

export function SelectionProvider({ children }: { children: ReactNode }) {
  const [bookingId, setBookingId] = useState<number | null>(null);
  const [chatId, setChatId] = useState<number | null>(null);
  const value = useMemo(
    () => ({ bookingId, setBookingId, chatId, setChatId }),
    [bookingId, chatId],
  );
  return <SelectionContext.Provider value={value}>{children}</SelectionContext.Provider>;
}

export function useSelection() {
  const ctx = useContext(SelectionContext);
  if (!ctx) throw new Error('Selection missing');
  return ctx;
}

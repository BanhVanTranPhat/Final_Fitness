import { Slot, Stack } from "expo-router";
import { FavoritesProvider } from "../context/favorites-context";
import { HistoryProvider } from "../context/history-context";

export default function RootLayout() {
  return (
    <FavoritesProvider>
      <HistoryProvider>
        <Slot />
      </HistoryProvider>
    </FavoritesProvider>
  );
}

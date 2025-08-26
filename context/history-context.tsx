import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface CompletedExerciseEntry {
  id: string;
  name: string;
  gifUrl: string;
  completedAt: number; // epoch ms
}

interface HistoryContextValue {
  history: CompletedExerciseEntry[];
  addCompletion: (
    entry: Omit<CompletedExerciseEntry, "completedAt">
  ) => Promise<void>;
  clearHistory: () => Promise<void>;
}

const HistoryContext = createContext<HistoryContextValue | undefined>(
  undefined
);

const STORAGE_KEY = "history.v1";

export const HistoryProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [history, setHistory] = useState<CompletedExerciseEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as CompletedExerciseEntry[];
          setHistory(Array.isArray(parsed) ? parsed : []);
        }
      } catch {
      } finally {
        setHydrated(true);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(history)).catch(() => {});
  }, [history, hydrated]);

  const addCompletion = useCallback(
    async (entry: Omit<CompletedExerciseEntry, "completedAt">) => {
      setHistory((prev) => [{ ...entry, completedAt: Date.now() }, ...prev]);
    },
    []
  );

  const clearHistory = useCallback(async () => {
    setHistory([]);
  }, []);

  const value = useMemo(
    () => ({ history, addCompletion, clearHistory }),
    [history, addCompletion, clearHistory]
  );

  return (
    <HistoryContext.Provider value={value}>{children}</HistoryContext.Provider>
  );
};

export const useHistoryLog = (): HistoryContextValue => {
  const ctx = useContext(HistoryContext);
  if (!ctx)
    throw new Error("useHistoryLog must be used within HistoryProvider");
  return ctx;
};

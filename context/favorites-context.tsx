import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface FavoriteExercise {
  id: string;
  name: string;
  gifUrl: string;
  [key: string]: any;
}

interface FavoritesContextValue {
  favorites: Record<string, FavoriteExercise>;
  isFavorite: (id: string) => boolean;
  addFavorite: (exercise: FavoriteExercise) => Promise<void>;
  removeFavorite: (id: string) => Promise<void>;
  toggleFavorite: (exercise: FavoriteExercise) => Promise<void>;
}

const FavoritesContext = createContext<FavoritesContextValue | undefined>(
  undefined
);

const STORAGE_KEY = "favorites.v1";

export const FavoritesProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [favorites, setFavorites] = useState<Record<string, FavoriteExercise>>(
    {}
  );
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Record<string, FavoriteExercise>;
          setFavorites(parsed || {});
        }
      } catch (e) {
        // noop
      } finally {
        setHydrated(true);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(favorites)).catch(
      () => {}
    );
  }, [favorites, hydrated]);

  const isFavorite = useCallback(
    (id: string) => Boolean(favorites[id]),
    [favorites]
  );

  const addFavorite = useCallback(async (exercise: FavoriteExercise) => {
    setFavorites((prev) => ({ ...prev, [exercise.id]: exercise }));
  }, []);

  const removeFavorite = useCallback(async (id: string) => {
    setFavorites((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  }, []);

  const toggleFavorite = useCallback(async (exercise: FavoriteExercise) => {
    setFavorites((prev) => {
      const exists = prev[exercise.id];
      if (exists) {
        const copy = { ...prev };
        delete copy[exercise.id];
        return copy;
      }
      return { ...prev, [exercise.id]: exercise };
    });
  }, []);

  const value = useMemo(
    () => ({
      favorites,
      isFavorite,
      addFavorite,
      removeFavorite,
      toggleFavorite,
    }),
    [favorites, isFavorite, addFavorite, removeFavorite, toggleFavorite]
  );

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = (): FavoritesContextValue => {
  const ctx = useContext(FavoritesContext);
  if (!ctx)
    throw new Error("useFavorites must be used within FavoritesProvider");
  return ctx;
};

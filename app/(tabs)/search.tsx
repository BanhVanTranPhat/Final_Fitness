import React, { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Stack, useRouter } from "expo-router";
import { Image } from "expo-image";
import { fetchExercisesByName, Exercise } from "../../lib/exerciseDB";

export default function SearchScreen() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Exercise[]>([]);
  const [error, setError] = useState<string | null>(null);

  const canSearch = useMemo(() => q.trim().length >= 2, [q]);

  const onSearch = useCallback(async () => {
    if (!canSearch) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchExercisesByName(q.trim());
      setResults(data);
    } catch (e) {
      setError("Không thể tìm kiếm.");
    } finally {
      setLoading(false);
    }
  }, [q, canSearch]);

  const renderItem = ({ item }: { item: Exercise }) => (
    <TouchableOpacity
      style={styles.item}
      onPress={() => router.push(`/exerciseDetail/${item.id}`)}
    >
      <Image
        source={{ uri: item.gifUrl, cache: "force-cache" as any }}
        style={styles.thumb}
        contentFit="cover"
      />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text numberOfLines={1} style={styles.title}>
          {item.name}
        </Text>
        <Text numberOfLines={1} style={styles.meta}>
          {item.target} • {item.bodyPart}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: "Tìm kiếm" }} />
      <View style={styles.searchRow}>
        <TextInput
          style={styles.input}
          placeholder="Nhập tên bài tập (≥ 2 ký tự)"
          placeholderTextColor="#999"
          value={q}
          onChangeText={setQ}
          autoCapitalize="none"
          autoCorrect={false}
          onSubmitEditing={onSearch}
          returnKeyType="search"
        />
        <TouchableOpacity
          disabled={!canSearch || loading}
          onPress={onSearch}
          style={[styles.btn, (!canSearch || loading) && { opacity: 0.6 }]}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnText}>Tìm</Text>
          )}
        </TouchableOpacity>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <FlatList
        data={results}
        keyExtractor={(it) => it.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  searchRow: { flexDirection: "row", padding: 16, gap: 8 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    paddingHorizontal: 12,
    color: "#111827",
  },
  btn: {
    backgroundColor: "#111827",
    paddingHorizontal: 16,
    borderRadius: 10,
    justifyContent: "center",
  },
  btnText: { color: "#fff", fontWeight: "700" },
  error: { color: "red", marginHorizontal: 16 },
  item: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    backgroundColor: "#f9fafb",
    borderRadius: 12,
    marginBottom: 10,
  },
  thumb: { width: 64, height: 64, borderRadius: 8, backgroundColor: "#eee" },
  title: { fontWeight: "700", color: "#111827", textTransform: "capitalize" },
  meta: { marginTop: 4, color: "#6b7280" },
});

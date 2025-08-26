import React from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Stack, useRouter } from "expo-router";
import { Image } from "expo-image";
import { useFavorites } from "../../context/favorites-context";

export default function FavoritesScreen() {
  const router = useRouter();
  const { favorites } = useFavorites();
  const data = Object.values(favorites);

  const renderItem = ({ item }: any) => (
    <TouchableOpacity
      style={styles.item}
      onPress={() => router.push(`/exerciseDetail/${item.id}`)}
    >
      <Image
        source={{ uri: item.gifUrl }}
        style={styles.image}
        contentFit="cover"
      />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          #{item.id}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: "Yêu thích" }} />
      {data.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Chưa có bài tập yêu thích</Text>
        </View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 16 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  empty: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyText: { color: "#666" },
  item: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    elevation: 2,
  },
  image: { width: 72, height: 72, borderRadius: 8, backgroundColor: "#f0f0f0" },
  info: { flex: 1, marginLeft: 12, justifyContent: "center" },
  name: { fontSize: 16, fontWeight: "600", color: "#222" },
  meta: { marginTop: 4, fontSize: 12, color: "#777" },
});

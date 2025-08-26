import React, { useMemo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useHistoryLog } from "../../../context/history-context";

const formatDateTime = (epochMs: number) => {
  const d = new Date(epochMs);
  return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  })}`;
};

const HistoryItem = ({
  name,
  gifUrl,
  completedAt,
}: {
  name: string;
  gifUrl: string;
  completedAt: number;
}) => (
  <View style={styles.historyItem}>
    <Image source={{ uri: gifUrl }} style={styles.thumb} />
    <View style={{ flex: 1, marginLeft: 12 }}>
      <Text style={styles.itemTitle} numberOfLines={1}>
        {name}
      </Text>
      <Text style={styles.itemSub}>{formatDateTime(completedAt)}</Text>
    </View>
  </View>
);

const HistoryScreen = () => {
  const router = useRouter();
  const { history, clearHistory } = useHistoryLog();
  const data = useMemo(() => history, [history]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.replace("/(tabs)/profile/userprofile")}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>History</Text>
        <TouchableOpacity onPress={clearHistory} style={styles.clearBtn}>
          <Text style={styles.clearText}>Clear</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={data}
        keyExtractor={(item, idx) => `${item.id}-${item.completedAt}-${idx}`}
        renderItem={({ item }) => (
          <HistoryItem
            name={item.name}
            gifUrl={item.gifUrl}
            completedAt={item.completedAt}
          />
        )}
        contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
        ListEmptyComponent={
          <Text style={{ textAlign: "center", color: "#666", marginTop: 24 }}>
            Chưa có lịch sử
          </Text>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#FF9500",
  },
  clearBtn: { marginLeft: "auto" },
  clearText: { color: "white", fontWeight: "600" },
  backButton: {
    marginRight: 10,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
  },
  historyItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    marginVertical: 8,
    borderRadius: 10,
    backgroundColor: "#f9fafb",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  thumb: { width: 64, height: 64, borderRadius: 8, backgroundColor: "#eee" },
  itemTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
    textTransform: "capitalize",
  },
  itemSub: { fontSize: 12, color: "#6b7280", marginTop: 4 },
  dateTime: {
    fontSize: 16,
    fontWeight: "bold",
  },
  date: {
    fontSize: 14,
    color: "gray",
  },
  totalTime: {
    fontSize: 14,
    color: "gray",
  },
  note: {
    fontSize: 14,
    color: "gray",
  },
});

export default HistoryScreen;

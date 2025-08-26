// fitness-app-v0.2/app/exercises/[bodyPart].tsx
import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Image,
  TextInput,
} from "react-native";
import { useLocalSearchParams, Stack, useRouter } from "expo-router";
import { fetchExercisesByBodyPart, Exercise } from "../../lib/exerciseDB"; // Đảm bảo có hàm này và đường dẫn đúng
import { StatusBar } from "expo-status-bar";

export default function BodyPartExercisesScreen() {
  const router = useRouter();
  const { bodyPart } = useLocalSearchParams<{ bodyPart: string }>(); // Lấy tên nhóm cơ
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Decode tên nhóm cơ phòng trường hợp có ký tự đặc biệt
  const decodedBodyPart = bodyPart ? decodeURIComponent(bodyPart) : "";
  const capitalizedBodyPart = decodedBodyPart
    ? decodedBodyPart.charAt(0).toUpperCase() + decodedBodyPart.slice(1)
    : "Bài tập";

  useEffect(() => {
    if (!decodedBodyPart) {
      setError("Không có tên nhóm cơ.");
      setLoading(false);
      return;
    }

    const loadExercises = async () => {
      setLoading(true);
      setError(null);
      try {
        console.log(`Đang tải bài tập cho nhóm cơ: ${decodedBodyPart}`);
        const data = await fetchExercisesByBodyPart(decodedBodyPart);
        if (data && data.length > 0) {
          setExercises(data);
        } else {
          setError(
            `Không tìm thấy bài tập nào cho nhóm cơ "${capitalizedBodyPart}".`
          );
        }
      } catch (err) {
        console.error(err);
        setError("Không thể tải danh sách bài tập. Vui lòng thử lại.");
      } finally {
        setLoading(false);
      }
    };

    loadExercises();
  }, [decodedBodyPart]); // Chạy lại khi decodedBodyPart thay đổi

  const handlePressExercise = (exerciseId: string) => {
    // Chuyển hướng đến màn hình chi tiết bài tập kiểu workout
    router.push(`/exerciseDetail/${exerciseId}`);
  };

  const renderExerciseItem = ({ item }: { item: Exercise }) => {
    return (
      <TouchableOpacity
        style={styles.itemContainer}
        onPress={() => handlePressExercise(item.id)}
      >
        {/* Có thể hiển thị ảnh nhỏ nếu muốn, hoặc chỉ text */}
        <Image source={{ uri: item.gifUrl }} style={styles.itemImage} />
        <View style={styles.itemTextContainer}>
          <Text style={styles.itemTitle}>
            {item.name.charAt(0).toUpperCase() + item.name.slice(1)}
          </Text>
          <Text style={styles.itemSubtitle}>Mục tiêu: {item.target}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const uniqueTargets = useMemo(
    () => Array.from(new Set(exercises.map((e) => e.target))).sort(),
    [exercises]
  );
  const uniqueEquipments = useMemo(
    () => Array.from(new Set(exercises.map((e) => e.equipment))).sort(),
    [exercises]
  );
  const [selectedTarget, setSelectedTarget] = useState<string | null>(null);
  const [selectedEquipment, setSelectedEquipment] = useState<string | null>(
    null
  );

  const onRefresh = useCallback(async () => {
    if (!decodedBodyPart) return;
    setRefreshing(true);
    try {
      const data = await fetchExercisesByBodyPart(decodedBodyPart);
      setExercises(data || []);
    } catch (e) {
      // giữ nguyên lỗi cũ
    } finally {
      setRefreshing(false);
    }
  }, [decodedBodyPart]);

  const filtered = useMemo(() => {
    if (!query.trim()) return exercises;
    const q = query.trim().toLowerCase();
    let arr = exercises.filter(
      (e) =>
        e.name.toLowerCase().includes(q) || e.target.toLowerCase().includes(q)
    );
    if (selectedTarget) {
      arr = arr.filter((e) => e.target === selectedTarget);
    }
    if (selectedEquipment) {
      arr = arr.filter((e) => e.equipment === selectedEquipment);
    }
    return arr;
  }, [exercises, query, selectedTarget, selectedEquipment]);

  if (loading) {
    return (
      <View style={styles.center}>
        <Stack.Screen
          options={{ title: `Đang tải ${capitalizedBodyPart}...` }}
        />
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: "Lỗi" }} />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.goBackButton}
          onPress={() => router.back()}
        >
          <Text style={styles.goBackButtonText}>Quay lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      {/* Đặt title header bằng tên nhóm cơ + nút Back */}
      <Stack.Screen
        options={{
          title: capitalizedBodyPart,
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => router.back()}
              style={{ paddingHorizontal: 12, paddingVertical: 6 }}
            >
              <Text style={{ fontSize: 16 }}>Back</Text>
            </TouchableOpacity>
          ),
        }}
      />
      <FlatList
        data={filtered}
        renderItem={renderExerciseItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContentContainer}
        refreshing={refreshing}
        onRefresh={onRefresh}
        ListHeaderComponent={
          <View style={styles.searchContainer}>
            <Image
              source={require("../../assets/images/icon.png")}
              style={styles.searchIcon}
            />
            <TextInput
              placeholder={`Tìm trong ${capitalizedBodyPart}...`}
              placeholderTextColor="#999"
              value={query}
              onChangeText={setQuery}
              style={styles.searchInput}
              autoCapitalize="none"
              autoCorrect={false}
              clearButtonMode="while-editing"
            />
            {/* Filter chips */}
            <View style={styles.filterRow}>
              <FlatList
                data={uniqueTargets}
                keyExtractor={(t) => t}
                horizontal
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    onPress={() =>
                      setSelectedTarget((prev) => (prev === item ? null : item))
                    }
                    style={[
                      styles.chip,
                      selectedTarget === item && styles.chipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selectedTarget === item && styles.chipTextActive,
                      ]}
                    >
                      {item}
                    </Text>
                  </TouchableOpacity>
                )}
              />
            </View>
            <View style={styles.filterRow}>
              <FlatList
                data={uniqueEquipments}
                keyExtractor={(t) => t}
                horizontal
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    onPress={() =>
                      setSelectedEquipment((prev) =>
                        prev === item ? null : item
                      )
                    }
                    style={[
                      styles.chip,
                      selectedEquipment === item && styles.chipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selectedEquipment === item && styles.chipTextActive,
                      ]}
                    >
                      {item}
                    </Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f8f8", // Màu nền sáng hơn
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    backgroundColor: "#f8f8f8",
  },
  listContentContainer: {
    padding: 15,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    elevation: 2,
  },
  searchIcon: { width: 18, height: 18, tintColor: "#888" },
  searchInput: {
    marginLeft: 8,
    color: "#666",
  },
  filterRow: {
    marginTop: 10,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#f3f4f6",
    borderRadius: 999,
    marginRight: 8,
  },
  chipActive: {
    backgroundColor: "#111827",
  },
  chipText: { color: "#374151", textTransform: "capitalize" },
  chipTextActive: { color: "#fff" },
  itemContainer: {
    backgroundColor: "#fff",
    flexDirection: "row", // Hiển thị ảnh và text cạnh nhau
    alignItems: "center",
    padding: 15,
    marginBottom: 15,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  itemImage: {
    width: 60, // Ảnh nhỏ hơn
    height: 60,
    marginRight: 15,
    borderRadius: 5, // Bo góc ảnh
    backgroundColor: "#eee", // Nền chờ
  },
  itemTextContainer: {
    flex: 1, // Cho phép text chiếm phần còn lại
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    textTransform: "capitalize",
    marginBottom: 3,
  },
  itemSubtitle: {
    fontSize: 14,
    color: "#666",
    textTransform: "capitalize",
  },
  errorText: {
    fontSize: 16,
    color: "red",
    textAlign: "center",
    marginBottom: 20,
  },
  goBackButton: {
    marginTop: 20,
    paddingVertical: 10,
    paddingHorizontal: 25,
    backgroundColor: "#007AFF",
    borderRadius: 20,
  },
  goBackButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});

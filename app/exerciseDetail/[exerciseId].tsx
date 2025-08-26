// fitness-app-v0.2/app/exerciseDetail/[exerciseId].tsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Image,
  TouchableOpacity, // Thêm TouchableOpacity
  ScrollView,
} from "react-native";
import { useLocalSearchParams, Stack, useRouter } from "expo-router"; // Thêm useRouter
import { StatusBar } from "expo-status-bar";
import { useFavorites } from "../../context/favorites-context";
import { useHistoryLog } from "../../context/history-context";
import { Heart } from "lucide-react-native";

// Đường dẫn đến fetch và type Exercise
import { fetchExerciseById, Exercise } from "../../lib/exerciseDB"; // Đảm bảo đường dẫn đúng

// Đổi tên component để phản ánh chức năng mới (tùy chọn)
export default function ExercisePlaybackScreen() {
  // Lấy exerciseId từ tham số URL
  const { exerciseId } = useLocalSearchParams<{ exerciseId: string }>();
  const router = useRouter(); // Khởi tạo router

  // State cho chi tiết bài tập
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false); // State cho nút
  const { isFavorite, toggleFavorite } = useFavorites();
  const { addCompletion } = useHistoryLog();

  // Effect để tải chi tiết bài tập
  useEffect(() => {
    const loadExerciseDetail = async () => {
      if (!exerciseId) {
        setError("Không có ID bài tập.");
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        console.log(`Đang tải chi tiết cho exercise ID: ${exerciseId}`);
        const data = await fetchExerciseById(exerciseId);
        if (data) {
          setExercise(data);
        } else {
          setError("Không tìm thấy chi tiết bài tập.");
        }
      } catch (err) {
        console.error("Lỗi tải chi tiết:", err);
        setError("Không thể tải chi tiết bài tập. Vui lòng thử lại.");
      } finally {
        setLoading(false);
      }
    };

    loadExerciseDetail();
  }, [exerciseId]);

  // Viết hoa chữ cái đầu của tên bài tập
  const capitalizedName = exercise?.name
    ? exercise.name.charAt(0).toUpperCase() + exercise.name.slice(1)
    : "Bài tập"; // Title mặc định ngắn gọn hơn

  // Hàm xử lý khi nhấn "Hoàn thành"
  const handleComplete = async () => {
    if (isProcessing || !exercise) return;
    setIsProcessing(true);
    try {
      await addCompletion({
        id: exercise.id,
        name: exercise.name,
        gifUrl: exercise.gifUrl,
      });
    } finally {
      setTimeout(() => {
        router.back();
      }, 250);
    }
  };

  // Hàm xử lý khi nhấn "Bỏ qua"
  const handleSkip = () => {
    if (isProcessing || !exercise) return;
    console.log(`Bỏ qua bài tập (điều hướng): ${exercise.name}`);
    // Logic điều hướng sau khi bỏ qua
    router.back(); // Quay lại màn hình trước đó
  };

  // ---- Hiển thị Loading ----
  if (loading) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: "Đang tải..." }} />
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  // ---- Hiển thị Lỗi ----
  if (error) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: "Lỗi" }} />
        <Text style={styles.errorText}>{error}</Text>
        {/* Thêm nút quay lại nếu muốn */}
        <TouchableOpacity
          style={styles.goBackButton}
          onPress={() => router.back()}
        >
          <Text style={styles.goBackButtonText}>Quay lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ---- Trường hợp không tìm thấy bài tập ----
  if (!exercise) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: "Không tìm thấy" }} />
        <Text style={styles.errorText}>
          Không tìm thấy dữ liệu cho bài tập này.
        </Text>
        <TouchableOpacity
          style={styles.goBackButton}
          onPress={() => router.back()}
        >
          <Text style={styles.goBackButtonText}>Quay lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ---- Hiển thị chính ----
  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      {/* Đặt title header + nút Back */}
      <Stack.Screen
        options={{
          title: capitalizedName,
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

      {/* Nút yêu thích */}
      <TouchableOpacity
        onPress={() =>
          toggleFavorite({
            id: exercise.id,
            name: exercise.name,
            gifUrl: exercise.gifUrl,
          })
        }
        style={styles.favButton}
        activeOpacity={0.9}
      >
        <Heart
          color={isFavorite(exercise.id) ? "#e11d48" : "#999"}
          fill={isFavorite(exercise.id) ? "#e11d48" : "transparent"}
          size={24}
        />
        <Text style={styles.favText}>
          {isFavorite(exercise.id) ? "Bỏ yêu thích" : "Yêu thích"}
        </Text>
      </TouchableOpacity>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Ảnh GIF */}
        <Image
          source={{ uri: exercise.gifUrl, cache: "force-cache" as any }}
          style={styles.exerciseImage}
          resizeMode="contain"
        />

        {/* Tên bài tập */}
        <Text style={styles.exerciseName}>{capitalizedName}</Text>

        {/* Tags cơ bản */}
        <View style={styles.tagsRow}>
          <View style={[styles.tag, { backgroundColor: "#eef2ff" }]}>
            <Text style={[styles.tagText, { color: "#3730a3" }]}>
              Body: {exercise.bodyPart}
            </Text>
          </View>
          <View style={[styles.tag, { backgroundColor: "#ecfeff" }]}>
            <Text style={[styles.tagText, { color: "#155e75" }]}>
              Target: {exercise.target}
            </Text>
          </View>
          <View style={[styles.tag, { backgroundColor: "#fef9c3" }]}>
            <Text style={[styles.tagText, { color: "#854d0e" }]}>
              Equip: {exercise.equipment}
            </Text>
          </View>
        </View>

        {/* Cơ phụ */}
        {exercise.secondaryMuscles?.length ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Cơ phụ</Text>
            <View style={styles.chipsRow}>
              {exercise.secondaryMuscles.map((m) => (
                <View key={m} style={styles.chip}>
                  <Text style={styles.chipText}>{m}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {/* Hướng dẫn */}
        {exercise.instructions?.length ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Hướng dẫn</Text>
            {exercise.instructions.map((ins, idx) => (
              <View key={idx} style={styles.instructionRow}>
                <Text style={styles.bullet}>{idx + 1}.</Text>
                <Text style={styles.instruction}>{ins}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>

      {/* Hàng nút bấm */}
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.button, styles.skipButton]}
          onPress={handleSkip}
          disabled={isProcessing}
        >
          <Text style={[styles.buttonText, styles.skipButtonText]}>Bỏ qua</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.completeButton]}
          onPress={handleComplete}
          disabled={isProcessing}
        >
          {isProcessing ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.buttonText}>Hoàn thành</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

// --- Styles --- (Dựa trên workout.js và điều chỉnh)
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 10,
    backgroundColor: "#fff", // Nền trắng
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 120,
  },
  center: {
    // Style cho loading/error
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff",
  },
  exerciseImage: {
    width: "100%",
    aspectRatio: 1,
    marginBottom: 20,
    backgroundColor: "#f0f0f0",
  },
  exerciseName: {
    fontSize: 22, // Cỡ chữ vừa phải
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 16,
    color: "#333",
    textTransform: "capitalize",
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "center",
    marginBottom: 18,
  },
  tag: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  tagText: {
    fontWeight: "600",
    textTransform: "capitalize",
  },
  section: {
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#222",
    marginBottom: 8,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    backgroundColor: "#f3f4f6",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  chipText: {
    color: "#374151",
    textTransform: "capitalize",
    fontWeight: "500",
  },
  instructionRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 6,
  },
  bullet: {
    width: 20,
    color: "#6b7280",
    marginTop: 1,
    textAlign: "right",
    marginRight: 6,
  },
  instruction: {
    flex: 1,
    color: "#374151",
    lineHeight: 20,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-around", // Phân bố đều nút
    width: "100%", // Chiếm toàn bộ chiều rộng
    position: "absolute", // Đặt ở dưới cùng
    bottom: 40, // Khoảng cách từ đáy
    left: 20, // Cần thêm padding container hoặc left/right cho buttonRow
    right: 20,
  },
  favButton: {
    position: "absolute",
    top: 40,
    right: 20,
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 24,
    paddingVertical: 8,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  favText: {
    marginLeft: 8,
    fontWeight: "600",
    color: "#333",
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    minWidth: 130, // Chiều rộng tối thiểu
    elevation: 2,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  skipButton: {
    backgroundColor: "#eee",
  },
  completeButton: {
    backgroundColor: "#007AFF",
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  },
  skipButtonText: {
    color: "#333",
  },
  errorText: {
    fontSize: 16,
    color: "red",
    textAlign: "center",
    marginBottom: 20, // Thêm khoảng cách trước nút Quay lại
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

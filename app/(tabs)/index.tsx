import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { getCurrentUser } from "../../lib/auth";
import { Bell, User as User2 } from "lucide-react-native";
import { UserEmail } from "../(auth)";
import { LinearGradient } from "expo-linear-gradient";

const goalMap: Record<string, string> = {
  lose_weight: "Giảm cân",
  gain_muscle: "Tăng cơ",
  maintain: "Duy trì",
  improve_health: "Cải thiện sức khỏe",
};

export default function HomeScreen() {
  const [user, setUser] = useState<any>();
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const handleProfile = async () => {
    router.replace("/(tabs)/profile/userprofile");
  };
  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const result = await getCurrentUser(UserEmail);
      if (result.success && result.data) {
        setUser(result.data[0]);
      } else {
        // Nếu không có người dùng đăng nhập, chuyển hướng đến trang đăng nhập
        router.replace("/(auth)");
      }
    } catch (error) {
      console.error("Error checking user:", error);
      router.replace("/(auth)");
    } finally {
      setIsLoading(false);
    }
  };

  const handleNavigateToWorkout = () => {
    // router.push("./workout-list");
  };

  const firstName = useMemo(() => {
    const name = user?.full_name || "Người dùng";
    return name.split(" ")[0];
  }, [user]);

  const greetingText = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 11) return "Chào buổi sáng";
    if (hour < 18) return "Chào buổi chiều";
    return "Chào buổi tối";
  }, []);

  const recommendation = useMemo(() => {
    const goal: string | null = user?.goal_type ?? null;
    switch (goal) {
      case "lose_weight":
        return "Cardio nhẹ 20 phút + Full body 3 hiệp";
      case "gain_muscle":
        return "Tập nhóm cơ lớn: Ngực/Lưng 4×10";
      case "maintain":
        return "Đi bộ 6k bước + Mobility 10 phút";
      case "improve_health":
        return "Yoga/Stretching 15 phút để thư giãn";
      default:
        return "Khởi động 10 phút rồi tập Full body";
    }
  }, [user]);

  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#ffffff", "#f0f7ff"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.greeting}>
          <Text style={styles.hello}>{greetingText},</Text>
          <Text style={styles.name}>{firstName}</Text>
          <Text style={styles.goalText} numberOfLines={1}>
            Mục tiêu:{" "}
            {user?.goal_type ? goalMap[user.goal_type] : "Cải thiện sức khỏe"}
          </Text>
        </View>
        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.iconButton}>
            <Bell size={22} color="#1F2937" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.avatar} onPress={handleProfile}>
            <Text style={styles.avatarText}>
              {(firstName?.[0] || "U").toUpperCase()}
            </Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <View style={styles.statsCard}>
        <Text style={styles.cardTitle}>Hoạt động hàng ngày</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Bước đi</Text>
            <Text style={styles.statValue}>8,000</Text>
            <Text style={styles.statUnit}>bước</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Calorie</Text>
            <Text style={styles.statValue}>300</Text>
            <Text style={styles.statUnit}>kcal</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Nhịp tim</Text>
            <Text style={styles.statValue}>77</Text>
            <Text style={styles.statUnit}>bpm</Text>
          </View>
        </View>
      </View>

      <View style={styles.workoutCard}>
        <Text style={styles.workoutTitle}>Gợi ý cho bạn</Text>
        <Text style={styles.workoutSubtitle}>{recommendation}</Text>
        <TouchableOpacity
          style={styles.startButton}
          onPress={handleNavigateToWorkout}
        >
          <Text style={styles.startButtonText}>Bắt đầu</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#e0e7ff",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#3730a3",
  },
  container: {
    flex: 1,
    backgroundColor: "#F3F4F6",
    padding: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    paddingTop: 60,
    backgroundColor: "transparent",
  },
  greeting: {
    flex: 1,
  },
  hello: {
    fontSize: 16,
    color: "#6B7280",
  },
  name: {
    fontSize: 24,
    color: "#1F2937",
    marginTop: 4,
  },
  goalText: {
    marginTop: 6,
    color: "#4b5563",
  },
  headerIcons: {
    flexDirection: "row",
    gap: 12,
  },
  iconButton: {
    width: 40,
    height: 40,
    backgroundColor: "#F3F4F6",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  statsCard: {
    margin: 20,
    padding: 20,
    backgroundColor: "#fff",
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    color: "#1F2937",
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statItem: {
    alignItems: "center",
  },
  statLabel: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    color: "#1F2937",
  },
  statUnit: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 4,
  },
  workoutCard: {
    margin: 20,
    padding: 20,
    backgroundColor: "#111827",
    borderRadius: 16,
    shadowColor: "#111827",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  workoutTitle: {
    fontSize: 20,
    color: "#fff",
  },
  workoutSubtitle: {
    fontSize: 16,
    color: "#fff",
    opacity: 0.8,
    marginTop: 4,
  },
  startButton: {
    backgroundColor: "#fff",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignSelf: "flex-start",
    marginTop: 20,
  },
  startButtonText: {
    fontSize: 16,
    color: "#111827",
  },
  logoutButton: {
    backgroundColor: "#000",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 20,
  },
  logoutButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});

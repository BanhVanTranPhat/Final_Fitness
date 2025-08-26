// fitness-app-v0.2/lib/exerciseDB.ts - Đã sửa lỗi khai báo lại
import axios from "axios";
import Constants from "expo-constants";
// Đọc key: ưu tiên EXPO_PUBLIC_ env; bỏ qua chuỗi placeholder từ app.json (ví dụ: "process.env...")
const rawFromConfig = (Constants?.expoConfig as any)?.extra?.rapidApiKey as
  | string
  | undefined;
const apiKeyFromConfig =
  rawFromConfig &&
  typeof rawFromConfig === "string" &&
  !rawFromConfig.includes("process.env")
    ? rawFromConfig
    : "";
const apiKeyFromEnv =
  (process.env?.EXPO_PUBLIC_RAPIDAPI_EXERCISEDB_KEY as string | undefined) ||
  "";
const apiKey = apiKeyFromEnv || apiKeyFromConfig || "";

const apiHost = "exercisedb.p.rapidapi.com";
const baseUrl = "https://exercisedb.p.rapidapi.com";

// Thêm kiểm tra để đảm bảo key không rỗng trước khi tạo client
if (typeof apiKey !== "string" || !apiKey) {
  console.warn(
    "[ExerciseDB] RapidAPI key thiếu. Đặt EXPO_PUBLIC_RAPIDAPI_EXERCISEDB_KEY trong môi trường hoặc cung cấp extra.rapidApiKey hợp lệ."
  );
}

const api = axios.create({
  baseURL: baseUrl,
  headers: {
    "X-RapidAPI-Key": apiKey,
    "X-RapidAPI-Host": apiHost,
  },
});
// Định nghĩa kiểu dữ liệu trả về từ API (sẽ chi tiết hơn ở bước sau)
export interface Exercise {
  bodyPart: string;
  equipment: string;
  gifUrl: string;
  id: string;
  name: string;
  target: string;
  secondaryMuscles: string[];
  instructions: string[];
}

export const fetchBodyParts = async (): Promise<string[]> => {
  // Thêm kiểm tra key trước khi gọi API
  if (!apiKey) {
    return Promise.resolve([]);
  }
  try {
    const response = await api.get("/exercises/bodyPartList");
    return response.data;
  } catch (error) {
    console.error("Failed to fetch body parts:", error); // Giữ lại log lỗi
    return []; // Trả về mảng rỗng khi có lỗi
  }
};

export const fetchExercisesByBodyPart = async (
  bodyPart: string
): Promise<Exercise[]> => {
  try {
    if (!apiKey) return [];
    // Giới hạn số lượng bài tập trả về bằng param limit (ví dụ: 50) để tránh quá tải
    const response = await api.get(
      `/exercises/bodyPart/${encodeURIComponent(bodyPart)}?limit=50`
    );
    // console.log(`Exercises for ${bodyPart} Response:`, response.data); // Debugging
    return response.data;
  } catch (error) {
    console.error(
      `Failed to fetch exercises for body part ${bodyPart}:`,
      error
    );
    return [];
  }
};

export const fetchExerciseById = async (
  id: string
): Promise<Exercise | null> => {
  try {
    if (!apiKey) return null;
    const response = await api.get(`/exercises/exercise/${id}`);
    // console.log(`Exercise Detail for ${id} Response:`, response.data); // Debugging
    return response.data;
  } catch (error) {
    console.error(`Failed to fetch exercise with id ${id}:`, error);
    return null;
  }
};

export const fetchExercisesByName = async (
  name: string
): Promise<Exercise[]> => {
  try {
    if (!apiKey) return [];
    const response = await api.get(
      `/exercises/name/${encodeURIComponent(name)}`
    );
    return response.data || [];
  } catch (error) {
    console.error(`Failed to search exercises by name ${name}:`, error);
    return [];
  }
};

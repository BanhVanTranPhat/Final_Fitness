import axios from "axios";
import Constants from "expo-constants";
// Import type NutritionItem nếu bạn có map kết quả getFoodList về đúng type này
// import { NutritionItem } from '../types/nutrition'; // Đảm bảo đúng đường dẫn nếu dùng

// API Key và Base URL lấy từ .env (ưu tiên) hoặc từ app.json > extra
const API_KEY =
  process.env.EXPO_PUBLIC_SPOONACULAR_API_KEY ??
  (Constants.expoConfig?.extra?.spoonacularApiKey as string | undefined) ??
  "";

const SPOONACULAR_BASE_URL =
  process.env.EXPO_PUBLIC_SPOONACULAR_BASE_URL ??
  (Constants.expoConfig?.extra?.spoonacularBaseUrl as string | undefined) ??
  "https://api.spoonacular.com/recipes";

// Interface cho tham số tìm kiếm cơ bản
interface FoodParams {
  query: string;
  minCalories: number;
  maxCalories: number;
  diet: "vegetarian" | "non-vegetarian";
  number?: number;
}

// --- Interface cho chi tiết công thức (Đã thêm export) ---
export interface Ingredient {
  // Đã export
  id: number;
  aisle: string | null;
  image: string | null;
  consistency: string;
  name: string;
  nameClean: string | null;
  original: string;
  originalName: string;
  amount: number;
  unit: string;
  meta: string[];
  measures: {
    us: { amount: number; unitShort: string; unitLong: string };
    metric: { amount: number; unitShort: string; unitLong: string };
  };
}

export interface Step {
  // Đã export
  number: number;
  step: string;
  ingredients: {
    id: number;
    name: string;
    localizedName: string;
    image: string;
  }[];
  equipment: {
    id: number;
    name: string;
    localizedName: string;
    image: string;
  }[];
  length?: { number: number; unit: string };
}

export interface AnalyzedInstruction {
  // Đã export
  name: string;
  steps: Step[];
}

export interface RecipeDetail {
  // Đã export
  id: number;
  title: string;
  image: string;
  imageType?: string;
  servings: number;
  readyInMinutes: number;
  sourceUrl?: string;
  spoonacularSourceUrl?: string;
  healthScore?: number;
  summary?: string;
  cuisines?: string[];
  dishTypes?: string[];
  diets?: string[];
  occasions?: string[];
  instructions?: string;
  analyzedInstructions?: AnalyzedInstruction[];
  extendedIngredients?: Ingredient[];
}
// --- Kết thúc Interface chi tiết công thức ---

// Hàm getFoodList (Tìm kiếm món ăn/công thức cơ bản)
export const getFoodList = async ({
  query,
  minCalories,
  maxCalories,
  diet,
  number = 10, // Đặt giá trị mặc định
}: FoodParams) => {
  try {
    const response = await axios.get(`${SPOONACULAR_BASE_URL}/complexSearch`, {
      params: {
        apiKey: API_KEY,
        query,
        minCalories,
        maxCalories,
        diet: diet === "non-vegetarian" ? undefined : "vegetarian",
        addRecipeNutrition: true,
        number: number,
      },
    });
    // Xử lý map dữ liệu sang cấu trúc NutritionItem (hoặc kiểu khác nếu cần)
    return response.data.results.map((item: any) => ({
      id: item.id,
      title: item.title,
      image: item.image,
      // Giả sử vẫn trả về cấu trúc NutritionItem
      calories:
        item.nutrition?.nutrients?.find((n: any) => n.name === "Calories")
          ?.amount ?? 0,
      fat:
        item.nutrition?.nutrients?.find((n: any) => n.name === "Fat")?.amount ??
        0,
      protein:
        item.nutrition?.nutrients?.find((n: any) => n.name === "Protein")
          ?.amount ?? 0,
      carbs:
        item.nutrition?.nutrients?.find((n: any) => n.name === "Carbohydrates")
          ?.amount ?? 0,
    }));
  } catch (error) {
    console.error("Spoonacular API complexSearch error:", error);
    return [];
  }
};

// Hàm lấy chi tiết công thức theo ID
export const getRecipeDetails = async (
  recipeId: number
): Promise<RecipeDetail | null> => {
  if (!recipeId) {
    console.error("Recipe ID is required for getRecipeDetails");
    return null;
  }
  try {
    console.log(`Workspaceing details for recipe ID: ${recipeId}`);
    const response = await axios.get<RecipeDetail>(
      `${SPOONACULAR_BASE_URL}/${recipeId}/information`,
      {
        params: {
          apiKey: API_KEY,
          includeNutrition: false, // Tạm thời không lấy nutrition chi tiết
        },
      }
    );

    if (response.data) {
      console.log(`Workspaceed details:`, response.data.title);
      return response.data;
    } else {
      return null;
    }
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      console.error(
        `Spoonacular API getRecipeDetails error for ID ${recipeId}:`,
        error.response?.status,
        error.response?.data?.message || error.message
      );
    } else {
      console.error(
        `Spoonacular API getRecipeDetails error for ID ${recipeId}:`,
        error
      );
    }
    return null;
  }
};

import React, { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, ScrollView, SafeAreaView,
    ActivityIndicator, Image, Button // Giữ lại Button nếu muốn test
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';

// Import hàm API và các kiểu dữ liệu - ĐÃ CẬP NHẬT ĐƯỜNG DẪN
import { getRecipeDetails, RecipeDetail, Ingredient, Step } from '../../../lib/spoonacular'; // Đường dẫn đã thay đổi (thêm một cấp ../)

export default function RecipeDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ recipeId?: string }>();
  const recipeId = params.recipeId ? parseInt(params.recipeId, 10) : null;

  // State
  const [recipeDetails, setRecipeDetails] = useState<RecipeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // useEffect gọi API
  useEffect(() => {
    if (recipeId) {
      const fetchData = async () => {
        setLoading(true); setError(null); setRecipeDetails(null);
        try {
          const details = await getRecipeDetails(recipeId);
          if (details) { setRecipeDetails(details); }
          else { setError('Could not fetch recipe details.'); }
        } catch (err: any) { setError(err.message || 'An unexpected error occurred.'); }
        finally { setLoading(false); }
      };
      fetchData();
    } else { setError("Recipe ID not found."); setLoading(false); }
  }, [recipeId]);

  // --- Render Loading / Error / No Data ---
  if (loading) {
    return ( <SafeAreaView style={styles.safeArea}><Stack.Screen options={{ title: 'Loading Recipe...' }} /><View style={styles.centered}><ActivityIndicator size="large" color="#00C853" /><Text style={styles.loadingText}>Loading...</Text></View></SafeAreaView> );
  }
  if (error) {
     return ( <SafeAreaView style={styles.safeArea}><Stack.Screen options={{ title: 'Error' }} /><View style={styles.centered}><Text style={styles.errorText}>Error: {error}</Text><Button title="Go Back" onPress={() => router.back()} /></View></SafeAreaView> );
  }
  if (!recipeDetails) {
      return ( <SafeAreaView style={styles.safeArea}><Stack.Screen options={{ title: 'No Data' }} /><View style={styles.centered}><Text style={styles.errorText}>No recipe details available.</Text><Button title="Go Back" onPress={() => router.back()} /></View></SafeAreaView> );
   }

  // --- Render Chi tiết Công thức ---
  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Cấu hình Header */}
      <Stack.Screen
        options={{
          title: recipeDetails.title.substring(0, 25) + (recipeDetails.title.length > 25 ? '...' : ''), // Rút ngắn title hơn nữa nếu cần
          headerStyle: { backgroundColor: '#0D1B2A' },
          headerTintColor: '#E0E1DD',
          headerTitleStyle: { fontWeight: 'bold', fontSize: 16 },
        }}
      />

      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        {/* Ảnh công thức */}
        {recipeDetails.image && ( <Image source={{ uri: recipeDetails.image }} style={styles.recipeImage} resizeMode="cover"/> )}

        {/* Tiêu đề */}
        <Text style={styles.titleText}>{recipeDetails.title}</Text>

        {/* Thông tin cơ bản */}
        <View style={styles.basicInfoContainer}>
            <Text style={styles.basicInfoText}>Servings: {recipeDetails.servings ?? 'N/A'}</Text>
            <Text style={styles.basicInfoText}>Ready in: {recipeDetails.readyInMinutes ?? 'N/A'} min</Text>
        </View>

        {/* Nguyên liệu */}
        <View style={styles.sectionContainer}>
           <Text style={styles.sectionTitle}>Ingredients</Text>
           {recipeDetails.extendedIngredients && recipeDetails.extendedIngredients.length > 0 ? (
              recipeDetails.extendedIngredients.map((ing: Ingredient, i: number) => ( <Text key={`${ing.id}-${i}`} style={styles.ingredientText}>• {ing.original}</Text> ))
           ) : ( <Text style={styles.placeholderLabel}>No ingredients info.</Text> )}
        </View>

        {/* Hướng dẫn */}
        <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>Instructions</Text>
            {recipeDetails.analyzedInstructions && recipeDetails.analyzedInstructions.length > 0 && recipeDetails.analyzedInstructions[0]?.steps ? (
               recipeDetails.analyzedInstructions[0].steps.map((step: Step) => ( <View key={step.number} style={styles.stepContainer}><Text style={styles.stepNumber}>{step.number}.</Text><Text style={styles.stepText}>{step.step}</Text></View> ))
            ) : ( recipeDetails.instructions ? ( <Text style={styles.stepText}>{recipeDetails.instructions.replace(/<[^>]*>?/gm, '')}</Text> ) : ( <Text style={styles.placeholderLabel}>No instructions available.</Text> )
            )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

// --- Styles ---
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0D1B2A' }, centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  loadingText: { marginTop: 15, fontSize: 16, color: '#A9B4C2' }, errorText: { fontSize: 16, color: '#FCA5A5', textAlign: 'center', marginBottom: 20 },
  container: { flex: 1 }, scrollContent: { paddingBottom: 30 }, recipeImage: { width: '100%', height: 250, marginBottom: 20 },
  titleText: { fontSize: 24, fontWeight: 'bold', color: '#E0E1DD', marginBottom: 15, textAlign: 'center', paddingHorizontal: 15 },
  basicInfoContainer: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 25, paddingHorizontal: 15 }, basicInfoText: { fontSize: 15, color: '#A9B4C2' },
  sectionContainer: { marginBottom: 20, paddingHorizontal: 15 }, sectionTitle:{ fontSize: 20, fontWeight: '600', color: '#E0E1DD', marginBottom: 10, borderBottomWidth: 1, borderBottomColor: '#1B263B', paddingBottom: 5 },
  placeholderLabel: { color: '#A9B4C2', fontSize: 14, fontStyle: 'italic', textAlign: 'center', marginTop: 10 },
  ingredientText: { color: '#E0E1DD', fontSize: 15, lineHeight: 22, marginBottom: 6 },
  stepContainer: { flexDirection: 'row', marginBottom: 12, alignItems: 'flex-start' }, stepNumber: { color: '#A9B4C2', fontSize: 15, fontWeight: 'bold', marginRight: 8, minWidth: 20, lineHeight: 22 },
  stepText: { color: '#E0E1DD', fontSize: 15, lineHeight: 22, flex: 1 },
});
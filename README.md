<div align="center">

# Fitness App (Expo + React Native)

Ứng dụng theo dõi tập luyện và dinh dưỡng, hỗ trợ thư viện bài tập, gợi ý món ăn, yêu thích và lịch sử luyện tập. Xây dựng bằng Expo Router, TypeScript và Supabase.

</div>

---

## Tính năng chính

- Màn hình Trang chủ được cá nhân hóa: lời chào theo thời gian, mục tiêu của bạn, gợi ý tập luyện trong ngày
- Kho bài tập theo nhóm cơ, xem chi tiết động tác, hướng dẫn, cơ mục tiêu, thiết bị
- Tìm kiếm bài tập theo tên và bộ lọc
- Yêu thích bài tập, ghi nhận hoàn thành và lịch sử
- Dinh dưỡng: gợi ý công thức từ Spoonacular
- Điều hướng đa tab với Expo Router

## Công nghệ

- React Native + Expo 52, Expo Router 4
- TypeScript
- Supabase (Auth + Database)
- axios, expo-image, react-native-reanimated, lucide-react-native

## Yêu cầu

- Node.js >= 18
- Android Studio hoặc Xcode/Simulator để chạy bản dev

## Cài đặt & Chạy

1. Cài dependencies

```
npm install
```

2. Tạo file môi trường `.env` ở thư mục gốc:

```
EXPO_PUBLIC_RAPIDAPI_EXERCISEDB_KEY=your_exercisedb_key
EXPO_PUBLIC_SPOONACULAR_API_KEY=your_spoonacular_key
EXPO_PUBLIC_SPOONACULAR_BASE_URL=https://api.spoonacular.com/recipes
```

Lưu ý: Với Expo, mọi biến dùng ở client cần prefix `EXPO_PUBLIC_`.

3. Cấu hình Supabase trong `lib/supabase.ts` (URL/anon key) và đảm bảo bảng `users` khớp với file `DATABASE.md`.

4. Khởi động dự án

```
npm run start
```

Chọn Android/iOS/Web để chạy. Nếu dùng Dev Client (khuyến nghị):

```
npx expo run:android
# hoặc
npx expo run:ios
```

Sau khi build dev client xong, lần sau chỉ cần `npm run start` và "Reload" app.

## Cấu trúc thư mục

```
app/               # Màn hình, điều hướng (Expo Router)
  (tabs)/          # Các tab chính: Trang chủ, Bài tập, Dinh dưỡng, ...
  exercises/       # Danh sách bài tập theo nhóm cơ
  exerciseDetail/  # Chi tiết bài tập
components/        # Thành phần UI dùng chung
context/           # Favorites, History, ...
lib/               # API clients (exerciseDB, spoonacular), auth, supabase
assets/            # Ảnh, biểu tượng
```

## Các script hữu ích

```
npm run start      # Chạy Metro/Expo
npm run android    # Mở trên Android
npm run ios        # Mở trên iOS
npm run web        # Chạy web
npm run lint       # Kiểm tra lint
```

## Ghi chú cấu hình API

- `lib/spoonacular.ts` đã đọc API key và base URL từ biến môi trường (`EXPO_PUBLIC_SPOONACULAR_*`) và fallback sang `app.json > extra` nếu cần.
- Đừng commit khóa thật lên GitHub. Sử dụng `.env` (đã ignore trong `.gitignore`).

git
import { supabase } from "./supabase";

export interface SignUpData {
  email: string;
  password: string;
  fullName: string;
  gender: "male" | "female";
  birthDate: string;
  height: number;
  weight: number;
  goalWeight: number;
  goalType: "lose_weight" | "gain_muscle" | "maintain" | "improve_health";
}

export interface SignInData {
  email: string;
  password: string;
}

export interface UpdateData {
  fullName: string;
  gender: "male" | "female";
  birthDate: string;
}

// Lưu trữ OTP tạm thời (trong thực tế nên lưu vào database)
const otpStore = new Map<string, { otp: string; expiry: number }>();

// ... existing code ...

export async function signUp(data: SignUpData) {
  try {
    // Bước 1: Tạo user auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
    });

    if (authError) throw authError;

    // Bước 2: Tạo profile KHÔNG có password_hash
    const { error: profileError } = await supabase.from("users").insert({
      id: authData.user?.id,
      email: data.email,
      full_name: data.fullName,
      gender: data.gender,
      birth_date: data.birthDate,
      height: data.height,
      weight: data.weight,
      goal_weight: data.goalWeight,
      goal_type: data.goalType,
      daily_calorie_goal: 2000,
      // XÓA DÒNG NÀY: password_hash: data.password
    });

    if (profileError) {
      console.error("Error creating profile:", profileError);
    }

    return { success: true, user: authData.user };
  } catch (error) {
    console.error("Error signing up:", error);
    return { success: false, error };
  }
}

// ... existing code ...

export async function signIn(data: SignInData) {
  try {
    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error) throw error;

    // Kiểm tra xem user profile đã tồn tại chưa
    const { data: existingUser } = await supabase
      .from("users")
      .select()
      .eq("id", authData.user?.id)
      .single();

    // Nếu chưa có profile, tạo mới
    if (!existingUser) {
      const { error: profileError } = await supabase.from("users").insert({
        id: authData.user?.id,
        email: data.email,
        full_name: "", // Sẽ update sau
        gender: null,
        birth_date: null,
        height: null,
        weight: null,
        goal_weight: null,
        goal_type: null,
        daily_calorie_goal: 2000,
        password_hash: data.password,
      });

      if (profileError) {
        console.error("Error creating user profile:", profileError);
        // Không throw error, vì user đã sign in thành công
      }
    }

    return { success: true, user: authData.user };
  } catch (error) {
    console.error("Error signing in:", error);
    return { success: false, error };
  }
}

export async function signOut() {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return { success: true };
  } catch (error) {
    console.error("Error signing out:", error);
    return { success: false, error };
  }
}

export async function getCurrentUser(email: string) {
  try {
    const { data, error } = await supabase
      .from("users")
      .select()
      .eq("email", email);
    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error("Error getting current user:", error);
    return { success: false, error };
  }
}

// Hàm tạo và gửi OTP
export async function sendOTP(email: string) {
  try {
    // Gửi email với OTP
    const { data, error } = await supabase.auth.signInWithOtp({
      email: email,
      options: {
        shouldCreateUser: false, // Không tạo user mới nếu chưa tồn tại
      },
    });

    if (error) throw error;

    return { success: true };
  } catch (error) {
    console.error("Error sending OTP:", error);
    return { success: false, error };
  }
}

// Hàm xác thực OTP
export async function verifyOTP(email: string, token: string) {
  try {
    const { data, error } = await supabase.auth.verifyOtp({
      email: email,
      token: token,
      type: "email",
    });

    if (error) throw error;

    return { success: true, session: data.session };
  } catch (error) {
    console.error("Error verifying OTP:", error);
    return { success: false, error };
  }
}

export async function updateUserPassword(newPassword: string) {
  try {
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) throw error;

    return { success: true, data };
  } catch (error) {
    console.error("Error updating user password:", error);
    return { success: false, error };
  }
}
export async function updateUserProfile(data: UpdateData, email: string) {
  try {
    const { data: updateData, error } = await supabase
      .from("users")
      .update(
        {
          full_name: data.fullName,
          gender: data.gender,
          birth_date: data.birthDate,
        },
        { count: "exact" }
      )
      .eq("email", email);
    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error("Error updating user:", error);
    return { success: false, error };
  }
}

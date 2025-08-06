import icons from "@/constants/icons";
import { createEmail, GoogleLogin } from "@/utils/appwrite"; 
import { useGlobalContext } from "@/utils/global-provider";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Link, Redirect, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from "react-native";

export default function Signup() {
  const { refetch, isLoading, isLoggedin } = useGlobalContext();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isAuthenticating, setIsAuthenticating] = useState(false); 
  const router = useRouter();

  
  if (!isLoading && isLoggedin) return <Redirect href="/(tabs)/(home)" />;

  const handleSignup = async () => {
    if (!name || !email || !password) {
      Alert.alert("Error", "Please fill in all fields.");
      return;
    }

    setIsAuthenticating(true);
    try {
      
      const result = await createEmail({ email, password, name }); 
      if (result) {
        await refetch();
        router.replace("/(tabs)/(home)");
      } else {
       
        Alert.alert("Signup Failed", "Could not create account or log in automatically.");
      }
    } catch (error: any) {
      console.error("Signup error:", error);
      Alert.alert("Signup Failed", error.message || "An unexpected error occurred during signup.");
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleGoogleSignup = async () => {
    setIsAuthenticating(true); 
    try {
      const result = await GoogleLogin(); 
      if (result) {
        await refetch();
        router.replace("/(tabs)/(home)");
      } else {
       
        Alert.alert("Signup Failed", "Google signup was cancelled or failed.");
      }
    } catch (error: any) {
      console.error("Google signup error:", error);
      Alert.alert("Google Signup Failed", error.message || "An unexpected error occurred during Google signup.");
    } finally {
      setIsAuthenticating(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <LinearGradient colors={["#008f7a", "#00bfa6"]} style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.logoContainer}>
            <Image
              source={require("@/assets/Vector.png")}
              style={styles.logoImage}
            />
            <Text style={styles.title}>HealthMate</Text>
          </View>
          <View style={styles.subContainer}>
            <View style={styles.content}>
              <View style={styles.headerContainer}>
                <Text style={styles.welcomeText}>Create Account</Text>
                <Text style={styles.subtitle}>Sign up to get started</Text>
              </View>

              <View style={styles.formContainer}>
                <View style={styles.inputGroup}>
                  <View style={styles.inputWrapper}>
                    <Ionicons
                      name="person-outline"
                      size={20}
                      color="#666"
                      style={styles.inputIcon}
                    />
                    <TextInput
                      style={styles.input}
                      placeholder="Enter your full name"
                      value={name}
                      onChangeText={setName}
                      placeholderTextColor="#9CA3AF"
                      editable={!isAuthenticating} 
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <View style={styles.inputWrapper}>
                    <Ionicons
                      name="mail-outline"
                      size={20}
                      color="#666"
                      style={styles.inputIcon}
                    />
                    <TextInput
                      style={styles.input}
                      placeholder="Enter your email"
                      value={email}
                      onChangeText={setEmail}
                      autoCapitalize="none"
                      keyboardType="email-address"
                      placeholderTextColor="#9CA3AF"
                      editable={!isAuthenticating}
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <View style={styles.inputWrapper}>
                    <Ionicons
                      name="lock-closed-outline"
                      size={20}
                      color="#666"
                      style={styles.inputIcon}
                    />
                    <TextInput
                      style={styles.input}
                      placeholder="Create a password"
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry
                      placeholderTextColor="#9CA3AF"
                      editable={!isAuthenticating} 
                    />
                  </View>
                </View>
              </View>

              <TouchableOpacity
                style={styles.button}
                onPress={handleSignup}
                disabled={isAuthenticating} 
              >
                {isAuthenticating ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text style={styles.buttonText}>Create Account</Text>
                )}
              </TouchableOpacity>

              <View style={styles.dividerContainer}>
                <View style={styles.divider} />
                <Text style={styles.dividerText}>or continue with</Text>
                <View style={styles.divider} />
              </View>

              <View style={styles.socialButtonsContainer}>
                <TouchableOpacity
                  onPress={handleGoogleSignup}
                  style={styles.socialButton}
                  disabled={isAuthenticating}
                >
                  {isAuthenticating ? ( 
                    <ActivityIndicator size="small" color="#000000" />
                  ) : (
                    <>
                      <Image style={styles.googleIcon} source={icons.google} />
                      <Text style={styles.socialButtonText}>Google</Text>
                    </>
                  )}
                </TouchableOpacity>

                <TouchableOpacity style={styles.socialButton} disabled={isAuthenticating}>
                  <Ionicons name="logo-apple" size={24} color="#000000" />
                  <Text style={styles.socialButtonText}>Apple</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.footerContainer}>
                <Text style={styles.footerText}>Already have an account?</Text>
                <Link href="/(auth)/sign-in" asChild>
                  <TouchableOpacity disabled={isAuthenticating}>
                    <Text style={styles.link}>Sign in</Text>
                  </TouchableOpacity>
                </Link>
              </View>
              <View className="mt-10" style={styles.footerContainer}>
                <Text className="text-gray-500 xl:text-left">©HealthMate</Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 30,
  },
  logoImage: {
    width: 80,
    height: 80,
    resizeMode: "contain",
    tintColor: "white",
  },
  subContainer: {
    flex: 1,
    backgroundColor: "white",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 24,
    paddingTop: 32,
  },
  scrollContent: {
    paddingTop: 100,
    flexGrow: 1,
  },
  content: {
    gap: 24,
  },
  headerContainer: {
    gap: 8,
    alignItems: "center",
  },
  title: {
    fontSize: 36,
    fontWeight: "bold",
    color: "white",
    marginTop: 16,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1F2937",
  },
  subtitle: {
    fontSize: 16,
    color: "#6B7280",
  },
  formContainer: {
    gap: 16,
  },
  inputGroup: {
    gap: 8,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 16,
    backgroundColor: "#F9FAFB",
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    height: 50,
    fontSize: 16,
    color: "#1F2937",
  },
  googleIcon: {
    width: 20,
    height: 20,
  },
  button: {
    height: 50,
    backgroundColor: "#00bfa6",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#00bfa6",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 8,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: "#E5E7EB",
  },
  dividerText: {
    marginHorizontal: 16,
    color: "#6B7280",
    fontSize: 14,
  },
  socialButtonsContainer: {
    flexDirection: "row",
    gap: 16,
  },
  socialButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 50,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    backgroundColor: "white",
    gap: 8,
  },
  socialButtonText: {
    fontSize: 16,
    color: "#1F2937",
    fontWeight: "500",
  },
  footerContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
  },
  footerText: {
    color: "#6B7280",
    fontSize: 14,
  },
  link: {
    color: "#00bfa6",
    fontWeight: "600",
    fontSize: 14,
  },
});

import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as LocalAuthentication from "expo-local-authentication";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");

export default function AuthScreen() {
  const [hasBiometrics, setHasBiometrics] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();


  const checkBiometrics = async () => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      const supported =
        await LocalAuthentication.supportedAuthenticationTypesAsync();

      console.log("Biometric Check - Has Hardware:", hasHardware);
      console.log("Biometric Check - Is Enrolled:", isEnrolled);
      console.log("Biometric Check - Supported Types:", supported);

      
      const biometricSupportedAndEnrolled =
        hasHardware &&
        isEnrolled &&
        (supported.includes(
          LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION
        ) ||
          supported.includes(
            LocalAuthentication.AuthenticationType.FINGERPRINT
          ));

      setHasBiometrics(biometricSupportedAndEnrolled);
    } catch (err) {
      console.error("Error checking biometrics:", err);
    
      setHasBiometrics(false);
      setError("Unable to check biometrics. Please use PIN.");
    }
  };


  useEffect(() => {
    checkBiometrics();
  }, []);

  
  const authenticated = async () => {
    try {
      setIsAuthenticating(true);
      setError(null); 

      const auth = await LocalAuthentication.authenticateAsync({
        promptMessage: "Authenticate to access your health records",
        fallbackLabel: "Use device PIN",
        cancelLabel: "Cancel",
        disableDeviceFallback: false, 
      });

      console.log("Authentication Result:", auth);

      if (auth.success) {
        router.replace("/health-records"); 
      } else {
       
        let errorMessage = "Authentication failed: Please try again.";
        if (auth.error) {
          
          switch (auth.error) {
            case "user_cancel":
              errorMessage = "Authentication cancelled by user.";
              break;
            case "lockout":
              errorMessage =
                "Too many attempts. Biometrics locked. Use device PIN.";
              break;
            case "no_biometrics":
              errorMessage = "No biometrics enrolled or available.";
              break;
            case "not_enrolled":
              errorMessage =
                "Biometrics not set up. Please enable in device settings.";
              break;
            case "not_available":
              errorMessage =
                "Biometric authentication not available on this device.";
              break;
            case "system_cancel":
              errorMessage = "Authentication cancelled by system.";
              break;
            case "app_cancel":
              errorMessage = "Authentication cancelled by app.";
              break;
            case "passcode_not_set":
              errorMessage =
                "Device passcode not set. Please enable in device settings.";
              break;
            default:
              errorMessage = `Authentication failed: ${auth.error}.`;
          }
        }
        setError(errorMessage);
      }
    } catch (err: any) {
      console.error("Authentication Error:", err);
      setError("An unexpected error occurred during authentication.");
    } finally {
      setIsAuthenticating(false); 
    }
  };

 
  const handleRetry = () => {
    setError(null); 
    authenticated(); 
  };

  return (
    <LinearGradient colors={["#008f7a", "#00bfa6"]} style={styles.container}>
      <View style={styles.content}>
       
        <View style={styles.iconContainer}>
          
          <Image
            source={require("../../../../assets/Vector.png")}
            style={styles.logoImage}
          />
        </View>
        <Text style={styles.title}>HealthMate</Text>
        <Text style={styles.subtitle}>Your health companion</Text>

        {/* Authentication Card */}
        <View style={styles.card}>
          <Text style={styles.welcomeText}>Welcome</Text>
          <Text style={styles.instructionText}>
            {hasBiometrics
              ? "Use Face ID / Touch ID to access your health records"
              : "Enter your PIN to access your health records"}
          </Text>

          {/* Authentication Button */}
          <TouchableOpacity
            style={[styles.button, isAuthenticating && styles.buttonDisabled]}
            onPress={authenticated}
            disabled={isAuthenticating}
            accessibilityLabel={
              isAuthenticating
                ? "Verifying authentication"
                : hasBiometrics
                ? "Authenticate with biometrics"
                : "Authenticate with device PIN"
            }
          >
            <Ionicons
              name={hasBiometrics ? "finger-print-outline" : "keypad-outline"}
              size={24}
              color="white"
              style={styles.buttonIcon}
            />
            {isAuthenticating ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text style={styles.buttonText}>
                {hasBiometrics ? "Authenticate" : "Enter PIN"}
              </Text>
            )}
          </TouchableOpacity>

          {/* Error Message Display */}
          {error && (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle" size={20} color={"#f44336"} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Retry Button (appears after an error) */}
          {error && (
            <TouchableOpacity
              style={styles.retryButton}
              onPress={handleRetry}
              accessibilityLabel="Try authentication again"
            >
              <Text style={styles.retryButtonText}>Try Again</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  iconContainer: {
    marginBottom: 20,
  },
  logoImage: {
    width: 100, // Adjust size as needed
    height: 100, // Adjust size as needed
    resizeMode: "contain",
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    color: "white",
    textAlign: "center",
    marginBottom: 10,
    textShadowColor: "rgba(0, 0, 0, 0.2)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  subtitle: {
    fontSize: 18,
    color: "rgba(255, 255, 255, 0.9)",
    marginBottom: 40,
    textAlign: "center",
  },
  card: {
    backgroundColor: "white",
    borderRadius: 20,
    padding: 30,
    width: width - 40,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
  },
  instructionText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 30,
  },
  button: {
    backgroundColor: "#4CAF50",
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 30,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  buttonIcon: {
    marginRight: 10,
  },
  errorContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    padding: 10,
    backgroundColor: "#ffebee",
    borderRadius: 8,
    width: "100%",
    justifyContent: "center",
  },
  errorText: {
    marginLeft: 8,
    fontSize: 14,
    color: "#f44336",
    flexShrink: 1, // Allow text to wrap
  },
  retryButton: {
    marginTop: 15,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    backgroundColor: "#e0e0e0",
  },
  retryButtonText: {
    color: "#333",
    fontWeight: "600",
  },
});

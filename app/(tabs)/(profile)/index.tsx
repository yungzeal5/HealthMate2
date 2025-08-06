import { config, logoutUser, storage } from "@/utils/appwrite"; // Ensure logoutUser, config, storage are imported
import { useGlobalContext } from "@/utils/global-provider"; // Assuming your global context path
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native"; // Import useFocusEffect
import * as FileSystem from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useCallback, useState } from "react"; // Import useCallback
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { ID } from "react-native-appwrite";
import { useTabBar } from "../_layout"; // Assuming this path is correct

const { height, width } = Dimensions.get("window");


async function uploadImageToAppwrite(
  localUri: string,
  userId: string,
  bucketId: string
): Promise<string | null> {
  try {
    const fileInfo = await FileSystem.getInfoAsync(localUri);
    if (!fileInfo.exists) {
      Alert.alert("Upload Error", "Selected file does not exist.");
      return null;
    }

    // Read the file as base64 to create a proper Blob-like structure for Appwrite SDK
    const base64 = await FileSystem.readAsStringAsync(localUri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    const fileName = localUri.split("/").pop() || `profile_${Date.now()}.jpg`;
    const fileType = `image/${fileName.split(".").pop() || "jpeg"}`; // Infer type from extension

    // Appwrite SDK's createFile expects a File object or a Blob.
    // For React Native, we often construct it manually or use a library that provides Blob polyfill.
    // The current SDK version might directly accept a URI for local files, but a safer approach is to use a Blob.
    // For simplicity and direct compatibility with Appwrite SDK, we'll construct a mock File object.
    const fileToUpload = {
      name: fileName,
      type: fileType,
      size: fileInfo.size,
      uri: localUri, // Appwrite SDK might handle this directly for RN
    };

    // If the above `fileToUpload` doesn't work, you might need a more robust Blob polyfill:
    // const blob = await new Promise((resolve, reject) => {
    //   const xhr = new XMLHttpRequest();
    //   xhr.onload = function() { resolve(xhr.response); };
    //   xhr.onerror = function() { reject(new TypeError('Network request failed')); };
    //   xhr.responseType = 'blob';
    //   xhr.open('GET', localUri, true);
    //   xhr.send(null);
    // });

    const uploadedFile = await storage.createFile(
      bucketId, // Use the passed bucketId
      ID.unique(),
      fileToUpload as any, // Cast to any if TypeScript complains about File type
      ["role:member"] // Permissions: only authenticated members can read/write this file
    );

    // Get the preview URL
    const imageUrl = storage.getFilePreview(bucketId, uploadedFile.$id);

    return imageUrl.href;
  } catch (error: any) {
    console.error("Image upload failed:", error);
    Alert.alert(
      "Upload Failed",
      `Could not upload image: ${error.message || "Unknown error"}`
    );
    return null;
  }
}

interface MenuItem {
  id: number;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  isLogout?: boolean;
  action?: () => void;
  route?: string; // Add route for navigation
}

const ProfileScreen = () => {
  const { user, refetch } = useGlobalContext(); // Destructure refetch from global context
  const { scrollY } = useTabBar();
  const [isUploading, setIsUploading] = useState(false);

  // Use useFocusEffect to re-fetch user data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      // If user data is not null, force a refetch to get latest avatar etc.
      if (user) {
        refetch();
      }
      return () => {}; // Cleanup function
    }, [user, refetch]) // Depend on user and refetch
  );

  const pickImage = async () => {
    // Request media library permissions
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Denied",
        "Sorry, we need camera roll permissions to make this work!"
      );
      return;
    }

    // Launch image library
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images, // Use MediaTypeOptions
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const localUri = result.assets[0].uri;
      setIsUploading(true);
      try {
        if (!user?.$id) {
          Alert.alert("Error", "User not logged in. Cannot upload image.");
          return;
        }
        if (!config.bucketId) {
          Alert.alert("Error", "Appwrite bucket ID is not configured.");
          return;
        }

        const imageUrl = await uploadImageToAppwrite(
          localUri,
          user.$id,
          config.bucketId // Pass bucketId
        );

        if (imageUrl) {
          console.log("Uploaded Image URL:", imageUrl);
          // Instead of setUser, call refetch to update the user in global context
          // The getCurrentUser function (called by refetch) should get the updated avatar URL
          // from Appwrite after you update the user's avatar attribute in your Appwrite DB.
          // You'll need to implement the logic to update the user's avatar attribute in Appwrite
          // (e.g., databases.updateDocument on your user collection) after file upload.
          // For now, this will just re-fetch the existing user data.
          // If you store avatar URL on the user document, you'd need to update it:
          // await databases.updateDocument(config.databaseId, config.usercollectionId, user.$id, { avatar: imageUrl });
          // Then call refetch().
          Alert.alert(
            "Success",
            "Profile image uploaded! Refreshing profile data..."
          );
          await refetch(); // Re-fetch user data to get the latest avatar from Appwrite
        }
      } catch (error: any) {
        console.error("Image upload process failed:", error);
        Alert.alert(
          "Upload Failed",
          error.message || "An unexpected error occurred during image upload."
        );
      } finally {
        setIsUploading(false);
      }
    }
  };

  const menuItems: MenuItem[] = [
    {
      id: 1,
      title: "My Notes",
      icon: "document-text",
      color: "#10B981",
      route: "/notes", // Use route for Link
    },
    {
      id: 2,
      title: "Health Records",
      icon: "file-tray",
      color: "#10B981",
      route: "./(healthrecords)", // Use route for Link
    },
    {
      id: 3,
      title: "Health Details", // This might be similar to Medical Records, consider merging or clarifying
      icon: "heart",
      color: "#10B981",
      route: "/health-details", // Placeholder route
    },
    {
      id: 4,
      title: "Payment Method",
      icon: "card",
      color: "#10B981",
      route: "/payment", // Placeholder route
    },
    {
      id: 5,
      title: "FAQs",
      icon: "help-circle",
      color: "#10B981",
      route: "/faqs", // Placeholder route
    },
    {
      id: 6,
      title: "App Language", // New menu item for language selection
      icon: "language",
      color: "#10B981",
      route: "/appLanguage", // Route to your new language screen
    },
    {
      id: 7, // Changed ID to avoid conflict
      title: "Logout",
      icon: "log-out",
      color: "#EF4444",
      isLogout: true,
      action: () => handleLogout(),
    },
  ];

  const handleLogout = async () => {
    try {
      const result = await logoutUser();
      if (result) {
        await refetch();
      } else {
        Alert.alert("Logout Failed", "Could not log out. Please try again.");
      }
    } catch (error: any) {
      console.error("Logout error:", error);
      Alert.alert(
        "Logout Failed",
        error.message || "An unexpected error occurred during logout."
      );
    }
  };

  return (
    <Animated.ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      onScroll={Animated.event(
        [{ nativeEvent: { contentOffset: { y: scrollY } } }],
        { useNativeDriver: true }
      )}
      scrollEventThrottle={16}
    >
      <LinearGradient colors={["#008f7a", "#00bfa6"]} style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerTop}>
            <View style={styles.flex1}>
              <Text style={styles.greeting}>Profile</Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push("./settings")} // Assuming a settings page
              style={styles.settingsButton}
              accessibilityLabel="Settings"
            >
              <Ionicons name="settings-outline" size={24} color="white" />
            </TouchableOpacity>
          </View>

          {/* Profile Info */}
          <View style={styles.profileInfo}>
            <View style={styles.profileImageContainer}>
              <Image
                source={{
                  uri: user?.avatar || "https://ui-avatars.com/api/?name=User", // Fallback avatar
                }}
                style={styles.profileImage}
              />
              <TouchableOpacity
                onPress={pickImage}
                style={styles.cameraIcon}
                disabled={isUploading}
              >
                {isUploading ? (
                  <ActivityIndicator size="small" color="#008f7a" />
                ) : (
                  <Ionicons name="camera" size={20} color="#008f7a" />
                )}
              </TouchableOpacity>
            </View>
            <Text style={styles.profileName}>
              {user?.name || "HealthMate User"}
            </Text>
            <Text style={styles.profileEmail}>
              {user?.email || "user@example.com"}
            </Text>

            {/* Stats */}
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <View style={styles.statIcon}>
                  <Image
                    source={require("@/assets/icons/heartbeat.png")} // Ensure path is correct
                    style={styles.statImage}
                  />
                </View>
                <Text style={styles.statLabel}>Recovery rate</Text>
                <Text style={styles.statValue}>83%</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <View style={styles.statIcon}>
                  <Image
                    source={require("@/assets/icons/fire.png")} // Ensure path is correct
                    style={styles.statImage}
                  />
                </View>
                <Text style={styles.statLabel}>Body Hydration</Text>
                <Text style={styles.statValue}>Good</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <View style={styles.statIcon}>
                  <Image
                    source={require("@/assets/icons/barbell.png")} // Ensure path is correct
                    style={styles.statImage}
                  />
                </View>
                <Text style={styles.statLabel}>Weight</Text>
                <Text style={styles.statValue}>103lbs</Text>
              </View>
            </View>
          </View>
        </View>
      </LinearGradient>

      {/* Menu Section */}
      <View style={styles.menuSection}>
        <View style={styles.menuContainer}>
          {menuItems.map((item) => (
            <TouchableOpacity
              onPress={
                item.isLogout
                  ? handleLogout
                  : () => item.route && router.push(item.route as any)
              }
              key={item.id}
              style={styles.menuItem}
            >
              <View
                style={[
                  styles.menuIcon,
                  { backgroundColor: `${item.color}15` },
                ]}
              >
                <Ionicons name={item.icon} size={24} color={item.color} />
              </View>
              <Text
                style={[styles.menuText, item.isLogout && styles.logoutText]}
              >
                {item.title}
              </Text>
              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </Animated.ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f7f9fc",
    paddingBottom: Platform.OS === "ios" ? 85 : 65, // Adjust for tab bar
  },
  header: {
    paddingTop: Platform.OS === "ios" ? 60 : 30,
    paddingBottom: 40,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  headerContent: {
    paddingHorizontal: 20,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginBottom: 20,
  },
  greeting: {
    fontSize: 26,
    fontWeight: "bold",
    color: "white",
    opacity: 0.9,
  },
  flex1: {
    flex: 1,
  },
  settingsButton: {
    padding: 8,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderRadius: 12,
  },
  profileInfo: {
    alignItems: "center",
    marginTop: 20,
  },
  profileImageContainer: {
    position: "relative",
    marginBottom: 20,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: "white",
  },
  cameraIcon: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    backgroundColor: "white",
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  profileName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
    marginBottom: 5,
  },
  profileEmail: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.9)",
    marginBottom: 30,
  },
  statsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    width: "100%",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 20,
    padding: 20,
    marginTop: 20,
  },
  statItem: {
    alignItems: "center",
    flex: 1,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  statImage: {
    width: 24,
    height: 24,
    resizeMode: "contain",
  },
  // Removed `as any` from statLabel and statValue as it's not needed if types are correct
  statLabel: {
    color: "rgba(255, 255, 255, 0.8)",
    fontSize: 12,
    marginBottom: 4,
  },
  statValue: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
  menuSection: {
    flex: 1,
    backgroundColor: "white",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    marginTop: -25, // Pulls the menu section up to overlap the header
    paddingTop: 30,
  },
  menuContainer: {
    paddingHorizontal: 20,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  menuIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    fontWeight: "500",
    color: "#374151",
  },
  logoutText: {
    color: "#EF4444",
  },
});

export default ProfileScreen;

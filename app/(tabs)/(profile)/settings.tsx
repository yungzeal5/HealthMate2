import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Settings } from "../../../constants/data";

export default function SettingsScreen() {
 

  const handleSettingPress = (setting: string) => {
    const router = useRouter();
    const settingRoutes: Record<string, string> = {
      "Edit Profile": "",
      "Notifications Settings": "",
      "Privacy & Security": "",
      "App Language": "/appLanguage",
      "Help & Support": "",
      "Refer a Friend": "",
    };
    const route = settingRoutes[setting] ?? "/settings";
    router.push(route as any);
  };

  return (
    <View style={styles.container}>
      <View style={styles.settingsContainer}>
        <Text style={styles.title}>Settings</Text>

        <View style={styles.settingsList}>
          {Settings.map((setting, index) => (
            <TouchableOpacity
              key={setting.title}
              style={[
                styles.settingItem,
                index !== Settings.length - 1 && styles.borderBottom,
              ]}
              onPress={() => handleSettingPress(setting.title)}
            >
              <View style={styles.settingContent}>
                <View style={styles.settingLeft}>
                  <Ionicons
                    name={setting.icon as any}
                    size={24}
                    color="#00bfa6"
                  />
                  <Text style={styles.settingText}>{setting.title}</Text>
                </View>
                <Ionicons name="chevron-forward" size={24} color="#9ca3af" />
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f7f9fc",
    padding: 16,
  },
  settingsContainer: {
    marginTop: 60,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1f2937",
    marginBottom: 24,
    marginTop: 8,
  },
  settingsList: {
    backgroundColor: "white",
    borderRadius: 12,
    overflow: "hidden",
  },
  settingItem: {
    padding: 16,
  },
  settingContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  settingLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  settingText: {
    fontSize: 16,
    color: "#4b5563",
  },
  borderBottom: {
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
});

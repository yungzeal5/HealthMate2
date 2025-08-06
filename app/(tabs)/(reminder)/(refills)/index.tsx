import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform, // Import ActivityIndicator for loading feedback
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  getMedication,
  Medication,
  updateMedication,
} from "../../../../utils/storage"; // Assuming these are correctly defined in your storage file

// Centralized constants for supply status colors
const SUPPLY_STATUS_COLORS = {
  LOW: {
    status: "Low",
    color: "#F44336", // Red
    backgroundColor: "#FFEBEE", // Light Red
  },
  MEDIUM: {
    status: "Medium",
    color: "#FF9800", // Orange
    backgroundColor: "#FFF3E0", 
  },
  GOOD: {
    status: "Good",
    color: "#4CAF50", // Green
    backgroundColor: "#E8F5E9", // Light Green
  },
};

export default function Refills() {
  const router = useRouter();
  const [medications, setMedications] = useState<Medication[]>([]);
  const [isLoading, setIsLoading] = useState(true); // State for initial loading
  const [isRefilling, setIsRefilling] = useState(false); // State for refill action in progress

  /**
   * Loads all medication data from storage.
   * Sorts medications by their current supply percentage (lowest first)
   * to show medications needing refills sooner at the top.
   */
  const loadMedications = useCallback(async () => {
    setIsLoading(true); // Start loading
    try {
      const allMedications = await getMedication();
      // Sort medications by supply percentage (ascending)
      allMedications.sort((a, b) => {
        const percentageA = (a.currentSupply / a.totalSupply) * 100;
        const percentageB = (b.currentSupply / b.totalSupply) * 100;
        return percentageA - percentageB;
      });
      setMedications(allMedications);
    } catch (error) {
      console.error("Error loading medications for refill tracker:", error);
      Alert.alert("Error", "Failed to load medications. Please try again.");
    } finally {
      setIsLoading(false); // Stop loading
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadMedications();
      // No specific cleanup needed for this effect, but included for completeness
      return () => {};
    }, [loadMedications])
  );

  const handleRefillConfirmation = (medication: Medication) => {
    Alert.alert(
      "Confirm Refill",
      `Are you sure you want to record a full refill for ${medication.name}? This will set its current supply to ${medication.totalSupply} units.`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Refill",
          onPress: () => confirmRefill(medication),
        },
      ]
    );
  };

  const confirmRefill = async (medication: Medication) => {
    setIsRefilling(true);
    try {
      const updatedMedication = {
        ...medication,
        currentSupply: medication.totalSupply,
        lastRefillDate: new Date().toISOString(),
      };

      await updateMedication(updatedMedication);
      await loadMedications();

      Alert.alert(
        "Refill Recorded",
        `${medication.name} has been refilled to ${medication.totalSupply} units.`
      );
    } catch (error) {
      console.error("Error recording refill:", error);

      Alert.alert("Error", "Failed to record refill. Please try again.");
    } finally {
      setIsRefilling(false);
    }
  };

  const getSupplyStatus = (medication: Medication) => {
    const percentage =
      (medication.currentSupply / medication.totalSupply) * 100;

    if (percentage <= medication.refillAt) {
      return SUPPLY_STATUS_COLORS.LOW;
    } else if (percentage <= 50) {
      return SUPPLY_STATUS_COLORS.MEDIUM;
    } else {
      return SUPPLY_STATUS_COLORS.GOOD;
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#FF5722", "#E64A19"]}
        style={styles.headerGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      />

      <View style={styles.content}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Ionicons name="chevron-back" size={28} color="#1a8e2d" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Refill Tracker</Text>
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#FF5722" />
            <Text style={styles.loadingText}>Loading medications...</Text>
          </View>
        ) : (
          <ScrollView
            style={styles.medicationsContainer}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isLoading}
                onRefresh={loadMedications}
                colors={["#FF5722"]}
                tintColor={"#FF5722"}
              />
            }
          >
            {medications.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="medical-outline" size={48} color="#ccc" />
                <Text style={styles.emptyStateText}>
                  No medications to track
                </Text>
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={() => router.push("./medications/add")} // Navigate to add medication screen
                >
                  <Text style={styles.addButtonText}>Add Medication</Text>
                </TouchableOpacity>
              </View>
            ) : (
              medications.map((medication) => {
                const supplyStatus = getSupplyStatus(medication); // Get status info
                const supplyPercentage =
                  (medication.currentSupply / medication.totalSupply) * 100; // Calculate percentage

                return (
                  <View key={medication.id} style={styles.medicationCard}>
                    {/* Medication Header (Color, Info, Status) */}
                    <View style={styles.medicationHeader}>
                      <View
                        style={[
                          styles.medicationColor,
                          { backgroundColor: medication.color }, // Medication's custom color
                        ]}
                      />
                      <View style={styles.medicationInfo}>
                        <Text style={styles.medicationName}>
                          {medication.name}
                        </Text>
                        <Text style={styles.medicationDosage}>
                          {medication.dosage}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.statusBadge,
                          { backgroundColor: supplyStatus.backgroundColor }, // Status background color
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusText,
                            { color: supplyStatus.color }, // Status text color
                          ]}
                        >
                          {supplyStatus.status}
                        </Text>
                      </View>
                    </View>

                    {/* Supply Information and Progress Bar */}
                    <View style={styles.supplyContainer}>
                      <View style={styles.supplyInfo}>
                        <Text style={styles.supplyLabel}>Current Supply</Text>
                        <Text style={styles.supplyValue}>
                          {medication.currentSupply} units
                        </Text>
                      </View>
                      <View
                        style={styles.progressBarContainer}
                        accessibilityLabel={`Current supply of ${medication.name}`}
                        accessibilityValue={{
                          now: medication.currentSupply,
                          min: 0,
                          max: medication.totalSupply,
                        }}
                        accessibilityRole="progressbar"
                      >
                        <View style={styles.progressBarBackground}>
                          <View
                            style={[
                              styles.progressBar,
                              {
                                width: `${supplyPercentage}%`, // Dynamic width based on percentage
                                backgroundColor: supplyStatus.color, // Progress bar color based on status
                              },
                            ]}
                          />
                        </View>
                        <Text style={styles.progressText}>
                          {Math.round(supplyPercentage)}%
                        </Text>
                      </View>
                      <View style={styles.refillInfo}>
                        <Text style={styles.refillLabel}>
                          Refill at: {medication.refillAt}%
                        </Text>
                        {medication.lastRefillDate && (
                          <Text style={styles.lastRefillDate}>
                            {`Last refill: ${new Date(
                              medication.lastRefillDate
                            ).toLocaleDateString()}`}
                          </Text>
                        )}
                      </View>
                    </View>

                    {/* Record Refill Button */}
                    <TouchableOpacity
                      style={[
                        styles.refillButton,
                        {
                          backgroundColor:
                            supplyPercentage < 100
                              ? medication.color
                              : "#e0e0e0", // Button color based on supply, gray if full
                        },
                      ]}
                      onPress={() => handleRefillConfirmation(medication)} // Call confirmation handler
                      disabled={supplyPercentage >= 100 || isRefilling} // Disable if supply is full or already refilling
                    >
                      {isRefilling ? (
                        <ActivityIndicator color="white" />
                      ) : (
                        <Text style={styles.refillButtonText}>
                          Record Refill
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                );
              })
            )}
          </ScrollView>
        )}
      </View>
    </View>
  );
}

// StyleSheet for the React Native components
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa", // Light gray background
  },
  headerGradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    // Adjust height based on platform for proper spacing below notch/status bar
    height: Platform.OS === "ios" ? 140 : 120,
    borderBottomLeftRadius: 20, // Rounded bottom corners
    borderBottomRightRadius: 20,
  },
  content: {
    flex: 1,
    // Adjust paddingTop to account for the header gradient
    paddingTop: Platform.OS === "ios" ? 50 : 30,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 20,
    zIndex: 1, // Ensure header is above other content
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000", // Shadow for depth
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3, // Android shadow
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "white",
    marginLeft: 15,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  medicationsContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10, // Added padding to separate from header
  },
  medicationCard: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  medicationHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  medicationColor: {
    width: 12,
    height: 40,
    borderRadius: 6,
    marginRight: 16,
  },
  medicationInfo: {
    flex: 1,
  },
  medicationName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  medicationDosage: {
    fontSize: 14,
    color: "#666",
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 14,
    fontWeight: "600",
  },
  supplyContainer: {
    marginBottom: 16,
  },
  supplyInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  supplyLabel: {
    fontSize: 14,
    color: "#666",
  },
  supplyValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  progressBarContainer: {
    marginBottom: 8,
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: "#f5f5f5",
    borderRadius: 4,
    overflow: "hidden", // Ensures the inner progress bar stays within bounds
  },
  progressBar: {
    height: "100%",
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
    textAlign: "right",
  },
  refillInfo: {
    marginTop: 8,
  },
  refillLabel: {
    fontSize: 12,
    color: "#666",
  },
  lastRefillDate: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
  },
  refillButton: {
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  refillButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  emptyState: {
    alignItems: "center",
    padding: 30,
    backgroundColor: "white",
    borderRadius: 16,
    marginTop: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  emptyStateText: {
    fontSize: 16,
    color: "#666",
    marginTop: 10,
    marginBottom: 20,
    textAlign: "center",
  },
  addButton: {
    backgroundColor: "#1a8e2d", // Green button
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  addButtonText: {
    color: "white",
    fontWeight: "600",
  },
});

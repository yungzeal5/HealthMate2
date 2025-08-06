// app/(app)/(tabs)/(profile)/medical-info-display.tsx

import { getMedicalRecord, MedicalRecordsData } from "@/utils/appwrite";
import { useGlobalContext } from "@/utils/global-provider";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// Helper function to safely parse JSON string from Appwrite
// This assumes the stored JSON strings contain arrays of strings.
const safeJsonParse = (jsonString: string): string[] => {
  try {
    const parsed = JSON.parse(jsonString);
    // Ensure it's an array of strings, otherwise return empty array
    if (Array.isArray(parsed) && parsed.every(item => typeof item === 'string')) {
      return parsed;
    }
  } catch (e) {
    // console.warn("Failed to parse JSON string:", jsonString, e); // Log for debugging
  }
  return []; // Return empty array on parse failure or invalid format
};


// Extend MedicalRecordsData to correctly type parsed fields
// This is crucial for consistent handling in display
interface DisplayMedicalRecordsData extends MedicalRecordsData {
    // These fields are stored as JSON strings but will be parsed into string arrays for display
    pastIllness: string[];
    chronicConditions: string[];
    allergies: string[];
    vaccinationRecords: string[];
    familyMedicalHistory: string[];
    // `nationalIdOrHealthInsuranceNumber` from Appwrite might be named `insuranceNumber` locally
    // If your Appwrite model has `nationalIdOrHealthInsuranceNumber`, ensure it maps correctly
    // or adjust MedicalRecordsData in @/utils/appwrite
    nationalIdOrHealthInsuranceNumber?: string; // Optional if Appwrite might return it under this key
}


export default function MedicalInfoDisplayScreen() {
  const router = useRouter();
  const { user, isLoading: isUserLoading } = useGlobalContext();
  // Use the extended interface for the state
  const [medicalRecord, setMedicalRecord] = useState<DisplayMedicalRecordsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadMedicalRecord = useCallback(async () => {
    if (!user || !user.$id) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const record = await getMedicalRecord(user.$id); 
      if (record) {
        const parsedRecord: DisplayMedicalRecordsData = {
          ...record, 
          pastIllness: safeJsonParse(record.pastIllness),
          chronicConditions: safeJsonParse(record.chronicConditions),
          allergies: safeJsonParse(record.allergies),
          vaccinationRecords: safeJsonParse(record.vaccinationRecords),
          familyMedicalHistory: safeJsonParse(record.familyMedicalHistory),

          // Handle potential Appwrite field name discrepancy for insurance number
          insuranceNumber: record.nationalIdOrHealthInsuranceNumber || record.insuranceNumber || "",
          userId: "",
          fullName: "",
          dateOfBirth: "",
          gender: "male",
          pastMedication: "",
          currentMedication: "",
          bodyWeight: 0,
          height: 0
        };
        setMedicalRecord(parsedRecord);
      } else {
        setMedicalRecord(null); // No record found
      }
    } catch (error) {
      console.error("Failed to load medical record:", error);
      Alert.alert("Error", "Failed to load medical record. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      if (!isUserLoading) {
        loadMedicalRecord();
      }
      return () => {}; // Cleanup
    }, [loadMedicalRecord, isUserLoading])
  );

  const renderSection = (
    title: string,
    data: {
      label: string;
      value?: string | number | string[] | null | undefined;
    }[]
  ) => {
    // Filter out items that have no meaningful content
    const filteredData = data.filter(
      (item) => {
        // Explicitly check for numbers, allowing 0 to be displayed
        if (typeof item.value === 'number') {
          return true; // Numbers (including 0) should always be included
        }
        // For strings, null, undefined, and empty arrays
        return (
          item.value !== undefined &&
          item.value !== null &&
          item.value !== "" && // Empty strings are filtered
          !(Array.isArray(item.value) && item.value.length === 0) // Empty arrays are filtered
        );
      }
    );

    if (filteredData.length === 0) return null; // Don't render section if no content after filtering

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {filteredData.map((item, index) => {
          let displayValue = item.value;
          if (Array.isArray(item.value)) {
            displayValue = item.value.join(", "); // Join array items for display
          } else if (typeof item.value === 'number') {
            displayValue = item.value.toString(); // Ensure numbers are converted to string for display
          }
          // If displayValue is still undefined/null, make it an empty string for safety
          if (displayValue === undefined || displayValue === null) {
              displayValue = "";
          }

          return (
            <View key={index} style={styles.detailItem}>
              <Text style={styles.detailLabel}>{item.label}:</Text>
              <Text style={styles.detailValue}>{displayValue}</Text>
            </View>
          );
        })}
      </View>
    );
  };

  if (isLoading || isUserLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00bfa6" />
        <Text style={styles.loadingText}>Loading medical record...</Text>
      </View>
    );
  }

  if (!medicalRecord) {
    return (
      <View style={styles.emptyStateContainer}>
        <Ionicons name="document-text-outline" size={60} color="#ccc" />
        <Text style={styles.emptyStateText}>No medical record found.</Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => router.push("../health-details")}
        >
          <Text style={styles.createButtonText}>Create New Record</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Medical Record</Text>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => router.push("../health-details")}
        >
          <Ionicons name="create-outline" size={24} color="#00bfa6" />
        </TouchableOpacity>
      </View>
      {renderSection("Basic Identifying Info", [
        { label: "Full Name", value: medicalRecord.fullName },
        {
          label: "Date of Birth",
          value: medicalRecord.dateOfBirth
            ? new Date(medicalRecord.dateOfBirth).toLocaleDateString()
            : undefined, // Will be filtered if undefined
        },
        { label: "Gender", value: medicalRecord.gender },
        {
          label: "National ID / Health Insurance",
          value: medicalRecord.insuranceNumber,
        },
        { label: "Blood Group", value: medicalRecord.bloodGroup },
      ])}
      {renderSection("Medical History", [
        {
          label: "Past Illnesses",
          value: medicalRecord.pastIllness,
        },
        {
          label: "Chronic Conditions",
          value: medicalRecord.chronicConditions,
        },
        {
          label: "Allergies",
          value: medicalRecord.allergies,
        },
      ])}
      {renderSection("Medications", [
        {
          label: "Current Medications",
          value: medicalRecord.currentMedication,
        },
        {
          label: "Past Medications",
          value: medicalRecord.pastMedication,
        },
      ])}
      {renderSection("Vital Signs", [
        {
          label: "Weight",
          // Pass the number directly; renderSection will handle 0 and formatting
          value: medicalRecord.bodyWeight !== undefined && medicalRecord.bodyWeight !== null
            ? `${medicalRecord.bodyWeight} kg`
            : undefined,
        },
        {
          label: "Height",
          // Pass the number directly; renderSection will handle 0 and formatting
          value: medicalRecord.height !== undefined && medicalRecord.height !== null
            ? `${medicalRecord.height} cm`
            : undefined,
        },
      ])}
      {renderSection("Vaccination Records", [
        {
          label: "Vaccinations",
          value: medicalRecord.vaccinationRecords,
        },
      ])}
      {renderSection("Family Medical History", [
        {
          label: "Family Medical History",
          value: medicalRecord.familyMedicalHistory,
        },
      ])}
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f7f9fc",
  },
  scrollContent: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "ios" ? 50 : 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 30,
  },
  backButton: {
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#E5E7EB",
    marginRight: 15,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#1F2937",
    flex: 1,
  },
  editButton: {
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#E0F2F1",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f7f9fc",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#f7f9fc",
  },
  emptyStateText: {
    fontSize: 18,
    color: "#666",
    marginTop: 15,
    marginBottom: 20,
    textAlign: "center",
  },
  createButton: {
    backgroundColor: "#00bfa6",
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 12,
    shadowColor: "#00bfa6",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  createButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  section: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1F2937",
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    paddingBottom: 10,
  },
  detailItem: {
    flexDirection: "row",
    marginBottom: 10,
    flexWrap: "wrap",
  },
  detailLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: "#374151",
    marginRight: 5,
  },
  detailValue: {
    fontSize: 15,
    color: "#6B7280",
    flexShrink: 1,
  },
});
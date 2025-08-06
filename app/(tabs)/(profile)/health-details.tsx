import {
  createMedicalRecord,
  getMedicalRecord,
  MedicalRecordsData,
  updateMedicalRecord,
} from "@/utils/appwrite";
import { Modal } from "react-native";
import { useGlobalContext } from "@/utils/global-provider";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// Assuming these interfaces are for internal use or future expansion
interface Medication {
  name: string;
  dosage: string;
  frequency: string;
}

interface Vaccination {
  name: string;
  date: string; // ISO string or Date string
}

const GENDERS = ["male", "female", "other"] as const;
type Gender = typeof GENDERS[number];

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
type BloodGroup = typeof BLOOD_GROUPS[number];

// Helper function to safely parse JSON string from Appwrite
const safeJsonParse = (jsonString: string): string[] => {
  try {
    const parsed = JSON.parse(jsonString);
    // Ensure it's an array of strings, otherwise return empty array
    if (Array.isArray(parsed) && parsed.every(item => typeof item === 'string')) {
      return parsed;
    }
  } catch (e) {
    console.warn("Failed to parse JSON string:", jsonString, e);
  }
  return []; // Return empty array on parse failure or invalid format
};

// Helper function to prepare array for JSON stringification
const prepareArrayForJson = (text: string): string => {
  if (!text || text.trim() === "") {
    return JSON.stringify([]); // Return empty array JSON string for empty input
  }
  const items = text.split(",").map((s) => s.trim()).filter(s => s !== "");
  return JSON.stringify(items);
};

export default function MedicalInfoFormScreen() {
  const router = useRouter();
  const { user, isLoading: isUserLoading } = useGlobalContext();
  const [showGenderPicker, setShowGenderPicker] = useState(false);
  const [showBloodGroupPicker, setShowBloodGroupPicker] = useState(false); // New state for Blood Group picker modal
  const [recordId, setRecordId] = useState<string | null>(null);
  const [formData, setFormData] = useState<MedicalRecordsData>({
    userId: user?.$id || "",
    fullName: user?.name || "",
    dateOfBirth: "",
    gender: "male",
    insuranceNumber: "",
    bloodGroup: 'A+',
    pastIllness: "",
    chronicConditions: "",
    allergies: "",
    currentMedication: "",
    pastMedication: "",
    bodyWeight: 0,
    height: 0,
    vaccinationRecords: "",
    familyMedicalHistory: "",
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const loadMedicalRecord = async () => {
        if (!user || !user.$id) {
          setIsLoading(false);
          return;
        }
        setIsLoading(true);
        try {
          const existingRecord = await getMedicalRecord(user.$id);
          if (existingRecord) {
            setRecordId(existingRecord.$id);

            const loadedData: MedicalRecordsData = {
              userId: existingRecord.userId,
              fullName: existingRecord.fullName,
              dateOfBirth: existingRecord.dateOfBirth,
              gender: existingRecord.gender,
              insuranceNumber: existingRecord.nationalIdOrHealthInsuranceNumber, // Ensure correct mapping
              bloodGroup: existingRecord.bloodGroup,
              // Deserializing JSON string fields back to comma-separated strings for display
              pastIllness: safeJsonParse(existingRecord.pastIllness).join(", "),
              chronicConditions: safeJsonParse(existingRecord.chronicConditions).join(", "),
              allergies: safeJsonParse(existingRecord.allergies).join(", "),
              currentMedication: existingRecord.currentMedications, // Assuming this is a plain string
              pastMedication: existingRecord.pastMedications, // Assuming this is a plain string
              bodyWeight: existingRecord.bodyWeight,
              height: existingRecord.height,
              vaccinationRecords: safeJsonParse(existingRecord.vaccinationRecords).join(", "),
              familyMedicalHistory: safeJsonParse(existingRecord.familyMedicalHistory).join(", "),
            };
            setFormData(loadedData);
          } else {
            // Initialize with user data if no record exists
            setFormData((prev) => ({
              ...prev,
              userId: user.$id,
              fullName: user.name || "",
            }));
          }
        } catch (error) {
          console.error("Failed to load medical record:", error);
          Alert.alert(
            "Error",
            "Failed to load medical record. Please try again."
          );
        } finally {
          setIsLoading(false);
        }
      };

      if (!isUserLoading) {
        loadMedicalRecord();
      }
    }, [user, isUserLoading])
  );

  const handleInputChange = useCallback(
    (field: keyof MedicalRecordsData, value: any) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const onDateChange = useCallback(
    (event: any, selectedDate?: Date) => {
      setShowDatePicker(Platform.OS === "ios");
      if (selectedDate) {
        handleInputChange(
          "dateOfBirth",
          selectedDate.toISOString().split("T")[0]
        );
      }
    },
    [handleInputChange]
  );

  const handleSaveOrUpdate = useCallback(async () => {
    if (!user || !user.$id) {
      Alert.alert("Error", "User not logged in. Cannot save medical record.");
      return;
    }
    if (!formData.fullName || !formData.dateOfBirth || !formData.gender) {
      Alert.alert(
        "Missing Information",
        "Please fill in Full Name, Date of Birth, and Gender."
      );
      return;
    }

    setIsSaving(true);
    try {
      const dataToSave: MedicalRecordsData = {
        ...formData,
        userId: user.$id,
        // Serializing fields that should be stored as JSON arrays
        pastIllness: prepareArrayForJson(formData.pastIllness),
        chronicConditions: prepareArrayForJson(formData.chronicConditions),
        allergies: prepareArrayForJson(formData.allergies),
        vaccinationRecords: prepareArrayForJson(formData.vaccinationRecords),
        familyMedicalHistory: prepareArrayForJson(formData.familyMedicalHistory),
        // Ensure numeric fields are numbers, default to 0 if input is empty/invalid
        bodyWeight: parseFloat(formData.bodyWeight?.toString() || '0') || 0,
        height: parseFloat(formData.height?.toString() || '0') || 0,
        // Assuming currentMedication and pastMedication are plain strings as per MedicalRecordsData interface
        currentMedication: formData.currentMedication,
        pastMedication: formData.pastMedication,
      };

      if (recordId) {
        await updateMedicalRecord(recordId, dataToSave);
        Alert.alert("Success", "Medical record updated successfully!");
      } else {
        await createMedicalRecord(dataToSave, user.$id);
        Alert.alert("Success", "Medical record saved successfully!");
      }
      router.back();
    } catch (error) {
      console.error("Failed to save/update medical record:", error);
      const errorMessage =
        error instanceof Error && error.message
          ? error.message
          : "Unknown error";
      Alert.alert(
        "Error",
        `Failed to save/update medical record: ${errorMessage}`
      );
    } finally {
      setIsSaving(false);
    }
  }, [formData, recordId, user, router]);

  if (isLoading || isUserLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00bfa6" />
        <Text style={styles.loadingText}>Loading medical record...</Text>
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
          disabled={isSaving}
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {recordId ? "Edit Medical Record" : "Create Medical Record"}
        </Text>
      </View>
      <View style={styles.formSection}>
        <Text style={styles.sectionTitle}>Basic Identifying Info</Text>
        <InputField
          label="Full Name"
          value={formData.fullName}
          onChangeText={(text) => handleInputChange("fullName", text)}
          editable={!isSaving}
        />

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Date of Birth</Text>
          <TouchableOpacity
            onPress={() => setShowDatePicker(true)}
            style={styles.datePickerButton}
            disabled={isSaving}
          >
            <Text style={styles.datePickerText}>
              {formData.dateOfBirth || "Select Date"}
            </Text>
            <Ionicons name="calendar-outline" size={24} color="#666" />
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={
                formData.dateOfBirth
                  ? new Date(formData.dateOfBirth)
                  : new Date()
              }
              mode="date"
              display="default"
              onChange={onDateChange}
              maximumDate={new Date()} // Cannot be in the future
            />
          )}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Gender</Text>
          <TouchableOpacity
            style={styles.pickerButton}
            onPress={() => setShowGenderPicker(true)}
            disabled={isSaving}
          >
            <Text style={styles.pickerButtonText}>{formData.gender}</Text>
            <Ionicons name="chevron-down" size={20} color="#666" />
          </TouchableOpacity>
        </View>

        <Modal
          visible={showGenderPicker}
          transparent={true}
          animationType="slide"
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <TouchableOpacity onPress={() => setShowGenderPicker(false)}>
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>
                <Text style={styles.modalTitle}>Select Gender</Text>
                <TouchableOpacity onPress={() => setShowGenderPicker(false)}>
                  <Text style={styles.modalDoneText}>Done</Text>
                </TouchableOpacity>
              </View>
              <Picker
                selectedValue={formData.gender}
                onValueChange={(itemValue) => {
                  handleInputChange("gender", itemValue as Gender);
                }}
                style={styles.modalPicker}
              >
                {GENDERS.map((gender) => (
                  <Picker.Item key={gender} label={gender} value={gender} />
                ))}
              </Picker>
            </View>
          </View>
        </Modal>

        <InputField
          label="National ID / Health Insurance Number"
          value={formData.insuranceNumber}
          onChangeText={(text) => handleInputChange("insuranceNumber", text)}
          editable={!isSaving}
        />

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Blood Group</Text>
          <TouchableOpacity
            style={styles.pickerButton}
            onPress={() => setShowBloodGroupPicker(true)} // Open modal for Blood Group
            disabled={isSaving}
          >
            <Text style={styles.pickerButtonText}>{formData.bloodGroup}</Text>
            <Ionicons name="chevron-down" size={20} color="#666" />
          </TouchableOpacity>
        </View>

        {/* Modal for Blood Group Picker */}
        <Modal
          visible={showBloodGroupPicker}
          transparent={true}
          animationType="slide"
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <TouchableOpacity onPress={() => setShowBloodGroupPicker(false)}>
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>
                <Text style={styles.modalTitle}>Select Blood Group</Text>
                <TouchableOpacity onPress={() => setShowBloodGroupPicker(false)}>
                  <Text style={styles.modalDoneText}>Done</Text>
                </TouchableOpacity>
              </View>
              <Picker
                selectedValue={formData.bloodGroup}
                onValueChange={(itemValue) =>
                  handleInputChange("bloodGroup", String(itemValue))
                }
                style={styles.modalPicker}
              >
                {BLOOD_GROUPS.map((bg) => (
                  <Picker.Item key={bg} label={bg} value={bg} />
                ))}
              </Picker>
            </View>
          </View>
        </Modal>

      </View>
      <View style={styles.formSection}>
        <Text style={styles.sectionTitle}>Medical History</Text>
        <MultilineInputField
          label="Past illnesses (comma-separated)"
          value={formData.pastIllness}
          onChangeText={(text) => handleInputChange("pastIllness", text)}
          editable={!isSaving}
        />
        <MultilineInputField
          label="Chronic conditions (comma-separated)"
          value={formData.chronicConditions}
          onChangeText={(text) => handleInputChange("chronicConditions", text)}
          editable={!isSaving}
        />
        <MultilineInputField
          label="Allergies (drugs, food, environment - comma-separated)"
          value={formData.allergies}
          onChangeText={(text) => handleInputChange("allergies", text)}
          editable={!isSaving}
        />
      </View>
      <View style={styles.formSection}>
        <Text style={styles.sectionTitle}>Medications</Text>
        <MultilineInputField
          label="Current medications (e.g., Paracetamol 500mg, Amoxicillin 250mg)"
          value={formData.currentMedication}
          onChangeText={(text) => handleInputChange("currentMedication", text)}
          editable={!isSaving}
        />
        <MultilineInputField
          label="Past medications (e.g., Ibuprofen 400mg, Metformin 500mg)"
          value={formData.pastMedication}
          onChangeText={(text) => handleInputChange("pastMedication", text)}
          editable={!isSaving}
        />
      </View>
      <View style={styles.formSection}>
        <Text style={styles.sectionTitle}>Vital Signs (regular or recent)</Text>
        <InputField
          label="Weight (kg)"
          value={formData.bodyWeight?.toString()}
          onChangeText={(text) =>
            handleInputChange("bodyWeight", parseFloat(text) || 0) // Default to 0
          }
          keyboardType="numeric"
          editable={!isSaving}
        />
        <InputField
          label="Height (cm)"
          value={formData.height?.toString()}
          onChangeText={(text) =>
            handleInputChange("height", parseFloat(text) || 0) // Default to 0
          }
          keyboardType="numeric"
          editable={!isSaving}
        />
      </View>
      <View style={styles.formSection}>
        <Text style={styles.sectionTitle}>Vaccination Records</Text>
        <MultilineInputField
          label="Vaccination records (e.g., COVID-19: 2022-01-15, Tetanus: 2020-05-20)"
          value={formData.vaccinationRecords}
          onChangeText={(text) => handleInputChange("vaccinationRecords", text)}
          editable={!isSaving}
        />
      </View>
      <View style={styles.formSection}>
        <Text style={styles.sectionTitle}>Family Medical History</Text>
        <MultilineInputField
          label="Diseases that run in the family (e.g., Diabetes, Hypertension, Heart Disease)"
          value={formData.familyMedicalHistory}
          onChangeText={(text) =>
            handleInputChange("familyMedicalHistory", text)
          }
          editable={!isSaving}
        />
      </View>
      <TouchableOpacity
        style={styles.saveButton}
        onPress={handleSaveOrUpdate}
        disabled={isSaving}
      >
        {isSaving ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.saveButtonText}>
            {recordId ? "Update Record" : "Save Record"}
          </Text>
        )}
      </TouchableOpacity>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

interface InputFieldProps {
  label: string;
  value?: string;
  onChangeText: (text: string) => void;
  keyboardType?: "default" | "numeric" | "email-address" | "phone-pad";
  editable?: boolean;
}
const InputField = ({
  label,
  value,
  onChangeText,
  keyboardType = "default",
  editable = true,
}: InputFieldProps) => (
  <View style={styles.inputGroup}>
    <Text style={styles.label}>{label}</Text>
    <TextInput
      style={styles.input}
      value={value}
      onChangeText={onChangeText}
      keyboardType={keyboardType}
      editable={editable}
      placeholderTextColor="#9CA3AF"
    />
  </View>
);

interface MultilineInputFieldProps extends InputFieldProps {
  numberOfLines?: number;
}
const MultilineInputField = ({
  label,
  value,
  onChangeText,
  numberOfLines = 4,
  editable = true,
}: MultilineInputFieldProps) => (
  <View style={styles.inputGroup}>
    <Text style={styles.label}>{label}</Text>
    <TextInput
      style={[styles.input, styles.multilineInput]}
      value={value}
      onChangeText={onChangeText}
      multiline
      numberOfLines={numberOfLines}
      textAlignVertical="top"
      editable={editable}
      placeholderTextColor="#9CA3AF"
    />
  </View>
);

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
  formSection: {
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
  inputGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 50,
    fontSize: 16,
    color: "#1F2937",
    backgroundColor: "#F9FAFB",
  },
  multilineInput: {
    height: Platform.OS === "ios" ? 100 : undefined,
    minHeight: 100,
    paddingTop: 15,
    paddingBottom: 15,
  },
  datePickerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 50,
    backgroundColor: "#F9FAFB",
  },
  datePickerText: {
    fontSize: 16,
    color: "#1F2937",
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    backgroundColor: "#F9FAFB",
    overflow: "hidden",
  },
  picker: {
    height: 50,
    width: "100%",
  },
  saveButton: {
    backgroundColor: "#00bfa6",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    shadowColor: "#00bfa6",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "700",
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 50,
    backgroundColor: '#F9FAFB',
  },
  pickerButtonText: {
    fontSize: 16,
    color: '#1F2937',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontWeight: '600',
    fontSize: 16,
  },
  modalCancelText: {
    color: '#666',
  },
  modalDoneText: {
    color: '#00bfa6',
    fontWeight: '600',
  },
  modalPicker: {
    width: '100%',
    backgroundColor: 'white',
  },
});
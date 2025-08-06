import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { addMedication } from "../../../../utils/storage";

const { width } = Dimensions.get("window");

const FREQUENCIES = [
  {
    id: "1",
    label: "Once daily",
    icon: "sunny-outline" as const,
    times: ["09:00"],
  },
  {
    id: "2",
    label: "Twice daily",
    icon: "sync-outline" as const,
    times: ["09:00", "12:00"],
  },
  {
    id: "3",
    label: "Three times daily",
    icon: "time-outline" as const,
    times: ["09:00", "15:00", "21:00"],
  },
  {
    id: "4",
    label: "Four times daily",
    icon: "repeat-outline" as const,
    times: ["09:00", "13:00", "17:00", "21:00"],
  },
  {
    id: "5",
    label: "As needed",
    icon: "calendar-outline" as const,
    times: [], 
  },
];

const DURATIONS = [
  { id: "1", label: "7 days", value: 7 },
  { id: "2", label: "14 days", value: 14 },
  { id: "3", label: "30 days", value: 30 },
  { id: "4", label: "90 days", value: 90 },
  { id: "5", label: "Ongoing", value: -1 },
];

export default function AddMedicationScreen() {
  const [form, setForm] = useState({
    name: "",
    dosage: "",
    frequency: "", 
    duration: "", 
    startDate: new Date(),
    times: ["09:00"],
    notes: "",
    reminderEnabled: true,
    refillReminder: false,
    currentSupply: "", 
    refillAt: "", 
  });

  const [selectedFrequency, setSelectedFrequency] = useState("");
  const [selectedDurationLabel, setSelectedDurationLabel] = useState(""); 

  const [showTimePicker, setShowTimePicker] = useState(false);
  const [editingTimeIndex, setEditingTimeIndex] = useState<number | null>(null); 
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const [errors, setErrors] = useState<{ [key: string]: string }>({});


  const renderFrequencyOptions = () => {
    return (
      <View style={styles.optionsGrid}>
        {FREQUENCIES.map((freq) => (
          <TouchableOpacity
            key={freq.id}
            style={[
              styles.optionCard,
              selectedFrequency === freq.label && styles.selectedOptionCard,
            ]}
            onPress={() => {
              setSelectedFrequency(freq.label);
              setForm({
                ...form,
                frequency: freq.label,
                times: freq.times.length > 0 ? freq.times : ["09:00"],
              });
              if (errors.frequency) {
                setErrors((prev) => ({ ...prev, frequency: "" }));
              }
            }}
            accessibilityLabel={`Select frequency ${freq.label}`}
          >
            <View
              style={[
                styles.optionIcon,
                selectedFrequency === freq.label && styles.selectedOptionIcon,
              ]}
            >
              <Ionicons
                name={freq.icon}
                size={24}
                color={selectedFrequency === freq.label ? "white" : "#666"}
              />
            </View>
            <Text
              style={[
                styles.optionLabel,
                selectedFrequency === freq.label && styles.selectedOptionLabel,
              ]}
            >
              {freq.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  
  const renderDurationOptions = () => {
    return (
      <View style={styles.optionsGrid}>
        {DURATIONS.map((dur) => (
          <TouchableOpacity
            key={dur.id}
            style={[
              styles.optionCard,
              selectedDurationLabel === dur.label && styles.selectedOptionCard,
            ]}
            onPress={() => {
              setSelectedDurationLabel(dur.label);
              setForm({ ...form, duration: dur.label }); 
              if (errors.duration) {
                setErrors((prev) => ({ ...prev, duration: "" }));
              }
            }}
            accessibilityLabel={`Select duration ${dur.label}`}
          >
            <Text
              style={[
                styles.durationNumber,
                selectedDurationLabel === dur.label &&
                  styles.selectedDurationNumber,
              ]}
            >
              {dur.value > 0 ? dur.value : "∞"}
            </Text>
            <Text
              style={[
                styles.optionLabel,
                selectedDurationLabel === dur.label &&
                  styles.selectedOptionLabel,
              ]}
            >
              {dur.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };


  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    if (!form.name.trim()) {
      newErrors.name = "Medication name is required";
    }
    if (!form.dosage.trim()) {
      newErrors.dosage = "Dosage is required";
    }
    if (!form.frequency) {
      newErrors.frequency = "Frequency is required";
    }
    if (!form.duration) {
      newErrors.duration = "Duration is required";
    }
    if (form.refillReminder) {
      if (
        !form.currentSupply ||
        isNaN(Number(form.currentSupply)) ||
        Number(form.currentSupply) <= 0
      ) {
        newErrors.currentSupply = "Current supply must be a positive number";
      }
      if (
        !form.refillAt ||
        isNaN(Number(form.refillAt)) ||
        Number(form.refillAt) < 0 ||
        Number(form.refillAt) > 100
      ) {
        newErrors.refillAt = "Refill at percentage must be between 0-100";
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };


  const handleSave = async () => {
    const colors = ["#4CAF50", "#2196F3", "#FF9800", "#E91E63", "#9C27B0"];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    try {
      if (!validateForm()) {
        Alert.alert(
          "Validation Error",
          "Please fill all required fields correctly."
        );
        return;
      }
      if (isSubmitting) return;
      setIsSubmitting(true);

      const durationValue =
        DURATIONS.find((d) => d.label === form.duration)?.value || -1;

      const schedule = form.times.map((time) => {
        return { time: time, days: [] };
      });

      const medicationData = {
        id: Math.random().toString(36).substr(2, 9), 
        name: form.name,
        dosage: form.dosage,
        frequency: form.frequency,
        duration: durationValue, 
        startDate: form.startDate.toISOString(),
        times: form.times,
        notes: form.notes,
        reminderEnabled: form.reminderEnabled,
        refillReminder: form.refillReminder, 
        currentSupply: form.currentSupply ? Number(form.currentSupply) : 0,
        totalSupply: form.currentSupply ? Number(form.currentSupply) : 0, 
        refillAt: form.refillAt ? Number(form.refillAt) : 0,
        color: randomColor,
        lastRefillDate: form.currentSupply
          ? new Date().toISOString()
          : undefined, 
        schedule: schedule, 
      };

      await addMedication(medicationData); 


      Alert.alert(
        "Success",
        "Medication added successfully",
        [
          {
            text: "OK",
            onPress: () => router.back(), 
          },
        ],
        { cancelable: false }
      );
    } catch (error) {
      console.error("Save error:", error);
      Alert.alert(
        "Error",
        "Failed to save medication. Please try again.",
        [{ text: "OK" }],
        { cancelable: false }
      );
    } finally {
      setIsSubmitting(false); 
    }
  };


  const onTimeChange = (event: any, selectedTime: Date | undefined) => {
    setShowTimePicker(false);
    if (selectedTime && editingTimeIndex !== null) {
      const newTime = selectedTime.toLocaleTimeString("default", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      setForm((prev) => {
        const newTimes = [...prev.times];
        newTimes[editingTimeIndex] = newTime;
        return { ...prev, times: newTimes };
      });
    }
    setEditingTimeIndex(null); 
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <View style={styles.container}>
        <LinearGradient
          colors={["#1a8e2d", "#146922"]} 
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}
        />
        <View style={styles.content}>
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
              accessibilityLabel="Go back"
            >
              <Ionicons name="chevron-back" size={28} color={"#1a8e2d"} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>New Medication</Text>
          </View>
          <ScrollView
            style={styles.formContainer}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.formContentContainer}
          >
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Basic Information</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={[styles.mainInput, errors.name && styles.inputError]}
                  placeholder="Medication Name"
                  placeholderTextColor={"#999"}
                  value={form.name}
                  onChangeText={(text) => {
                    setForm({ ...form, name: text });
                    if (errors.name) {
                      setErrors({ ...errors, name: "" });
                    }
                  }}
                  accessibilityLabel="Medication name input"
                />
                {errors.name && (
                  <Text style={styles.errorText}>{errors.name}</Text>
                )}
              </View>
              <View style={styles.inputContainer}>
                <TextInput
                  style={[styles.mainInput, errors.dosage && styles.inputError]}
                  placeholder="Dosage (e.g., 500mg)"
                  placeholderTextColor={"#999"}
                  value={form.dosage}
                  onChangeText={(text) => {
                    setForm({ ...form, dosage: text });
                    if (errors.dosage) {
                      setErrors({ ...errors, dosage: "" });
                    }
                  }}
                  accessibilityLabel="Dosage input"
                />
                {errors.dosage && (
                  <Text style={styles.errorText}>{errors.dosage}</Text>
                )}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>How Often</Text>
              {errors.frequency && (
                <Text style={styles.errorText}>{errors.frequency}</Text>
              )}
              {renderFrequencyOptions()}

              {form.frequency && form.frequency !== "As needed" && (
                <View style={styles.timesContainer}>
                  <Text style={styles.timesTitle}>Medication Times</Text>
                  {form.times.map((time, index) => (
                    <TouchableOpacity
                      key={index}
                      style={styles.timeButton}
                      onPress={() => {
                        setEditingTimeIndex(index); 
                        setShowTimePicker(true);
                      }}
                      accessibilityLabel={`Edit time ${time}`}
                    >
                      <View style={styles.timeIconContainer}>
                        <Ionicons
                          name="time-outline"
                          size={20}
                          color={"#1a8e2d"}
                        />
                      </View>
                      <Text style={styles.timeButtonText}>{time}</Text>
                      <Ionicons
                        name="chevron-forward"
                        size={20}
                        color={"#666"}
                      />
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {showTimePicker && editingTimeIndex !== null && (
                <DateTimePicker
                  mode="time"
                  value={(() => {
                    const [hours, minutes] = form.times[editingTimeIndex]
                      .split(":")
                      .map(Number);
                    const date = new Date();
                    date.setHours(hours, minutes, 0, 0);
                    return date;
                  })()}
                  onChange={onTimeChange}
                />
              )}
            </View>

           
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>For How Long</Text>
              {errors.duration && (
                <Text style={styles.errorText}>{errors.duration}</Text>
              )}
              {renderDurationOptions()}

              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShowDatePicker(true)}
                accessibilityLabel={`Starts on ${form.startDate.toLocaleDateString()}`}
              >
                <View style={styles.dateIconContainer}>
                  <Ionicons name="calendar" size={20} color={"#1a8e2d"} />
                </View>
                <Text style={styles.dateButtonText}>
                  Starts {form.startDate.toLocaleDateString()}
                </Text>
                <Ionicons name="chevron-forward" size={20} color={"#666"} />
              </TouchableOpacity>
              {showDatePicker && (
                <DateTimePicker
                  value={form.startDate}
                  mode="date"
                  onChange={(event, date) => {
                    setShowDatePicker(false);
                    if (date) setForm({ ...form, startDate: date });
                  }}
                />
              )}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Reminders</Text>
              <View style={styles.card}>
                <View style={styles.switchRow}>
                  <View style={styles.switchLabelContainer}>
                    <View style={styles.iconContainer}>
                      <Ionicons
                        name="notifications"
                        color={"#1a8e2d"}
                        size={20}
                      />
                    </View>
                    <View>
                      <Text style={styles.switchLabel}>
                        Medication Reminders
                      </Text>
                      <Text style={styles.switchSubLabel}>
                        Get notified when it is time to take your medication.
                      </Text>
                    </View>
                  </View>
                  <Switch
                    value={form.reminderEnabled}
                    trackColor={{ false: "#ddd", true: "#1a8e2d" }}
                    thumbColor={"white"}
                    onValueChange={(value) =>
                      setForm({ ...form, reminderEnabled: value })
                    }
                    accessibilityLabel="Toggle medication reminders"
                  />
                </View>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Refill Tracking</Text>
              <View style={styles.card}>
                <View style={styles.switchRow}>
                  <View style={styles.switchLabelContainer}>
                    <View style={styles.iconContainer}>
                      <Ionicons name="cube" color={"#E64A19"} size={20} />
                    </View>
                    <View>
                      <Text style={styles.switchLabel}>
                        Enable Refill Tracking
                      </Text>
                      <Text style={styles.switchSubLabel}>
                        Track your supply and get reminders when it's time to
                        refill.
                      </Text>
                    </View>
                  </View>
                  <Switch
                    value={form.refillReminder}
                    trackColor={{ false: "#ddd", true: "#E64A19" }}
                    thumbColor={"white"}
                    onValueChange={(value) =>
                      setForm({ ...form, refillReminder: value })
                    }
                    accessibilityLabel="Toggle refill tracking"
                  />
                </View>
                {form.refillReminder && (
                  <View style={styles.refillInputsContainer}>
                    <View style={styles.inputContainer}>
                      <TextInput
                        style={[
                          styles.input,
                          errors.currentSupply && styles.inputError,
                        ]}
                        placeholder="Current Supply (units)"
                        placeholderTextColor="#999"
                        keyboardType="numeric"
                        value={form.currentSupply}
                        onChangeText={(text) => {
                          setForm({ ...form, currentSupply: text });
                          if (errors.currentSupply) {
                            setErrors((prev) => ({
                              ...prev,
                              currentSupply: "",
                            }));
                          }
                        }}
                        accessibilityLabel="Current supply input"
                      />
                      {errors.currentSupply && (
                        <Text style={styles.errorText}>
                          {errors.currentSupply}
                        </Text>
                      )}
                    </View>
                    <View style={styles.inputContainer}>
                      <TextInput
                        style={[
                          styles.input,
                          errors.refillAt && styles.inputError,
                        ]}
                        placeholder="Refill When Supply is at (%)"
                        placeholderTextColor="#999"
                        keyboardType="numeric"
                        value={form.refillAt}
                        onChangeText={(text) => {
                          setForm({ ...form, refillAt: text });
                          if (errors.refillAt) {
                            setErrors((prev) => ({ ...prev, refillAt: "" }));
                          }
                        }}
                        accessibilityLabel="Refill at percentage input"
                      />
                      {errors.refillAt && (
                        <Text style={styles.errorText}>{errors.refillAt}</Text>
                      )}
                    </View>
                  </View>
                )}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Notes</Text>
              <View style={styles.textAreaContainer}>
                <TextInput
                  style={styles.textArea}
                  placeholder="Add notes or special instructions..."
                  placeholderTextColor="#999"
                  value={form.notes}
                  onChangeText={(text) => setForm({ ...form, notes: text })}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  accessibilityLabel="Medication notes"
                />
              </View>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity
              style={[
                styles.saveButton,
                isSubmitting && styles.saveButtonDisabled,
              ]}
              onPress={handleSave} 
              disabled={isSubmitting} 
              accessibilityLabel={
                isSubmitting ? "Adding medication" : "Save medication"
              }
            >
              <LinearGradient
                colors={["#1a8e2d", "#146922"]}
                style={styles.saveButtonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text style={styles.saveButtonText}>Add Medication</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => router.back()}
              disabled={isSubmitting}
              accessibilityLabel="Cancel and go back"
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  headerGradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: Platform.OS === "ios" ? 140 : 120,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  content: {
    flex: 1,
    paddingTop: Platform.OS === "ios" ? 50 : 30,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 20,
    zIndex: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "white",
    marginLeft: 15,
  },
  formContainer: {
    flex: 1,
  },
  formContentContainer: {
    padding: 20,
    paddingBottom: 100, 
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 15,
    marginTop: 10,
  },
  mainInput: {
    fontSize: 20,
    color: "#333",
    padding: 15,
  },
  input: {
   
    fontSize: 16,
    color: "#333",
    padding: 15,
  },
  inputContainer: {
    backgroundColor: "white",
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  inputError: {
    borderColor: "#FF5252",
  },
  errorText: {
    color: "#FF5252",
    fontSize: 12,
    marginTop: 4,
    marginLeft: 12,
    marginBottom: 8, 
  },
  optionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginHorizontal: -5,
  },
  optionCard: {
    width: (width - 60) / 2, 
    backgroundColor: "white",
    borderRadius: 16,
    padding: 15,
    margin: 5,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  selectedOptionCard: {
    backgroundColor: "#1a8e2d",
    borderColor: "#1a8e2d",
  },
  optionIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  selectedOptionIcon: {
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  optionLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: "#333",
    textAlign: "center",
  },
  selectedOptionLabel: {
    color: "white",
  },
  durationNumber: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1a8e2d",
    marginBottom: 5,
  },
  selectedDurationNumber: {
    color: "white",
  },
  dateButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 16,
    padding: 15,
    marginTop: 15,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  dateIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  dateButtonText: {
    flex: 1,
    fontSize: 16,
    color: "#333",
  },
  timesContainer: {
    marginTop: 20,
  },
  timesTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 10,
  },
  timeButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white", 
    borderRadius: 16,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  timeIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  timeButtonText: {
    flex: 1,
    fontSize: 16,
    color: "#333",
  },
  card: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  switchLabelContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    paddingRight: 10, 
  },
  iconContainer: {
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  switchLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  switchSubLabel: {
    fontSize: 13,
    color: "#666",
    marginTop: 2,
  },
  refillInputsContainer: {
    marginTop: 20,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  textAreaContainer: {
    backgroundColor: "white",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  textArea: {
    height: 100,
    padding: 15,
    fontSize: 16,
    color: "#333",
  },
  footer: {
    padding: 20,
    backgroundColor: "white",
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
    position: "absolute", 
    bottom: 0,
    left: 0,
    right: 0,
  },
  saveButton: {
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 12,
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonGradient: {
    paddingVertical: 15,
    justifyContent: "center",
    alignItems: "center",
  },
  saveButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "700",
  },
  cancelButton: {
    paddingVertical: 15,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "white",
  },
  cancelButtonText: {
    color: "#666",
    fontSize: 16,
    fontWeight: "600",
  },
});

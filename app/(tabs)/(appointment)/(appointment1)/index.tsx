import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Platform,
  Alert,
  ActivityIndicator,
  Switch,
} from "react-native";
import DateTimePicker from '@react-native-community/datetimepicker'; 
import * as Notifications from "expo-notifications";
import { AppointmentType } from "../index";


const schedulePushNotification = async (appointment: AppointmentType) => {
  try {
    const triggerDate = new Date(new Date(appointment.dateTime).getTime() - 15 * 60 * 1000); 
    const now = new Date();
    const finalTriggerDate = triggerDate > now ? triggerDate : new Date(new Date(appointment.dateTime).getTime() + 1000);

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: `🔔 Upcoming Appointment: ${appointment.title}`,
        body: `Your appointment with Dr. ${appointment.doctorName} for ${appointment.specialization} is scheduled for ${appointment.time} on ${appointment.date}.`,
        data: { appointmentId: appointment.id },
      },
      trigger: {
        date: finalTriggerDate,
      },
    });
    console.log(`Notification scheduled for ${appointment.title} with ID: ${notificationId}`);
    return notificationId;
  } catch (error) {
    console.error("Error scheduling push notification:", error);
    return undefined;
  }
};


export default function ScheduleAppointmentScreen() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [doctorName, setDoctorName] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const onDateChange = (event: any, date?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (date) {
      setSelectedDate(date);
    }
  };

  const onTimeChange = (event: any, time?: Date) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (time) {
      setSelectedTime(time);
    }
  };

  const handleScheduleAppointment = useCallback(async () => {
    if (!title || !doctorName || !specialization || !selectedDate || !selectedTime) {
      Alert.alert("Missing Information", "Please fill in all required fields.");
      return;
    }

    setIsLoading(true);
    try {
      const combinedDateTime = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        selectedDate.getDate(),
        selectedTime.getHours(),
        selectedTime.getMinutes(),
        0
      );

      const newAppointment: AppointmentType = {
        id: `appt-${Date.now()}-${Math.random().toString(36).substring(7)}`,
        title,
        doctorName,
        specialization,
        dateTime: combinedDateTime.toISOString(),
        date: combinedDateTime.toLocaleDateString(),
        time: combinedDateTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        color: "#00bfa6",
        status: "scheduled",
        reminderEnabled: reminderEnabled,
      };

      if (reminderEnabled) {
        const notificationId = await schedulePushNotification(newAppointment);
        if (notificationId) {
            console.log("Notification ID saved to appointment:", notificationId);
        }
      }

      Alert.alert("Success", "Appointment scheduled successfully!", [
        { text: "OK", onPress: () => router.back() }
      ]);
    } catch (error) {
      console.error("Failed to schedule appointment:", error);
      Alert.alert("Error", "Failed to schedule appointment. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [title, doctorName, specialization, selectedDate, selectedTime, reminderEnabled, router]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Schedule New Appointment</Text>
      </View>

      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Appointment Title</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., General Check-up"
            value={title}
            onChangeText={setTitle}
            editable={!isLoading}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Doctor's Name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Dr. Jane Doe"
            value={doctorName}
            onChangeText={setDoctorName}
            editable={!isLoading}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Specialization</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Cardiology"
            value={specialization}
            onChangeText={setSpecialization}
            editable={!isLoading}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Date</Text>
          <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.datePickerButton} disabled={isLoading}>
            <Text style={styles.datePickerText}>{selectedDate.toLocaleDateString()}</Text>
            <Ionicons name="calendar-outline" size={24} color="#666" />
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={selectedDate}
              mode="date"
              display="default"
              onChange={onDateChange}
              minimumDate={new Date()}
            />
          )}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Time</Text>
          <TouchableOpacity onPress={() => setShowTimePicker(true)} style={styles.datePickerButton} disabled={isLoading}>
            <Text style={styles.datePickerText}>{selectedTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
            <Ionicons name="time-outline" size={24} color="#666" />
          </TouchableOpacity>
          {showTimePicker && (
            <DateTimePicker
              value={selectedTime}
              mode="time"
              display="default"
              onChange={onTimeChange}
            />
          )}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Enable Reminder</Text>
          <Switch
            trackColor={{ false: "#767577", true: "#00bfa6" }}
            thumbColor={reminderEnabled ? "#f4f3f4" : "#f4f3f4"}
            ios_backgroundColor="#3e3e3e"
            onValueChange={setReminderEnabled}
            value={reminderEnabled}
            disabled={isLoading}
          />
        </View>

        <TouchableOpacity
          style={styles.scheduleButton}
          onPress={handleScheduleAppointment}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.scheduleButtonText}>Confirm Appointment</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f9fc',
  },
  scrollContent: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
  },
  backButton: {
    padding: 10,
    borderRadius: 10,
    backgroundColor: '#E5E7EB',
    marginRight: 15,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  form: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 50,
    fontSize: 16,
    color: '#1F2937',
    backgroundColor: '#F9FAFB',
  },
  datePickerButton: {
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
  datePickerText: {
    fontSize: 16,
    color: '#1F2937',
  },
  scheduleButton: {
    backgroundColor: '#00bfa6',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    shadowColor: '#00bfa6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  scheduleButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
  },
});

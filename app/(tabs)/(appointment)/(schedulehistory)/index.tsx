import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
  Alert,
} from "react-native";
import { getAppointments } from "@/utils/storage";
import { AppointmentType } from "../index"; 

export default function AppointmentHistoryScreen() {
  const router = useRouter();
  const [historyAppointments, setHistoryAppointments] = useState<AppointmentType[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadHistoryAppointments = useCallback(async () => {
    setIsLoading(true);
    try {
      const appointments = await getAppointments();
      const filtered = appointments.filter(
        (appt) => appt.status === "completed" || appt.status === "cancelled"
      );
      const sorted = filtered.sort((a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime());
      setHistoryAppointments(sorted);
    } catch (error) {
      console.error("Error loading history appointments:", error);
      Alert.alert("Error", "Failed to load appointment history. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadHistoryAppointments();
      return () => {};
    }, [loadHistoryAppointments])
  );

  const getStatusColor = (status: AppointmentType["status"]) => {
    switch (status) {
      case "completed": return "#42A5F5";
      case "cancelled": return "#EF5350";
      default: return "#757575";
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Appointment History</Text>
      </View>

      {isLoading ? (
        <View style={styles.loadingState}>
          <ActivityIndicator size="large" color="#00bfa6" />
          <Text style={styles.loadingText}>Loading history...</Text>
        </View>
      ) : historyAppointments.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="time-outline" size={60} color="#ccc" />
          <Text style={styles.emptyStateText}>No past appointments found.</Text>
        </View>
      ) : (
        <ScrollView style={styles.historyList} showsVerticalScrollIndicator={false}>
          {historyAppointments.map((appointment) => (
            <View key={appointment.id} style={styles.appointmentCard}>
              <View style={[styles.appointmentBadge, { backgroundColor: `${appointment.color}15` }]}>
                <Ionicons name="calendar" size={24} color={appointment.color} />
              </View>
              <View style={styles.appointmentInfo}>
                <Text style={styles.appointmentTitle}>{appointment.title}</Text>
                <Text style={styles.doctorName}>Dr. {appointment.doctorName}</Text>
                <Text style={styles.specialization}>{appointment.specialization}</Text>
                <View style={styles.timeContainer}>
                  <Ionicons name="time-outline" size={16} color="#666" />
                  <Text style={styles.timeText}>{appointment.time} on {appointment.date}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(appointment.status) }]}>
                    <Text style={styles.statusText}>{appointment.status}</Text>
                  </View>
                </View>
              </View>
            </View>
          ))}
          <View style={{ height: 20 }} />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f9fc',
    paddingTop: Platform.OS === 'ios' ? 50 : 20, 
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  backButton: {
    padding: 10,
    borderRadius: 10,
    backgroundColor: '#E5E7EB',
    marginRight: 15,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
    flex: 1,
  },
  loadingState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 50,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    padding: 30,
    backgroundColor: "white",
    borderRadius: 16,
    marginHorizontal: 20,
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
  historyList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  appointmentCard: {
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
    elevation: 3,
  },
  appointmentBadge: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  appointmentInfo: {
    flex: 1,
  },
  appointmentTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  doctorName: {
    fontSize: 14,
    color: "#666",
    marginBottom: 2,
  },
  specialization: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
    fontStyle: "italic",
  },
  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  timeText: {
    color: "#666",
    fontSize: 14,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    marginLeft: 8,
  },
  statusText: {
    color: "white",
    fontSize: 12,
    fontWeight: "500",
    textTransform: "capitalize",
  },
});

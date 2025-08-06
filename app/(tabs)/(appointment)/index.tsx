import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import * as Notifications from "expo-notifications"; 
import { Link, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { registerForPushNotificationsAsync } from "../../../utils/notifications";
import {
  getAppointments,
  getTodaysAppointments,
  getUpcomingAppointments,
  updateAppointmentStatus,
} from "../../../utils/storage";
import { useTabBar } from "../_layout";

const { width } = Dimensions.get("window");

export interface AppointmentType {
  dateTime: string | number | Date;
  id: string;
  title: string;
  doctorName: string;
  specialization: string;
  time: string;
  date: string;
  color: string;
  status: "scheduled" | "confirmed" | "completed" | "cancelled";
  reminderEnabled: boolean;
  notificationId?: string;
}

interface AppointmentQucikAction {
  icon:
    | "calendar-outline"
    | "notifications-outline"
    | "time-outline"
    | "medkit-outline";
  labelLines: [string, string];
  route:
    | "./(appointment1)"
    | "./(notifications)"
    | "./(schedulehistory)"
    | "./(doctor)";
  color: string;
  gradient: [string, string];
  accessibilityLabel: string;
}

const APPOINTMENT_QUICK_ACTION: AppointmentQucikAction[] = [
  {
    icon: "calendar-outline",
    labelLines: ["Schedule", "Appointments"],
    route: "./(appointment1)",
    color: "#2E7D32",
    gradient: ["#4CAF50", "#2E7D32"],
    accessibilityLabel: "Schedule Appointments",
  },
  {
    icon: "notifications-outline",
    labelLines: ["View", "Schedules"],
    route: "./(notifications)",
    color: "#1976D2",
    gradient: ["#2196F3", "#1976D2"],
    accessibilityLabel: "View Schedules",
  },
  {
    icon: "time-outline",
    labelLines: ["History", "Log"],
    route: "./(schedulehistory)",
    color: "#C2185B",
    gradient: ["#E91E63", "#C2185B"],
    accessibilityLabel: "View history log",
  },
  {
    icon: "medkit-outline",
    labelLines: ["Doctors", "Select Special Doctor"],
    route: "./(doctor)",
    color: "#E64A19",
    gradient: ["#FF5722", "#E64A19"],
    accessibilityLabel: "Select Special Doctor",
  },
];

function QuickActionButton({ action }: { action: AppointmentQucikAction }) {
  return (
    <Link href={action.route} asChild>
      <TouchableOpacity
        style={styles.quickActionButton}
        accessibilityLabel={action.accessibilityLabel}
      >
        <LinearGradient
          colors={action.gradient}
          style={styles.quickActionGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Ionicons name={action.icon} size={24} color="white" />
          <View style={styles.quickActionLabel}>
            <Text style={styles.quickActionText}>{action.labelLines[0]}</Text>
            <Text style={styles.quickActionText}>{action.labelLines[1]}</Text>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Link>
  );
}

function AppointmentCard({
  appointment,
  onStatusUpdate,
  isUpdatingGlobal,
}: {
  appointment: AppointmentType;
  onStatusUpdate: (
    id: string,
    newStatus: AppointmentType["status"]
  ) => Promise<void>;
  isUpdatingGlobal: string | null;
}) {
  const getStatusColor = (status: AppointmentType["status"]) => {
    switch (status) {
      case "scheduled":
        return "#FFA726";
      case "confirmed":
        return "#66BB6A";
      case "completed":
        return "#42A5F5";
      case "cancelled":
        return "#EF5350";
      default:
        return "#757575";
    }
  };

  const isCurrentAppointmentUpdating = isUpdatingGlobal === appointment.id;

  return (
    <View style={styles.appointmentCard}>
      <View
        style={[
          styles.appointmentBadge,
          { backgroundColor: `${appointment.color}15` },
        ]}
      >
        <Ionicons name="calendar" size={24} color={appointment.color} />
      </View>
      <View style={styles.appointmentInfo}>
        <Text style={styles.appointmentTitle}>{appointment.title}</Text>
        <Text style={styles.doctorName}>Dr. {appointment.doctorName}</Text>
        <Text style={styles.specialization}>{appointment.specialization}</Text>
        <View style={styles.timeContainer}>
          <Ionicons name="time-outline" size={16} color="#666" />
          <Text style={styles.timeText}>{appointment.time}</Text>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(appointment.status) },
            ]}
          >
            <Text style={styles.statusText}>{appointment.status}</Text>
          </View>
        </View>
      </View>
      {appointment.status === "scheduled" && (
        <View style={styles.actionButtons}>
          {isCurrentAppointmentUpdating ? (
            <ActivityIndicator color={appointment.color} />
          ) : (
            <>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: "#66BB6A" }]}
                onPress={() => onStatusUpdate(appointment.id, "confirmed")}
              >
                <Ionicons name="checkmark" size={20} color="white" />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: "#EF5350" }]}
                onPress={() => onStatusUpdate(appointment.id, "cancelled")}
              >
                <Ionicons name="close" size={20} color="white" />
              </TouchableOpacity>
            </>
          )}
        </View>
      )}
    </View>
  );
}

export default function AppointmentHomeScreen() {
  const router = useRouter();
  const [showNotifications, setShowNotifications] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingGlobal, setIsUpdatingGlobal] = useState<string | null>(null);
  const { scrollY } = useTabBar();
  const [todayAppointments, setTodayAppointments] = useState<AppointmentType[]>(
    []
  );
  const [upcomingAppointments, setUpcomingAppointments] = useState<
    AppointmentType[]
  >([]);

  const scheduleAppointmentReminder = useCallback(
    async (appointment: AppointmentType) => {
      try {
        if (appointment.notificationId) {
          await Notifications.cancelScheduledNotificationAsync(
            appointment.notificationId
          );
        }

        if (
          !appointment.reminderEnabled ||
          ["completed", "cancelled"].includes(appointment.status)
        ) {
          return;
        }

        const appointmentDate = new Date(appointment.dateTime);
        const now = new Date();

        if (appointmentDate.getTime() - now.getTime() < 5 * 60 * 1000) {
          console.log("Appointment is too soon, skipping reminder");
          return;
        }

        const triggerTime = new Date(
          appointmentDate.getTime() - 15 * 60 * 1000
        );

        const notificationId = await Notifications.scheduleNotificationAsync({
          content: {
            title: `🔔 Appointment Reminder: ${appointment.title}`,
            body: `Your appointment with Dr. ${appointment.doctorName} is coming up.`,
            data: { appointmentId: appointment.id },
          },
          trigger: triggerTime > now ? { date: triggerTime } : null,
        });

        return notificationId;
      } catch (error) {
        console.error("Notification scheduling error:", error);
        return null;
      }
    },
    []
  );
  const loadAppointments = useCallback(async () => {
    setIsLoading(true);
    try {
      const [today, upcoming] = await Promise.all([
        getTodaysAppointments(),
        getUpcomingAppointments(),
      ]);
      setTodayAppointments(today);
      setUpcomingAppointments(upcoming);

      for (const appointment of [...today, ...upcoming]) {
        if (
          (appointment.reminderEnabled && appointment.status === "scheduled") ||
          appointment.status === "confirmed"
        ) {
          await scheduleAppointmentReminder(appointment);
        } else if (!appointment.reminderEnabled && appointment.notificationId) {
          await Notifications.cancelScheduledNotificationAsync(
            appointment.notificationId
          );
        }
      }
    } catch (error) {
      console.error("Error loading appointments:", error);
      Alert.alert("Error", "Failed to load appointments. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [scheduleAppointmentReminder]);

  const setupNotifications = useCallback(async () => {
    try {
      const token = await registerForPushNotificationsAsync();
      if (!token) {
        console.log("Failed to get push notification token");
        return;
      }
      Notifications.addNotificationReceivedListener((notification) => {
        console.log("Notification received in foreground:", notification);
        const { title, body } = notification.request.content;
        Alert.alert(title ?? "Notification", body ?? "");
      });

      const allAppointments = await getAppointments();
      for (const appointment of allAppointments) {
        if (appointment.reminderEnabled && appointment.status === "scheduled") {
          await scheduleAppointmentReminder(appointment);
        } else if (!appointment.reminderEnabled && appointment.notificationId) {
          await Notifications.cancelScheduledNotificationAsync(
            appointment.notificationId
          );
        }
      }
    } catch (error) {
      console.error("Error setting up notifications:", error);
      Alert.alert(
        "Notification Error",
        "Failed to set up reminders. Please check app permissions."
      );
    }
  }, [scheduleAppointmentReminder]);

  useEffect(() => {
    let notificationSubscription: Notifications.Subscription;

    const setup = async () => {
      await loadAppointments();
      notificationSubscription = Notifications.addNotificationReceivedListener(
        (notification) => {
          console.log("Notification received in foreground:", notification);
          const { title, body } = notification.request.content;
          Alert.alert(title ?? "Notification", body ?? "");
        }
      );
    };

    setup();
    return () => {
      notificationSubscription?.remove();
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadAppointments();
      setupNotifications();
      return () => {};
    }, [loadAppointments, setupNotifications])
  );

  const handleStatusUpdate = async (
    id: string,
    newStatus: AppointmentType["status"]
  ) => {
    try {
      setIsUpdatingGlobal(id);

      await updateAppointmentStatus(id, newStatus);

      const updatedAppointment = [
        ...todayAppointments,
        ...upcomingAppointments,
      ].find((a) => a.id === id);

      if (updatedAppointment) {
        if (["completed", "cancelled"].includes(newStatus)) {
          if (updatedAppointment.notificationId) {
            await Notifications.cancelScheduledNotificationAsync(
              updatedAppointment.notificationId
            );
          }
        } else if (updatedAppointment.reminderEnabled) {
          await scheduleAppointmentReminder(updatedAppointment);
        }
      }

      await loadAppointments();
    } catch (error) {
      Alert.alert("Update Failed", "Could not update appointment status");
    } finally {
      setIsUpdatingGlobal(null);
    }
  };

  const handleClearAllData = () => {
    Alert.alert(
      "Clear All Data",
      "Are you sure you want to clear all appointment data? This action cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Clear",
          onPress: async () => {
            try {
              await Notifications.cancelAllScheduledNotificationsAsync();
              await loadAppointments(); 
              Alert.alert("Success", "All data cleared.");
            } catch (error) {
              Alert.alert("Error", "Failed to clear data.");
            }
          },
          style: "destructive",
        },
      ]
    );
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
              <Text style={styles.greeting}>Appointments</Text>
            </View>
            <TouchableOpacity
              style={styles.notificationButton}
              onPress={() => setShowNotifications(true)}
              accessibilityLabel={`View notifications..`}
            >
              <Ionicons name="notifications-outline" size={24} color="white" />
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        <View style={styles.quickActionsContainer}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            {APPOINTMENT_QUICK_ACTION.map((action) => (
              <QuickActionButton key={action.labelLines[0]} action={action} />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today's Appointments</Text>
            <Link href="./(notifications)" asChild>
              <TouchableOpacity accessibilityLabel="View Schedules">
                <Text style={styles.seeAllButton}>See All</Text>
              </TouchableOpacity>
            </Link>
          </View>

          {isLoading ? (
            <View style={styles.loadingState}>
              <ActivityIndicator size="large" color="#00bfa6" />
              <Text style={styles.loadingText}>Loading appointments...</Text>
            </View>
          ) : todayAppointments.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="calendar-outline" size={48} color="#ccc" />
              <Text style={styles.emptyStateText}>
                No appointments scheduled for today
              </Text>
              <Link href="./(appointment1)" asChild>
                <TouchableOpacity
                  style={styles.scheduleButton}
                  accessibilityLabel="Schedule new appointment"
                >
                  <Text style={styles.scheduleButtonText}>
                    Schedule Appointment
                  </Text>
                </TouchableOpacity>
              </Link>
            </View>
          ) : (
            <View>
              {todayAppointments.map((appointment) => (
                <AppointmentCard
                  key={appointment.id}
                  appointment={appointment}
                  onStatusUpdate={handleStatusUpdate}
                  isUpdatingGlobal={isUpdatingGlobal}
                />
              ))}
            </View>
          )}
        </View>

        {!isLoading && upcomingAppointments.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Upcoming Appointments</Text>
            </View>
            {upcomingAppointments.map((appointment) => (
              <AppointmentCard
                key={appointment.id}
                appointment={appointment}
                onStatusUpdate={handleStatusUpdate}
                isUpdatingGlobal={isUpdatingGlobal}
              />
            ))}
          </View>
        )}

        <View style={styles.clearDataContainer}>
          <TouchableOpacity
            style={styles.clearDataButton}
            onPress={handleClearAllData}
          >
            <Ionicons name="trash-outline" size={20} color="#FF5252" />
            <Text style={styles.clearDataText}>Clear All Data</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Modal
        visible={showNotifications}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowNotifications(false)}
        accessibilityLabel="Notifications modal"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Notifications</Text>
              <TouchableOpacity
                onPress={() => setShowNotifications(false)}
                style={styles.closeButton}
                accessibilityLabel="Close notifications"
              >
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            {todayAppointments.length === 0 ? (
              <View style={styles.emptyNotificationState}>
                <Ionicons
                  name="notifications-off-outline"
                  size={40}
                  color="#ccc"
                />
                <Text style={styles.emptyNotificationText}>
                  No scheduled appointments for today!
                </Text>
              </View>
            ) : (
              <ScrollView showsVerticalScrollIndicator={false}>
                {todayAppointments.map((appointment) => (
                  <View key={appointment.id} style={styles.notificationItem}>
                    <View style={styles.notificationIcon}>
                      <Ionicons
                        name="calendar"
                        size={24}
                        color={appointment.color}
                      />
                    </View>
                    <View style={styles.notificationContent}>
                      <Text style={styles.notificationTitle}>
                        {appointment.title}
                      </Text>
                      <Text style={styles.notificationMessage}>
                        {appointment.doctorName}
                      </Text>
                      <Text style={styles.notificationTime}>
                        {appointment.time}
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={[
                        styles.takeDoseButton,
                        { backgroundColor: appointment.color },
                      ]}
                      onPress={() => {
                        handleStatusUpdate(appointment.id, "confirmed");
                        setShowNotifications(false);
                      }}
                      disabled={isUpdatingGlobal === appointment.id}
                      accessibilityLabel={`Confirm appointment of ${appointment.title} from notification`}
                    >
                      {isUpdatingGlobal === appointment.id ? (
                        <ActivityIndicator color="white" />
                      ) : (
                        <Text style={styles.takeDoseText}>Confirm</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                ))}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </Animated.ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f7f9fc",
    paddingBottom: Platform.OS === "ios" ? 85 : 65,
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
    alignItems: "center",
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
  content: {
    flex: 1,
    paddingTop: 20,
  },
  quickActionsContainer: {
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  quickActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 15,
  },
  quickActionButton: {
    width: (width - 52) / 2,
    height: 110,
    borderRadius: 16,
    overflow: "hidden",
  },
  quickActionGradient: {
    flex: 1,
    padding: 15,
  },
  quickActionLabel: {
    flex: 1,
    justifyContent: "space-between",
  },
  quickActionText: {
    fontSize: 14,
    fontWeight: "600",
    color: "white",
    marginTop: 8,
  },
  section: {
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 5,
  },
  seeAllButton: {
    color: "#00bfa6",
    fontWeight: "600",
  },
  loadingState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  timeText: {
    marginLeft: 5,
    color: "#666",
    fontSize: 14,
  },
  takeDoseButton: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 15,
    marginLeft: 10,
    justifyContent: "center",
    alignItems: "center",
    minWidth: 70,
  },
  takeDoseText: {
    color: "white",
    fontWeight: "600",
    fontSize: 14,
  },
  flex1: {
    flex: 1,
  },
  notificationButton: {
    position: "relative",
    padding: 8,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderRadius: 12,
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "white",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  closeButton: {
    padding: 5,
  },
  notificationItem: {
    flexDirection: "row",
    padding: 15,
    borderRadius: 12,
    backgroundColor: "#f5f5f5",
    marginBottom: 10,
    alignItems: "center",
  },
  notificationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#E8F5E9",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  notificationMessage: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  notificationTime: {
    fontSize: 12,
    color: "#999",
  },
  emptyState: {
    alignItems: "center",
    padding: 30,
    backgroundColor: "white",
    borderRadius: 16,
    marginTop: 10,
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
  scheduleButton: {
    backgroundColor: "#00bfa6",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  scheduleButtonText: {
    color: "white",
    fontWeight: "600",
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
  actionButtons: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  clearDataContainer: {
    padding: 20,
    alignItems: "center",
  },
  clearDataButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFEBEE",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FFCDD2",
  },
  clearDataText: {
    color: "#FF5252",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
  emptyNotificationState: {
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    minHeight: 100,
  },
  emptyNotificationText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
});

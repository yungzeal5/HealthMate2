import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { Link, useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  AppState,
  Dimensions,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Svg, { Circle } from "react-native-svg";
import {
  registerForPushNotificationsAsync,
  scheduleMedicationReminder,
} from "../../../utils/notifications";
import {
  DoseHistory,
  getMedication,
  getTodaysDoses,
  Medication,
  recordDose,
} from "../../../utils/storage";
import { useTabBar } from "../_layout";

const { width } = Dimensions.get("window");


const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface QuickAction {
  icon:
    | "add-circle-outline"
    | "calendar-outline"
    | "time-outline"
    | "cube-outline";
  labelLines: [string, string];
  route: "./(medications)/add" | "./(calendar)" | "./(history)" | "./(refills)";
  color: string;
  gradient: [string, string];
  accessibilityLabel: string;
}

const QUICK_ACTIONS: QuickAction[] = [
  {
    icon: "add-circle-outline",
    labelLines: ["Add", "Medication"],
    route: "./(medications)/add",
    color: "#2E7D32",
    gradient: ["#4CAF50", "#2E7D32"],
    accessibilityLabel: "Add new medication",
  },
  {
    icon: "calendar-outline",
    labelLines: ["Calendar", "View"],
    route: "./(calendar)",
    color: "#1976D2",
    gradient: ["#2196F3", "#1976D2"],
    accessibilityLabel: "View calendar",
  },
  {
    icon: "time-outline",
    labelLines: ["History", "Log"],
    route: "./(history)",
    color: "#C2185B",
    gradient: ["#E91E63", "#C2185B"],
    accessibilityLabel: "View history log",
  },
  {
    icon: "cube-outline",
    labelLines: ["Refill", "Tracker"],
    route: "./(refills)",
    color: "#E64A19",
    gradient: ["#FF5722", "#E64A19"],
    accessibilityLabel: "Track medication refills",
  },
];

interface CircularProgressProps {
  progress: number;
  totalDoses: number;
  completedDoses: number;
}


function CircularProgress({
  progress,
  totalDoses,
  completedDoses,
}: CircularProgressProps) {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const size = width * 0.55;
  const strokeWidth = 15;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  
  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: progress,
      duration: 1500, 
      useNativeDriver: true, 
    }).start();
  }, [progress, animatedValue]);


  const strokeDashoffset = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [circumference, 0], 
  });

  return (
    <View
      style={styles.progressContainer}
      accessibilityRole="progressbar"
      accessibilityLabel="Daily medication progress"
    >
      <View style={styles.progressTextContainer}>
        <Text style={styles.progressPercentage}>
          {Math.round(progress * 100)}%
        </Text>
        <Text style={styles.progressDetails}>
          {completedDoses} of {totalDoses} doses
        </Text>
      </View>
      <Svg width={size} height={size} style={styles.progressRing}>
        
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(255, 255, 255, 0.2)" 
          strokeWidth={strokeWidth}
          fill="none"
        />
        
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="white" 
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference} 
          strokeDashoffset={strokeDashoffset} 
          strokeLinecap="round" 
          transform={`rotate(-90 ${size / 2} ${size / 2})`} 
        />
      </Svg>
    </View>
  );
}

function QuickActionButton({ action }: { action: QuickAction }) {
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


export default function HomeScreen() {
  const router = useRouter();
  const [showNotifications, setShowNotifications] = useState(false);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [todaysMedications, setTodaysMedications] = useState<Medication[]>([]);
  const [completedDoses, setCompletedDoses] = useState(0);
  const [doseHistory, setDoseHistory] = useState<DoseHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true); 
  const [isTakingDose, setIsTakingDose] = useState<string | null>(null); 
  const { scrollY } = useTabBar();

  
  const loadMedications = useCallback(async () => {
    setIsLoading(true); 
    try {
      const [allMedications, todaysDoses] = await Promise.all([
        getMedication(),
        getTodaysDoses(),
      ]);

      setDoseHistory(todaysDoses);
      setMedications(allMedications);

      
      const today = new Date();
      const todayMeds = allMedications.filter((med) => {
        const startDate = new Date(med.startDate);
        const durationStr = String(med.duration); 
        const durationDays = parseInt(durationStr.split(" ")[0]); 

        
        if (
          durationDays === -1 || 
          (today >= startDate &&
            today <=
              new Date(
                startDate.getTime() + durationDays * 24 * 60 * 60 * 1000
              ))
        ) {
          return true;
        }
        return false;
      });

      setTodaysMedications(todayMeds);

      
      const completed = todaysDoses.filter((dose) => dose.taken).length;
      setCompletedDoses(completed);
    } catch (error) {
      console.error("Error loading medications:", error);
      Alert.alert("Error", "Failed to load medication data. Please try again.");
    } finally {
      setIsLoading(false); 
    }
  }, []); 

  
  const setupNotifications = async () => {
    try {
      const token = await registerForPushNotificationsAsync();
      if (!token) {
        console.log("Failed to get push notification token");
        
        return;
      }

      
      const medications = await getMedication();
      for (const medication of medications) {
        if (medication.reminderEnabled) {
          await scheduleMedicationReminder(medication);
        }
      }
    } catch (error) {
      console.error("Error setting up notifications:", error);
      Alert.alert(
        "Notification Error",
        "Failed to set up reminders. Please check app permissions."
      );
    }
  };

  
  useEffect(() => {
    loadMedications();
    setupNotifications();

    
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (nextAppState === "active") {
        loadMedications();
      }
    });

    
    return () => {
      subscription.remove();
    };
    }, [loadMedications]); 

  
  useFocusEffect(
    useCallback(() => {
      loadMedications();
      
      return () => {};
    }, [loadMedications])
  );

  
  const handleTakeDose = async (medication: Medication) => {
    setIsTakingDose(medication.id); 
    try {
      
      await recordDose(medication.id, true, new Date().toISOString());
      await loadMedications(); 
    } catch (error) {
      console.error("Error recording dose:", error);
      Alert.alert("Error", "Failed to record dose. Please try again.");
    } finally {
        setIsTakingDose(null); 
    }
  };

  
  const isDoseTaken = (medicationId: string) => {
    return doseHistory.some(
      (dose) => dose.medicationId === medicationId && dose.taken
    );
  };

 
  const totalDoses = todaysMedications.reduce(
    (acc, med) => acc + (med.times ? med.times.length : 0), 
    0
  );

  const progress = totalDoses > 0 ? completedDoses / totalDoses : 0;

  const pendingDoses = todaysMedications.filter((med) => !isDoseTaken(med.id));

  const handleClearAllData = () => {
  
  };

  return (
    <><LinearGradient colors={["#008f7a", "#00bfa6"]} style={styles.header}>
      <View style={styles.headerContent}>
        <View style={styles.headerTop}>
          <View style={styles.flex1}>
            <Text style={styles.greeting}>Daily Progress</Text>
          </View>
          <TouchableOpacity
            style={styles.notificationButton}
            onPress={() => setShowNotifications(true)}
            accessibilityLabel={`View notifications. You have ${pendingDoses.length} pending doses.`}
          >
            <Ionicons name="notifications-outline" size={24} color="white" />
            {pendingDoses.length > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationCount}>
                  {pendingDoses.length}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
        <CircularProgress
          progress={progress}
          totalDoses={totalDoses}
          completedDoses={completedDoses} />
      </View>
    </LinearGradient>
    <Animated.ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      onScroll={Animated.event(
        [{ nativeEvent: { contentOffset: { y: scrollY } } }],
        { useNativeDriver: true }
      )}
      scrollEventThrottle={16}
    >


        <View style={styles.content}>
          <View style={styles.quickActionsContainer}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.quickActionsGrid}>
              {QUICK_ACTIONS.map((action) => (
                <QuickActionButton key={action.labelLines[0]} action={action} />
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Today's Schedule</Text>
              <Link href="./(calendar)" asChild>
                <TouchableOpacity accessibilityLabel="View full calendar">
                  <Text style={styles.seeAllButton}>See All</Text>
                </TouchableOpacity>
              </Link>
            </View>
            {isLoading ? (
              <View style={styles.loadingState}>
                <ActivityIndicator size="large" color="#00bfa6" />
                <Text style={styles.loadingText}>
                  Loading today's schedule...
                </Text>
              </View>
            ) : todaysMedications.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="medical-outline" size={48} color="#ccc" />
                <Text style={styles.emptyStateText}>
                  No medications scheduled for today
                </Text>
                <Link href="./(medications)/add" asChild>
                  <TouchableOpacity
                    style={styles.addMedicationButton}
                    accessibilityLabel="Add new medication"
                  >
                    <Text style={styles.addMedicationButtonText}>
                      Add Medication
                    </Text>
                  </TouchableOpacity>
                </Link>
              </View>
            ) : (
              todaysMedications.map((medication) => {
                const taken = isDoseTaken(medication.id);
                return (
                  <View key={medication.id} style={styles.doseCard}>
                    <View
                      style={[
                        styles.doseBadge,
                        { backgroundColor: `${medication.color}15` },
                      ]}
                    >
                      <Ionicons
                        name="medical"
                        size={24}
                        color={medication.color} />
                    </View>
                    <View style={styles.doseInfo}>
                      <View>
                        <Text style={styles.medicineName}>{medication.name}</Text>
                        <Text style={styles.dosageInfo}>{medication.dosage}</Text>
                      </View>
                      <View style={styles.doseTime}>
                        <Ionicons name="time-outline" size={16} color="#666" />

                        {medication.times && medication.times.length > 0 ? (
                          <Text style={styles.timeText}>
                            {medication.times.join(", ")}
                          </Text>
                        ) : (
                          <Text style={styles.timeText}>No time specified</Text>
                        )}
                      </View>
                    </View>
                    {taken ? (
                      <View style={[styles.takenBadge]}>
                        <Ionicons
                          name="checkmark-circle"
                          size={20}
                          color="#00bfa6" />
                        <Text style={styles.takenText}>Taken</Text>
                      </View>
                    ) : (
                      <TouchableOpacity
                        style={[
                          styles.takeDoseButton,
                          { backgroundColor: medication.color },
                        ]}
                        onPress={() => handleTakeDose(medication)}
                        disabled={isTakingDose === medication.id}
                        accessibilityLabel={`Take dose of ${medication.name}`}
                      >
                        {isTakingDose === medication.id ? (
                          <ActivityIndicator color="white" />
                        ) : (
                          <Text style={styles.takeDoseText}>Take</Text>
                        )}
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })
            )}
          </View>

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
                <Text style={styles.modalTitle}>Pending Doses</Text>
                <TouchableOpacity
                  onPress={() => setShowNotifications(false)}
                  style={styles.closeButton}
                  accessibilityLabel="Close notifications"
                >
                  <Ionicons name="close" size={24} color="#333" />
                </TouchableOpacity>
              </View>
              {pendingDoses.length === 0 ? (
                <View style={styles.emptyNotificationState}>
                  <Ionicons
                    name="notifications-off-outline"
                    size={40}
                    color="#ccc" />
                  <Text style={styles.emptyNotificationText}>
                    No pending doses for today!
                  </Text>
                </View>
              ) : (
                <ScrollView showsVerticalScrollIndicator={false}>
                  {pendingDoses.map(
                    (
                      medication
                    ) => (
                      <View key={medication.id} style={styles.notificationItem}>
                        <View style={styles.notificationIcon}>
                          <Ionicons
                            name="medical"
                            size={24}
                            color={medication.color} />
                        </View>
                        <View style={styles.notificationContent}>
                          <Text style={styles.notificationTitle}>
                            {medication.name}
                          </Text>
                          <Text style={styles.notificationMessage}>
                            {medication.dosage}
                          </Text>
                          <Text style={styles.notificationTime}>
                            {medication.times
                              ? medication.times.join(", ")
                              : "No time specified"}
                          </Text>
                        </View>
                        <TouchableOpacity
                          style={[
                            styles.takeDoseButton,
                            { backgroundColor: medication.color },
                          ]}
                          onPress={() => {
                            handleTakeDose(medication);
                            setShowNotifications(false);
                          } }
                          disabled={isTakingDose === medication.id}
                          accessibilityLabel={`Take dose of ${medication.name} from notification`}
                        >
                          {isTakingDose === medication.id ? (
                            <ActivityIndicator color="white" />
                          ) : (
                            <Text style={styles.takeDoseText}>Take</Text>
                          )}
                        </TouchableOpacity>
                      </View>
                    )
                  )}
                </ScrollView>
              )}
            </View>
          </View>
        </Modal>
      </Animated.ScrollView></>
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
  doseCard: {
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
  doseBadge: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  doseInfo: {
    flex: 1,
    justifyContent: "space-between",
  },
  medicineName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  dosageInfo: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  doseTime: {
    flexDirection: "row",
    alignItems: "center",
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
  progressContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 10,
  },
  progressTextContainer: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  progressPercentage: {
    fontSize: 36,
    fontWeight: "bold",
    color: "white",
  },
  progressLabel: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.9)",
    marginTop: 4,
  },
  progressRing: {
    transform: [{ rotate: "-90deg" }],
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
  notificationBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    backgroundColor: "#FF5252", 
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#008f7a", 
    paddingHorizontal: 4,
  },
  notificationCount: {
    color: "white",
    fontSize: 11,
    fontWeight: "bold",
  },
  progressDetails: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.8)",
    marginTop: 4,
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
  addMedicationButton: {
    backgroundColor: "#00bfa6",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  addMedicationButtonText: {
    color: "white",
    fontWeight: "600",
  },
  takenBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8F5E9",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginLeft: 10,
  },
  takenText: {
    color: "#00bfa6",
    fontWeight: "600",
    fontSize: 14,
    marginLeft: 4,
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
  clearDataContainer: {
    padding: 20,
    alignItems: "center",
  },
  clearDataButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFEBEE", // Light red background
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FFCDD2",
  },
  clearDataText: {
    color: "#FF5252", // Red text
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
});

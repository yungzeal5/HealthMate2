import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { AppointmentType, Medication, getAppointmentById, updateAppointmentNotificationId } from "./storage";
import { NotificationChannel, NotificationData, NotificationType } from "./types/notifications";


Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true, 
  }),
});


const CHANNELS: NotificationChannel[] = [
  {
    id: "default",
    name: "Default",
    importance: Notifications.AndroidImportance.MAX,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: "#1a8e2d",
  },
  {
    id: "medication",
    name: "Medication Reminders",
    importance: Notifications.AndroidImportance.HIGH,
  },
  {
    id: "appointment",
    name: "Appointment Reminders",
    importance: Notifications.AndroidImportance.HIGH,
  },
];

export async function initNotificationChannels() {
  if (Platform.OS === "android") {
    for (const channel of CHANNELS) {
      await Notifications.setNotificationChannelAsync(channel.id, {
        name: channel.name,
        importance: channel.importance,
        vibrationPattern: channel.vibrationPattern,
        lightColor: channel.lightColor,
      });
    }
  }
}

export async function registerForPushNotificationsAsync(): Promise<string | null> {
  let token: string | null = null;

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  console.log("Push notification permission status:", finalStatus);

  if (finalStatus !== "granted") {
    return null;
  }

  try {
    const response = await Notifications.getExpoPushTokenAsync({
      projectId: "822b837f-e2d0-452f-bdd8-5ed146bc1b32",
    });

    token = response.data;

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "default",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#1a8e2d",
      });
    }

    return token;
  } catch (error) {
    console.error("Error getting push token:", error);
    return null;
  }
}


export async function scheduleMedicationReminder(
  medication: Medication
): Promise<string[] | undefined> {
  if (!medication.reminderEnabled) return;

  const identifiers: string[] = [];

  try {
    
    await cancelMedicationReminders(medication.id);

    for (const time of medication.times) {
      const [hours, minutes] = time.split(":").map(Number);
      const now = new Date();
      const scheduleTime = new Date();
      scheduleTime.setHours(hours, minutes, 0, 0);

      
      if (scheduleTime <= now) {
        scheduleTime.setDate(scheduleTime.getDate() + 1);
      }

      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: "Medication Reminder",
          body: `Time to take ${medication.name} (${medication.dosage})`,
          data: { medicationId: medication.id },
        },
        trigger: {
          channelId: 'default',
          date: scheduleTime,
          repeats: true,
        },
      });

      identifiers.push(identifier);
    }

    console.log(`Scheduled ${identifiers.length} medication reminders for ${medication.name}.`);
    // IMPORTANT: You should update your Medication object in AsyncStorage
    // to store these identifiers, e.g., medication.notificationIds = identifiers;
    // await updateMedicationNotificationIds(medication.id, identifiers);
    return identifiers;
  } catch (error) {
    console.error(`Error scheduling medication reminder for ${medication.name}:`, error);
    return undefined;
  }
}


export async function scheduleRefillReminder(
  medication: Medication
): Promise<string | undefined> {
  if (!medication.refillReminder) return;

  try {
   
    if (medication.currentSupply <= medication.refillAt) {
      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: "Refill Reminder",
          body: `Your ${medication.name} supply is running low. Current supply: ${medication.currentSupply}`,
          data: { medicationId: medication.id, type: "refill" },
        },
        trigger: null,
      });

      console.log(`Refill reminder scheduled for ${medication.name}.`);
      return identifier;
    }
  } catch (error) {
    console.error("Error scheduling refill reminder:", error);
    return undefined;
  }
}


export async function cancelMedicationReminders(medicationId: string): Promise<void> {
  try {
    const scheduledNotifications = await Notifications.getAllScheduledNotificationsAsync();

    for (const notification of scheduledNotifications) {
      const data = notification.content.data as { medicationId?: string; type?: string } | null;
      if (data?.medicationId === medicationId && (data?.type !== 'appointment')) { 
        await Notifications.cancelScheduledNotificationAsync(notification.identifier);
      }
    }

    console.log(`Canceled all reminders for medication ID: ${medicationId}`);
  } catch (error) {
    console.error("Error canceling medication reminders:", error);
  }
}


export async function updateMedicationReminders(medication: Medication): Promise<void> {
  try {
    await scheduleMedicationReminder(medication); 
    await scheduleRefillReminder(medication);
  } catch (error) {
    console.error("Error updating medication reminders:", error);
  }
}



export async function scheduleAppointmentReminder(
  appointment: AppointmentType
): Promise<string | undefined> {
  if (!appointment.reminderEnabled) {
    await cancelAppointmentReminder(appointment.id);
    return;
  }

  try {
    const appointmentDateTime = new Date(appointment.dateTime); 

    const triggerDate = new Date(appointmentDateTime.getTime() - (15 * 60 * 1000));

    if (triggerDate.getTime() <= Date.now()) {
      console.log(`Skipping past or immediate reminder for appointment ID: ${appointment.id}`);
      await cancelAppointmentReminder(appointment.id);
      return;
    }

    await cancelAppointmentReminder(appointment.id);

    const identifier = await Notifications.scheduleNotificationAsync({
      content: {
        title: "AppointmentType Reminder",
        body: `Upcoming appointment: ${appointment.title} with Dr. ${appointment.doctorName} on ${appointmentDateTime.toLocaleDateString()} at ${appointmentDateTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
        data: { appointmentId: appointment.id, type: "appointment" }, 
      },
      trigger: null,//triggerDate 
    });

    console.log(`Scheduled reminder ${identifier} for appointment ID: ${appointment.id}`);
    // IMPORTANT: You need to update your AppointmentType object in AsyncStorage
    // to store this 'identifier', e.g.:
    // await updateAppointmentNotificationId(appointment.id, identifier);
    return identifier;
  } catch (error) {
    console.error(`Error scheduling appointment reminder for ${appointment.id}:`, error);
    return undefined;
  }
}

// Cancel appointment reminder
export async function cancelAppointmentReminder(appointmentId: string): Promise<void> {
  try {
    // OPTION 1: More efficient if notificationId is stored (recommended)
    const appointment = await getAppointmentById(appointmentId); // Get the appointment from storage
    if (appointment?.notificationId) {
      await Notifications.cancelScheduledNotificationAsync(appointment.notificationId);
      console.log(`Canceled reminder directly for appointment ID: ${appointmentId} with ID ${appointment.notificationId}`);
      // Clear the notificationId from storage after cancellation
      await updateAppointmentNotificationId(appointmentId, undefined);
      return; // Exit early if found and cancelled directly
    }

    // OPTION 2: Fallback/less efficient method if notificationId is not found (or not stored)
    const scheduledNotifications = await Notifications.getAllScheduledNotificationsAsync();
    for (const notification of scheduledNotifications) {
      const data = notification.content.data as { appointmentId?: string; type?: string } | null;
      if (data?.appointmentId === appointmentId && data?.type === "appointment") {
        await Notifications.cancelScheduledNotificationAsync(notification.identifier);
        console.log(`Canceled reminder (via scan) for appointment ID: ${appointmentId}`);
        // Clear the notificationId from storage in case it was missed earlier
        await updateAppointmentNotificationId(appointmentId, undefined);
      }
    }

    console.log(`Finished canceling reminders for appointment ID: ${appointmentId}`);
  } catch (error) {
    console.error(`Error canceling appointment reminder for ${appointmentId}:`, error);
  }
}


// Update appointment reminder
export async function updateAppointmentReminder(appointment: AppointmentType): Promise<void> {
  try {
    // This function now effectively handles both cancellation and rescheduling
    await scheduleAppointmentReminder(appointment);
  } catch (error) {
    console.error(`Error updating appointment reminder for ${appointment.id}:`, error);
  }
}
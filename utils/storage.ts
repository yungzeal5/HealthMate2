// utils/storage.ts (or wherever your storage file is)

import AsyncStorage from "@react-native-async-storage/async-storage";
import 'react-native-get-random-values'; // Make sure this is at the very top
import { v4 as uuidv4 } from 'uuid'; // Import uuidv4


const MEDICATION_KEY = "@medications";
const DOSE_HISTORY_KEY = "@dose_history";
const APPOINTMENTS_KEY = '@appointments'; // Already exists

export interface Medication {
  schedule: any; // This could be made more specific if you define a Schedule interface
  id: string;
  name: string;
  dosage: string;
  times: string[];
  startDate: string;
  duration: number; // FIX: Changed from string to number to match AddMedicationScreen
  color: string;
  reminderEnabled: boolean;
  currentSupply: number;
  totalSupply: number;
  refillAt: number;
  refillReminder: boolean;
  lastRefillDate?: string;
  notificationIds?: string[]; // Add this for medication reminders if you want to store multiple
  refillNotificationId?: string; // Add this for refill reminders
}

export interface DoseHistory {
  id: string;
  medicationId: string;
  timestamp: string; // ISO string for full date and time
  taken: boolean;
}

export interface AppointmentType {
  id: string;
  title: string;
  doctorName: string;
  specialization: string;
  // Removed 'date' and 'time' for consistency with dateTime
  dateTime: string; // New: ISO 8601 string (e.g., "YYYY-MM-DDTHH:mm:ss.sssZ")
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
  notes?: string;
  location?: string;
  reminderEnabled: boolean;
  color: string;
  notificationId?: string; // <--- ADD THIS LINE to store the Expo notification ID
}


/**
 * Retrieves all medication entries from AsyncStorage.
 * @returns A Promise that resolves to an array of Medication objects.
 */
export async function getMedication(): Promise<Medication[]> {
  try {
    const data = await AsyncStorage.getItem(MEDICATION_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error getting medications:", error);
    return [];
  }
}


export async function addMedication(medication: Medication): Promise<void> {
  try {
    const medications = await getMedication();
    medications.push(medication);
    await AsyncStorage.setItem(MEDICATION_KEY, JSON.stringify(medications));
  } catch (error) {
    console.error("Error adding medication:", error);
    throw error;
  }
}


export async function updateMedication(
  updatedMedication: Medication
): Promise<void> {
  try {
    const medications = await getMedication();
    const index = medications.findIndex(
      (med) => med.id === updatedMedication.id
    );
    if (index !== -1) {
      medications[index] = updatedMedication;
      await AsyncStorage.setItem(MEDICATION_KEY, JSON.stringify(medications));
    } else {
      console.warn(`Medication with id ${updatedMedication.id} not found for update.`);
    }
  } catch (error) {
    console.error("Error updating medication:", error);
    throw error;
  }
}


export async function deleteMedication(id: string): Promise<void> {
  try {
    const medications = await getMedication();
    const updatedMedications = medications.filter((med) => med.id !== id);
    await AsyncStorage.setItem(
      MEDICATION_KEY,
      JSON.stringify(updatedMedications)
    );
  } catch (error) {
    console.error("Error deleting medication:", error);
    throw error;
  }
}


export async function getDoseHistory(): Promise<DoseHistory[]> {
  try {
    const data = await AsyncStorage.getItem(DOSE_HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error getting dose history:", error);
    return [];
  }
}


export async function getTodaysDoses(): Promise<DoseHistory[]> {
  try {
    const history = await getDoseHistory();
    const today = new Date().toDateString(); // Get today's date string (e.g., "Mon May 20 2024")
    return history.filter(
      (dose) => new Date(dose.timestamp).toDateString() === today
    );
  } catch (error) {
    console.error("Error getting today's doses:", error);
    return [];
  }
}


export async function recordDose(
  medicationId: string,
  taken: boolean,
  timestamp: string
): Promise<void> {
  try {
    const history = await getDoseHistory();
    const newDose: DoseHistory = {
      id: uuidv4(), // Changed to uuidv4
      medicationId,
      timestamp,
      taken,
    };

    history.push(newDose);
    await AsyncStorage.setItem(DOSE_HISTORY_KEY, JSON.stringify(history));

    // Update medication supply if the dose is marked as taken
    if (taken) {
      const medications = await getMedication();
      const medication = medications.find((med) => med.id === medicationId);
      if (medication) {
        if (medication.currentSupply > 0) {
          medication.currentSupply -= 1; // Decrement supply
          await updateMedication(medication); // Save updated medication
        } else {
          console.warn(`Attempted to decrement supply for ${medication.name} (ID: ${medicationId}) but currentSupply is already 0.`);
        }
      } else {
        console.warn(`Medication with ID ${medicationId} not found when recording dose.`);
      }
    }
  } catch (error) {
    console.error("Error recording dose:", error);
    throw error;
  }
}


export async function clearAllData(): Promise<void> {
  try {
    await AsyncStorage.multiRemove([MEDICATION_KEY, DOSE_HISTORY_KEY, APPOINTMENTS_KEY]); // Clear appointment data too
  } catch (error) {
    console.error("Error clearing data:", error);
    throw error;
  }
}
export interface AppointmentType {
  id: string;
  title: string; // e.g., "Dental Check-up"
  doctorName: string; // e.g., "Dr. Alice Smith"
  specialization: string; // e.g., "Dentist"
  time: string; // e.g., "10:00 AM"
  date: string; // e.g., "2025-06-08"
  color: string; // A color associated with the appointment
  status: "scheduled" | "confirmed" | "completed" | "cancelled";
  reminderEnabled: boolean; // Indicates if reminders are on
  notificationId?: string; // To store the Expo notification ID if scheduled
}

export async function scheduleAppointment(appointment: Omit<AppointmentType, 'id' | 'status' | 'notificationId'>): Promise<AppointmentType> {
  try {
    const appointments = await getAppointments();
    const newAppointment: AppointmentType = {
      ...appointment,
      id: uuidv4(), // Using uuid for ID generation
      status: 'scheduled'
    };

    await AsyncStorage.setItem(
      APPOINTMENTS_KEY,
      JSON.stringify([...appointments, newAppointment])
    );

    return newAppointment;
  } catch (error) {
    console.error('Error scheduling appointment:', error);
    throw error;
  }
}

export async function getAppointments(): Promise<AppointmentType[]> {
  try {
    const appointments = await AsyncStorage.getItem(APPOINTMENTS_KEY);
    return appointments ? JSON.parse(appointments) : [];
  } catch (error) {
    console.error('Error getting appointments:', error);
    throw error;
  }
}


export async function getAppointmentById(appointmentId: string): Promise<AppointmentType | undefined> {
    try {
        const appointments = await getAppointments();
        return appointments.find(apt => apt.id === appointmentId);
    } catch (error) {
        console.error(`Error getting appointment by ID ${appointmentId}:`, error);
        return undefined;
    }
}


export async function updateAppointmentStatus(
  appointmentId: string,
  status: AppointmentType['status']
): Promise<AppointmentType> {
  try {
    const appointments = await getAppointments();
    const appointmentIndex = appointments.findIndex(apt => apt.id === appointmentId);

    if (appointmentIndex === -1) {
      throw new Error('AppointmentType not found');
    }

    const updatedAppointment = {
      ...appointments[appointmentIndex],
      status
    };

    appointments[appointmentIndex] = updatedAppointment;
    await AsyncStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(appointments));

    return updatedAppointment;
  } catch (error) {
    console.error('Error updating appointment status:', error);
    throw error;
  }
}

/**
 * NEW FUNCTION: Updates the notificationId for a specific appointment.
 */
export async function updateAppointmentNotificationId(
  appointmentId: string,
  notificationId: string | undefined // Can be undefined to clear the ID
): Promise<void> {
  try {
    const appointments = await getAppointments();
    const appointmentIndex = appointments.findIndex(apt => apt.id === appointmentId);

    if (appointmentIndex !== -1) {
      appointments[appointmentIndex].notificationId = notificationId;
      await AsyncStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(appointments));
      console.log(`Updated notification ID for appointment ${appointmentId}: ${notificationId}`);
    } else {
      console.warn(`AppointmentType with ID ${appointmentId} not found for notification ID update.`);
    }
  } catch (error) {
    console.error(`Error updating notification ID for appointment ${appointmentId}:`, error);
    throw error;
  }
}


export async function deleteAppointment(appointmentId: string): Promise<void> {
  try {
    const appointments = await getAppointments();
    const filteredAppointments = appointments.filter(apt => apt.id !== appointmentId);
    await AsyncStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(filteredAppointments));
  } catch (error) {
    console.error('Error deleting appointment:', error);
    throw error;
  }
}

export async function getTodaysAppointments(): Promise<AppointmentType[]> {
  try {
    const appointments = await getAppointments();
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    return appointments.filter(apt => {
      // Compare only the date part of the dateTime string
      return apt.dateTime.startsWith(today);
    });
  } catch (error) {
    console.error('Error getting today\'s appointments:', error);
    throw error;
  }
}

export async function getUpcomingAppointments(): Promise<AppointmentType[]> {
  try {
    const appointments = await getAppointments();
    const now = new Date(); // Current date and time (local)
    return appointments.filter(apt => {
      const aptDateTime = new Date(apt.dateTime); // Parse the ISO string to Date object
      return (
        aptDateTime >= now && // Filter for appointments from now onwards
        apt.status !== 'cancelled' &&
        apt.status !== 'completed'
      );
    }).sort((a, b) => {
      // Sort by dateTime directly
      return new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime();
    });
  } catch (error) {
    console.error('Error getting upcoming appointments:', error);
    throw error;
  }
}

type Chat = {
  id: string;
  messages: any[]; // Replace 'any' with your actual message type if available
  // Add other properties as needed
};

export const saveChat = async (chat: Chat): Promise<void> => {
  try {
    const chats = await AsyncStorage.getItem('chats');
    const updatedChats = chats ? [...JSON.parse(chats), chat] : [chat];
    await AsyncStorage.setItem('chats', JSON.stringify(updatedChats));
  } catch (error) {
    console.error('Error saving chat:', error);
    throw error;
  }
};
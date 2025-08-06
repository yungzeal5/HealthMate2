import { AndroidImportance } from 'expo-notifications';



export type NotificationType = 
  | 'medication' 
  | 'refill' 
  | 'appointment'
  | 'general'
  | 'reminder';

export interface NotificationData {
  type: NotificationType;
  id?: string; // Unique identifier for the notification
  medicationId?: string; // For medication-related notifications
  appointmentId?: string; // For appointment-related notifications
  redirectTo?: string; // Screen to navigate to when notification is pressed
  payload?: Record<string, any>; // Additional custom data
}

export interface NotificationChannel {
  id: string;
  name: string;
  description?: string;
  importance: AndroidImportance;
  vibrationPattern?: number[];
  lightColor?: string;
  sound?: string | boolean;
  enableLights?: boolean;
  enableVibrate?: boolean;
  showBadge?: boolean;
  lockScreenVisibility?: AndroidImportance;
}

// Predefined notification channels
export const DEFAULT_CHANNELS: NotificationChannel[] = [
  {
    id: 'default',
    name: 'Default Notifications',
    description: 'General app notifications',
    importance: AndroidImportance.DEFAULT,
    vibrationPattern: [0, 250, 250, 250],
    enableLights: true,
    enableVibrate: true,
  },
  {
    id: 'medication',
    name: 'Medication Reminders',
    description: 'Notifications for medication schedules',
    importance: AndroidImportance.HIGH,
    vibrationPattern: [0, 500, 250, 500],
    lightColor: '#1a8e2d',
    enableLights: true,
    enableVibrate: true,
  },
  {
    id: 'appointment',
    name: 'Appointment Alerts',
    description: 'Notifications for upcoming appointments',
    importance: AndroidImportance.MAX,
    vibrationPattern: [0, 1000, 500, 1000],
    lightColor: '#FF5722',
    enableLights: true,
    enableVibrate: true,
  },
  {
    id: 'urgent',
    name: 'Urgent Alerts',
    description: 'Critical health notifications',
    importance: AndroidImportance.MAX,
    vibrationPattern: [0, 1000, 500, 1000, 500, 1000],
    lightColor: '#FF0000',
    enableLights: true,
    enableVibrate: true,
  }
];

/**
 * Notification content type
 */
export interface NotificationContent {
  title: string;
  body: string;
  data?: NotificationData;
  sound?: boolean | string;
  vibrate?: number[] | boolean;
  priority?: 'default' | 'high' | 'max' | 'low' | 'min';
  badge?: number;
  autoDismiss?: boolean;
  sticky?: boolean;
}

/**
 * Notification request type
 */
export interface NotificationRequest {
  content: NotificationContent;
  trigger: NotificationTrigger;
  identifier?: string;
}

/**
 * Notification trigger types
 */
export type NotificationTrigger =
  | { seconds: number; repeats?: boolean }
  | { date: Date }
  | { channelId?: string }
  | null;
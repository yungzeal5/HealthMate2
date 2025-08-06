// app/utils/localization.ts

import * as Localization from 'expo-localization';
import { I18n } from 'i18n-js';
import AsyncStorage from '@react-native-async-storage/async-storage'; // For persisting language choice
import { I18nManager } from 'react-native'; // For RTL support if needed

// Keys for AsyncStorage
const LANGUAGE_KEY = 'user_selected_language';

// Define your translation dictionaries
const translations = {
  en: {
    // General UI
    selectLanguage: 'Select Language',
    languageChangedSuccessTitle: 'Language Changed',
    languageChangedSuccessMessage: 'App language changed to {{language}}.',
    errorTitle: 'Error',
    languageChangeErrorMessage: 'Failed to change language. Please try again.',
    savingLanguage: 'Saving language...',
    back: 'Back',

    // Appointment Home Screen (index.tsx)
    appointments: 'Appointments',
    viewNotifications: 'View notifications',
    quickActions: 'Quick Actions',
    scheduleAppointment: 'Schedule Appointment',
    viewAllNotifications: 'View All Notifications',
    appointmentHistory: 'Appointment History',
    findDoctors: 'Find Doctors',
    todaysAppointments: "Today's Appointments",
    seeAll: 'See All',
    loadingAppointments: 'Loading appointments...',
    noAppointmentsToday: 'No appointments scheduled for today',
    scheduleNewAppointment: 'Schedule New Appointment',
    upcomingAppointments: 'Upcoming Appointments',
    clearAllData: 'Clear All Data',
    clearAllDataConfirmTitle: 'Clear All Data',
    clearAllDataConfirmMessage: 'Are you sure you want to clear all appointment data? This action cannot be undone.',
    cancel: 'Cancel',
    clear: 'Clear',
    clearDataSuccess: 'All data cleared.',
    clearDataError: 'Failed to clear data.',
    todaysNotifications: "Today's Notifications",
    noNotificationsToday: 'No scheduled appointments for today!',
    confirm: 'Confirm',
    confirmAppointment: 'Confirm appointment',
    cancelAppointment: 'Cancel appointment',

    // Schedule Appointment Screen (schedule-appointment.tsx)
    scheduleNewAppointmentTitle: 'Schedule New Appointment',
    missingInfo: 'Missing Information',
    fillAllFields: 'Please fill in all required fields.',
    appointmentTitle: 'Appointment Title',
    exampleCheckup: 'e.g., General Check-up',
    doctorName: "Doctor's Name",
    exampleDoctor: 'e.g., Dr. Jane Doe',
    specialization: 'Specialization',
    exampleSpecialization: 'e.g., Cardiology',
    date: 'Date',
    time: 'Time',
    enableReminder: 'Enable Reminder',
    confirmAppointmentButton: 'Confirm Appointment',
    appointmentScheduledSuccessTitle: 'Success',
    appointmentScheduledSuccessMessage: 'Appointment scheduled successfully!',
    scheduleAppointmentError: 'Failed to schedule appointment. Please try again.',

    // Notifications Screen (notifications-screen.tsx)
    allAppointmentsNotifications: 'All Appointments & Notifications',
    loadingAllAppointments: 'Loading all appointments...',
    noAppointmentsNotifications: 'You have no scheduled appointments or notifications.',
    appointmentStatusUpdated: 'Appointment status updated to {{status}}.',
    updateStatusError: 'Failed to update appointment status.',

    // Appointment History Screen (appointment-history.tsx)
    appointmentHistoryTitle: 'Appointment History',
    loadingHistory: 'Loading history...',
    noPastAppointments: 'No past appointments found.',

    // Doctor Selection Screen (doctor-selection.tsx)
    findADoctor: 'Find a Doctor',
    searchDoctors: 'Search hospitals, pharmacies...',
    noDoctorsFound: 'No doctors found for this category.',
    pharmacy: 'Pharmacy',
    hospital: 'Hospital',
  },
  es: {
    // General UI
    selectLanguage: 'Seleccionar Idioma',
    languageChangedSuccessTitle: 'Idioma Cambiado',
    languageChangedSuccessMessage: 'El idioma de la aplicación ha cambiado a {{language}}.',
    errorTitle: 'Error',
    languageChangeErrorMessage: 'No se pudo cambiar el idioma. Por favor, inténtalo de nuevo.',
    savingLanguage: 'Guardando idioma...',
    back: 'Atrás',

    // Appointment Home Screen (index.tsx)
    appointments: 'Citas',
    viewNotifications: 'Ver notificaciones',
    quickActions: 'Acciones Rápidas',
    scheduleAppointment: 'Programar Cita',
    viewAllNotifications: 'Ver Todas las Notificaciones',
    appointmentHistory: 'Historial de Citas',
    findDoctors: 'Buscar Doctores',
    todaysAppointments: 'Citas de Hoy',
    seeAll: 'Ver Todo',
    loadingAppointments: 'Cargando citas...',
    noAppointmentsToday: 'No hay citas programadas para hoy',
    scheduleNewAppointment: 'Programar Nueva Cita',
    upcomingAppointments: 'Próximas Citas',
    clearAllData: 'Borrar Todos los Datos',
    clearAllDataConfirmTitle: 'Borrar Todos los Datos',
    clearAllDataConfirmMessage: '¿Estás seguro de que quieres borrar todos los datos de citas? Esta acción no se puede deshacer.',
    cancel: 'Cancelar',
    clear: 'Borrar',
    clearDataSuccess: 'Todos los datos borrados.',
    clearDataError: 'No se pudieron borrar los datos.',
    todaysNotifications: 'Notificaciones de Hoy',
    noNotificationsToday: '¡No hay citas programadas para hoy!',
    confirm: 'Confirmar',
    confirmAppointment: 'Confirmar cita',
    cancelAppointment: 'Cancelar cita',

    // Schedule Appointment Screen (schedule-appointment.tsx)
    scheduleNewAppointmentTitle: 'Programar Nueva Cita',
    missingInfo: 'Información Faltante',
    fillAllFields: 'Por favor, rellena todos los campos requeridos.',
    appointmentTitle: 'Título de la Cita',
    exampleCheckup: 'ej. Chequeo General',
    doctorName: 'Nombre del Doctor',
    exampleDoctor: 'ej. Dra. Jane Doe',
    specialization: 'Especialización',
    exampleSpecialization: 'ej. Cardiología',
    date: 'Fecha',
    time: 'Hora',
    enableReminder: 'Activar Recordatorio',
    confirmAppointmentButton: 'Confirmar Cita',
    appointmentScheduledSuccessTitle: 'Éxito',
    appointmentScheduledSuccessMessage: '¡Cita programada con éxito!',
    scheduleAppointmentError: 'No se pudo programar la cita. Por favor, inténtalo de nuevo.',

    // Notifications Screen (notifications-screen.tsx)
    allAppointmentsNotifications: 'Todas las Citas y Notificaciones',
    loadingAllAppointments: 'Cargando todas las citas...',
    noAppointmentsNotifications: 'No tienes citas programadas ni notificaciones.',
    appointmentStatusUpdated: 'Estado de la cita actualizado a {{status}}.',
    updateStatusError: 'No se pudo actualizar el estado de la cita.',

    // Appointment History Screen (appointment-history.tsx)
    appointmentHistoryTitle: 'Historial de Citas',
    loadingHistory: 'Cargando historial...',
    noPastAppointments: 'No se encontraron citas pasadas.',

    // Doctor Selection Screen (doctor-selection.tsx)
    findADoctor: 'Encontrar un Doctor',
    searchDoctors: 'Buscar hospitales, farmacias...',
    noDoctorsFound: 'No se encontraron doctores para esta categoría.',
    pharmacy: 'Farmacia',
    hospital: 'Hospital',
  },
  // Add more languages (fr, de) with their translations here
  fr: {
    // General UI
    selectLanguage: 'Sélectionner la Langue',
    languageChangedSuccessTitle: 'Langue Changée',
    languageChangedSuccessMessage: "La langue de l'application a été changée en {{language}}.",
    errorTitle: 'Erreur',
    languageChangeErrorMessage: "Échec du changement de langue. Veuillez réessayer.",
    savingLanguage: 'Enregistrement de la langue...',
    back: 'Retour',

    // Appointment Home Screen (index.tsx)
    appointments: 'Rendez-vous',
    viewNotifications: 'Voir les notifications',
    quickActions: 'Actions Rapides',
    scheduleAppointment: 'Prendre Rendez-vous',
    viewAllNotifications: 'Voir Toutes les Notifications',
    appointmentHistory: 'Historique des Rendez-vous',
    findDoctors: 'Trouver des Médecins',
    todaysAppointments: "Rendez-vous d'aujourd'hui",
    seeAll: 'Voir Tout',
    loadingAppointments: 'Chargement des rendez-vous...',
    noAppointmentsToday: "Aucun rendez-vous prévu pour aujourd'hui",
    scheduleNewAppointment: 'Prendre un Nouveau Rendez-vous',
    upcomingAppointments: 'Prochains Rendez-vous',
    clearAllData: 'Effacer Toutes les Données',
    clearAllDataConfirmTitle: 'Effacer Toutes les Données',
    clearAllDataConfirmMessage: "Êtes-vous sûr de vouloir effacer toutes les données de rendez-vous ? Cette action est irréversible.",
    cancel: 'Annuler',
    clear: 'Effacer',
    clearDataSuccess: 'Toutes les données effacées.',
    clearDataError: "Échec de l'effacement des données.",
    todaysNotifications: "Notifications d'aujourd'hui",
    noNotificationsToday: "Aucun rendez-vous prévu pour aujourd'hui !",
    confirm: 'Confirmer',
    confirmAppointment: 'Confirmer le rendez-vous',
    cancelAppointment: 'Annuler le rendez-vous',

    // Schedule Appointment Screen (schedule-appointment.tsx)
    scheduleNewAppointmentTitle: 'Prendre un Nouveau Rendez-vous',
    missingInfo: 'Informations Manquantes',
    fillAllFields: 'Veuillez remplir tous les champs requis.',
    appointmentTitle: 'Titre du Rendez-vous',
    exampleCheckup: 'ex. Bilan de santé général',
    doctorName: 'Nom du Médecin',
    exampleDoctor: 'ex. Dr. Jane Doe',
    specialization: 'Spécialisation',
    exampleSpecialization: 'ex. Cardiologie',
    date: 'Date',
    time: 'Heure',
    enableReminder: 'Activer le Rappel',
    confirmAppointmentButton: 'Confirmer le Rendez-vous',
    appointmentScheduledSuccessTitle: 'Succès',
    appointmentScheduledSuccessMessage: 'Rendez-vous programmé avec succès !',
    scheduleAppointmentError: "Échec de la programmation du rendez-vous. Veuillez réessayer.",

    // Notifications Screen (notifications-screen.tsx)
    allAppointmentsNotifications: 'Tous les Rendez-vous et Notifications',
    loadingAllAppointments: 'Chargement de tous les rendez-vous...',
    noAppointmentsNotifications: 'Vous n\'avez aucun rendez-vous ou notification programmé.',
    appointmentStatusUpdated: 'Statut du rendez-vous mis à jour à {{status}}.',
    updateStatusError: "Échec de la mise à jour du statut du rendez-vous.",

    // Appointment History Screen (appointment-history.tsx)
    appointmentHistoryTitle: 'Historique des Rendez-vous',
    loadingHistory: 'Chargement de l\'historique...',
    noPastAppointments: 'Aucun rendez-vous passé trouvé.',

    // Doctor Selection Screen (doctor-selection.tsx)
    findADoctor: 'Trouver un Médecin',
    searchDoctors: 'Rechercher des hôpitaux, pharmacies...',
    noDoctorsFound: 'Aucun médecin trouvé pour cette catégorie.',
    pharmacy: 'Pharmacie',
    hospital: 'Hôpital',
  },
  de: {
    // General UI
    selectLanguage: 'Sprache auswählen',
    languageChangedSuccessTitle: 'Sprache geändert',
    languageChangedSuccessMessage: 'App-Sprache wurde auf {{language}} geändert.',
    errorTitle: 'Fehler',
    languageChangeErrorMessage: 'Sprachwechsel fehlgeschlagen. Bitte versuchen Sie es erneut.',
    savingLanguage: 'Sprache wird gespeichert...',
    back: 'Zurück',

    // Appointment Home Screen (index.tsx)
    appointments: 'Termine',
    viewNotifications: 'Benachrichtigungen anzeigen',
    quickActions: 'Schnellaktionen',
    scheduleAppointment: 'Termin vereinbaren',
    viewAllNotifications: 'Alle Benachrichtigungen anzeigen',
    appointmentHistory: 'Terminverlauf',
    findDoctors: 'Ärzte finden',
    todaysAppointments: 'Heutige Termine',
    seeAll: 'Alle anzeigen',
    loadingAppointments: 'Termine werden geladen...',
    noAppointmentsToday: 'Keine Termine für heute geplant',
    scheduleNewAppointment: 'Neuen Termin vereinbaren',
    upcomingAppointments: 'Bevorstehende Termine',
    clearAllData: 'Alle Daten löschen',
    clearAllDataConfirmTitle: 'Alle Daten löschen',
    clearAllDataConfirmMessage: 'Sind Sie sicher, dass Sie alle Termindaten löschen möchten? Diese Aktion kann nicht rückgängig gemacht werden.',
    cancel: 'Abbrechen',
    clear: 'Löschen',
    clearDataSuccess: 'Alle Daten gelöscht.',
    clearDataError: 'Fehler beim Löschen der Daten.',
    todaysNotifications: 'Heutige Benachrichtigungen',
    noNotificationsToday: 'Keine Termine für heute geplant!',
    confirm: 'Bestätigen',
    confirmAppointment: 'Termin bestätigen',
    cancelAppointment: 'Termin absagen',

    // Schedule Appointment Screen (schedule-appointment.tsx)
    scheduleNewAppointmentTitle: 'Neuen Termin vereinbaren',
    missingInfo: 'Fehlende Informationen',
    fillAllFields: 'Bitte füllen Sie alle erforderlichen Felder aus.',
    appointmentTitle: 'Termintitel',
    exampleCheckup: 'z.B. Allgemeine Untersuchung',
    doctorName: 'Name des Arztes',
    exampleDoctor: 'z.B. Dr. Jane Doe',
    specialization: 'Spezialisierung',
    exampleSpecialization: 'z.B. Kardiologie',
    date: 'Datum',
    time: 'Uhrzeit',
    enableReminder: 'Erinnerung aktivieren',
    confirmAppointmentButton: 'Termin bestätigen',
    appointmentScheduledSuccessTitle: 'Erfolg',
    appointmentScheduledSuccessMessage: 'Termin erfolgreich vereinbart!',
    scheduleAppointmentError: 'Termin konnte nicht vereinbart werden. Bitte versuchen Sie es erneut.',

    // Notifications Screen (notifications-screen.tsx)
    allAppointmentsNotifications: 'Alle Termine & Benachrichtigungen',
    loadingAllAppointments: 'Alle Termine werden geladen...',
    noAppointmentsNotifications: 'Sie haben keine geplanten Termine oder Benachrichtigungen.',
    appointmentStatusUpdated: 'Terminstatus auf {{status}} aktualisiert.',
    updateStatusError: 'Fehler beim Aktualisieren des Terminstatus.',

    // Appointment History Screen (appointment-history.tsx)
    appointmentHistoryTitle: 'Terminverlauf',
    loadingHistory: 'Verlauf wird geladen...',
    noPastAppointments: 'Keine vergangenen Termine gefunden.',

    // Doctor Selection Screen (doctor-selection.tsx)
    findADoctor: 'Arzt finden',
    searchDoctors: 'Krankenhäuser, Apotheken suchen...',
    noDoctorsFound: 'Keine Ärzte für diese Kategorie gefunden.',
    pharmacy: 'Apotheke',
    hospital: 'Krankenhaus',
  },
};

// Create a new I18n instance
export const i1n = new I18n(translations);

// Set the locale once at the beginning of your app.
// You can also set a fallback locale in case a translation is missing.
i1n.enableFallback = true;
i1n.defaultLocale = 'en'; // Default language if no specific translation is found

/**
 * Configures i18n-js with the user's preferred language or device language.
 * This should be called once at app startup.
 * @returns The determined locale string.
 */
export async function setI18nConfig(): Promise<string> {
  try {
    // Try to get the user's saved language preference
    const savedLanguage = await AsyncStorage.getItem(LANGUAGE_KEY);
    let locale = savedLanguage;

    if (!locale) {
      
      const locales = Localization.getLocales();
      
      const bestMatch = locales.find(l => i1n.translations.hasOwnProperty(l.languageCode || ''));
      locale = bestMatch ? (bestMatch.languageCode || 'en') : 'en';
    }

   
    i1n.locale = locale;

    const rtlLanguages = ['ar', 'he', 'fa', 'ur'];
    I18nManager.forceRTL(rtlLanguages.includes(locale));

    return locale;
  } catch (error) {
    console.error("Error setting i18n config:", error);
    i1n.locale = i1n.defaultLocale;
    I18nManager.forceRTL(false);
    return i1n.defaultLocale;
  }
}

/**
 * Changes the active language of the application and persists the choice.
 * @param newLocale The new locale code (e.g., 'en', 'es').
 */
export async function changeLanguage(newLocale: string): Promise<void> {
  if (!i1n.translations.hasOwnProperty(newLocale)) {
    console.warn(`Attempted to set unsupported locale: ${newLocale}. Falling back to default.`);
    newLocale = i1n.defaultLocale;
  }

  try {
    await AsyncStorage.setItem(LANGUAGE_KEY, newLocale);
    i1n.locale = newLocale;
    // Forcing RTL change might require app reload on some platforms,
    // but for LTR languages, it's usually fine to just update the locale.
    // I18nManager.forceRTL(Localization.isRTL); // Re-evaluate RTL based on new locale if needed
  } catch (error) {
    console.error("Error changing language:", error);
    throw error; // Re-throw to allow calling component to handle
  }
}

import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { doctors } from '@/constants/data'
import { SafeAreaView } from 'react-native-safe-area-context';




const DoctorProfileScreen = () => {
    const router = useRouter();
    const { id } = useLocalSearchParams();
  // Find the doctor by ID
  const doctor = doctors.find(doc => doc.id === id);
  
  if (!doctor) {
    return (
      <View style={styles.notFoundContainer}>
        <Text style={styles.notFoundText}>Doctor not found</Text>
      </View>
    );
  }

  
  const doctorDetails = {
    about: generateDoctorAbout(doctor),
    education: getDoctorEducation(doctor),
    experience: getDoctorExperience(doctor),
    patientsTreated: getPatientsTreated(doctor),
    hospital: doctor.location,
    contact: generateContactInfo(doctor),
    specialties: getSpecialties(doctor),
  };

  const handleScheduleAppointment = () => {
    router.push(`../(appointment1)?doctorId=${doctor.id}`);
  };

  return (
  
    <ScrollView style={styles.container}>
     <SafeAreaView>
      {/* Header with back button */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Doctor Profile</Text>
      </View>

      {/* Doctor Profile Section */}
      <View style={styles.profileSection}>
        <Image source={{ uri: doctor.avatar }} style={styles.avatar} />
        <Text style={styles.name}>{doctor.name}</Text>
        <Text style={styles.category}>{doctor.category}</Text>
        <View style={styles.ratingContainer}>
          <Ionicons name="star" size={16} color="#FFD700" />
          <Text style={styles.ratingText}>{doctor.ratings}</Text>
        </View>
        <Text style={styles.hospital}>{doctorDetails.hospital}</Text>
      </View>

      {/* About Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <Text style={styles.sectionContent}>{doctorDetails.about}</Text>
      </View>

      {/* Education & Experience */}
      <View style={styles.detailsRow}>
        <View style={styles.detailBox}>
          <Ionicons name="school-outline" size={24} color="#00bfa6" />
          <Text style={styles.detailTitle}>Education</Text>
          <Text style={styles.detailText}>{doctorDetails.education}</Text>
        </View>
        <View style={styles.detailBox}>
          <Ionicons name="briefcase-outline" size={24} color="#00bfa6" />
          <Text style={styles.detailTitle}>Experience</Text>
          <Text style={styles.detailText}>{doctorDetails.experience}</Text>
        </View>
      </View>

      {/* Patients & Specialties */}
      <View style={styles.detailsRow}>
        <View style={styles.detailBox}>
          <Ionicons name="people-outline" size={24} color="#00bfa6" />
          <Text style={styles.detailTitle}>Patients Treated</Text>
          <Text style={styles.detailText}>{doctorDetails.patientsTreated}</Text>
        </View>
        <View style={styles.detailBox}>
          <Ionicons name="medkit-outline" size={24} color="#00bfa6" />
          <Text style={styles.detailTitle}>Specialties</Text>
          <Text style={styles.detailText}>{doctorDetails.specialties}</Text>
        </View>
      </View>

      {/* Contact Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Contact Information</Text>
        <View style={styles.contactItem}>
          <Ionicons name="location-outline" size={20} color="#666" />
          <Text style={styles.contactText}>{doctorDetails.hospital}</Text>
        </View>
        <View style={styles.contactItem}>
          <Ionicons name="call-outline" size={20} color="#666" />
          <Text style={styles.contactText}>{doctorDetails.contact.phone}</Text>
        </View>
        <View style={styles.contactItem}>
          <Ionicons name="mail-outline" size={20} color="#666" />
          <Text style={styles.contactText}>{doctorDetails.contact.email}</Text>
        </View>
      </View>

      {/* Schedule Appointment Button */}
      <TouchableOpacity 
        style={styles.appointmentButton}
        onPress={handleScheduleAppointment}
      >
        <Text style={styles.appointmentButtonText}>Schedule Appointment</Text>
      </TouchableOpacity>
      </SafeAreaView>
    </ScrollView>
   
  );
};

type Doctor = {
  name: string;
  category: string;
  location: string;
};

function generateDoctorAbout(doctor: Doctor): string {
  const years = Math.floor(Math.random() * 15) + 5; // 5-20 years experience
  const patients = Math.floor(Math.random() * 5000) + 1000; // 1000-6000 patients

  // Safely get last name or fallback to full name if not available
  const nameParts = doctor.name.trim().split(' ');
  const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : doctor.name;

  return `Dr. ${lastName} is a highly skilled ${doctor.category} specialist with ${years} years of experience. Having treated over ${patients.toLocaleString()} patients, Dr. ${lastName} is known for exceptional patient care and clinical expertise.`;
}


function getDoctorEducation(doctor: Doctor): string {
  const schools = [
    "University of Ghana Medical School",
    "Kwame Nkrumah University of Science and Technology",
    "University of Cape Coast Medical School",
    "Harvard Medical School",
    "Johns Hopkins University School of Medicine",
    "University of Ibadan Medical School"
  ];
  
  return `${schools[Math.floor(Math.random() * schools.length)]}, ${Math.floor(Math.random() * 15) + 1990}`;
}

function getDoctorExperience(doctor: Doctor): string {
  const years = Math.floor(Math.random() * 15) + 5;
  return `${years}+ years`;
}

function getPatientsTreated(doctor: Doctor): string {
  const patients = Math.floor(Math.random() * 5000) + 1000;
  return `${patients.toLocaleString()}+`;
}

function generateContactInfo(doctor: Doctor): { phone: string; email: string } {
  const areaCodes = ["024", "054", "020", "050", "027"];
  const phone = `${areaCodes[Math.floor(Math.random() * areaCodes.length)]}${Math.floor(1000000 + Math.random() * 9000000)}`;
  const email = `dr.${doctor.name.split(' ')[1].toLowerCase()}@${doctor.location.split(' ')[0].toLowerCase()}hospital.com`;
  
  return { phone, email };
}

function getSpecialties(doctor: Doctor): string {
  const specialties: Record<string, string[]> = {
    cardiology: ["Heart Failure", "Hypertension", "Arrhythmias"],
    pediatrics: ["Childhood Diseases", "Vaccinations", "Growth Monitoring"],
    dermatology: ["Acne", "Eczema", "Psoriasis", "Skin Cancer"],
    generalMeds: ["Primary Care", "Preventive Medicine", "Chronic Disease Management"],
    orthopedics: ["Joint Replacement", "Sports Injuries", "Fractures"],
    neurology: ["Stroke", "Epilepsy", "Headache Disorders"],
    oncology: ["Breast Cancer", "Prostate Cancer", "Chemotherapy"],
  };
  
  return specialties[doctor.category]?.join(", ") || "General Practice";
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f9fc',
    paddingHorizontal: 16,
  },
  notFoundContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notFoundText: {
    fontSize: 18,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 24,
  },
  backButton: {
    padding: 8,
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  profileSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 16,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  category: {
    fontSize: 16,
    color: '#00bfa6',
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'capitalize',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  ratingText: {
    marginLeft: 4,
    fontSize: 16,
    color: '#666',
  },
  hospital: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  sectionContent: {
    fontSize: 14,
    color: '#666',
    lineHeight: 22,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  detailBox: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    width: '48%',
    alignItems: 'center',
  },
  detailTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginVertical: 8,
  },
  detailText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  contactText: {
    marginLeft: 12,
    fontSize: 14,
    color: '#666',
  },
  appointmentButton: {
    backgroundColor: '#00bfa6',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginVertical: 24,
  },
  appointmentButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default DoctorProfileScreen;
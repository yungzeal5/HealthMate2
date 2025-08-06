import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';

const FAQS = [
  {
    question: 'What is HealthMate?',
    answer: 'HealthMate is a mobile app that serves as a health companion which helps you track your medications, keep records of your health status, help you book appointments with doctors and help you get access to hospitals and pharmacies with just a click.'
  },
  {
    question: 'How do I track my medications using HealthMate?',
    answer: 'You can add your medications, set dosages, schedule reminders, and track your intake history directly in the app. HealthMate sends you friendly alerts when it is time to take your meds.'
  },
  {
    question: 'Can I book doctor appointments through the app?',
    answer: 'Yes. HealthMate allows you to find available doctors based on your location and specialty. You can view profiles, check availability, and book appointments in just a few taps.'
  },
  {
    question:'Does HealthMate help me find hospitals or pharmacies nearby?',
    answer:'Absolutely. With your permission, HealthMate uses your location to help you find verified hospitals and pharmacies near you, along with directions and contact details.'
  },
  {
    question:' Is my medical data safe on HealthMate?',
    answer:'Yes. We take data privacy seriously. All your health records and personal information are securely encrypted and stored following best-in-class security practices.'
  },
  {
    question:' Can I share my health records with a doctor?',
    answer:'Yes. HealthMate allows you to download or securely share your health status, medication logs, and appointment history with healthcare professionals as needed.'
  },
  {
    question:'What kind of health records can I keep on HealthMate?',
    answer:'You can log symptoms, track vitals (like blood pressure or sugar levels), and keep notes about your medical visits or changes in health. The app helps you stay on top of your wellness journey.'
  },
  {
    question:'Does HealthMate work offline?',
    answer:'Some features like medication tracking and record viewing work offline. However, for appointment booking or locating hospitals and pharmacies, you will need an internet connection.'
  },
  {
    question:'How do I get started with HealthMate?',
    answer:'Download the app from your appstore, create an account, and begin by adding your medications or health infomation. The app guides you step-by-step. No medical experience needed'
  }
];

const FAQSScreen = () => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const toggleAnswer = (index: number) => {
    setExpandedIndex(prev => (prev === index ? null : index));
  };

  return (
    <ScrollView style={styles.container}>
      <View className="mt-10">
      <Text style={styles.title}>Frequently Asked Questions</Text>
      {FAQS.map((faq, index) => (
        <View key={index} style={styles.faqItem}>
          <TouchableOpacity onPress={() => toggleAnswer(index)}>
            <Text style={styles.question}>
              {faq.question}
            </Text>
          </TouchableOpacity>
          {expandedIndex === index && (
            <Text style={styles.answer}>{faq.answer}</Text>
          )}
        </View>
      ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#fff'
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#E63946',
    textAlign: 'center'
  },
  faqItem: {
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 12
  },
  question: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1D3557'
  },
  answer: {
    marginTop: 8,
    fontSize: 16,
    color: '#457B9D'
  }
});

export default FAQSScreen;

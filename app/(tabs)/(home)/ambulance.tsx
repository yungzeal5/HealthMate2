import { View, Text, SafeAreaView, StyleSheet, TouchableOpacity, Alert, Linking } from 'react-native';
import React, { useEffect } from 'react';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useTabBar } from '../_layout';

const ambulanceContacts = [
  { name: 'Emergency Line (911)', number: '911', primary: true },
  { name: 'CityCare Ambulance', number: '024 000 1122' },
  { name: 'Swift Response Team', number: '020 555 8822' },
  { name: 'Lifeline Ambulance', number: '026 999 3344' },
];

const AmbulanceScreen = () => {
  const { hide, show } = useTabBar();

  useEffect(() => {
    hide();
    return show;
  }, []);

  const handleCall = async (number: string) => {
    const url = `tel:${number.replace(/\s/g, '')}`;
  
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      Linking.openURL(url);
    } else {
      Alert.alert('Error', 'Your device does not support calling this number.');
    }
  };
  

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <MaterialCommunityIcons name="ambulance" size={60} color="#E91E63" />
        <Text style={styles.title}>Need an Ambulance?</Text>
        <Text style={styles.subtitle}>Choose an emergency contact to call</Text>
      </View>

      <View style={styles.contactList}>
        {ambulanceContacts.map((contact, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.contactItem,
              contact.primary && styles.primaryContactItem,
            ]}
            onPress={() => handleCall(contact.number)}
          >
            <Text
              style={[
                styles.contactName,
                contact.primary && styles.primaryText,
              ]}
            >
              {contact.name}
            </Text>
            <Text
              style={[
                styles.contactNumber,
                contact.primary && styles.primaryText,
              ]}
            >
              {contact.number}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f7f9fc',
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1f2937',
    marginTop: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 6,
    textAlign: 'center',
  },
  contactList: {
    gap: 16,
  },
  contactItem: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderColor: '#e5e7eb',
    borderWidth: 1,
  },
  primaryContactItem: {
    backgroundColor: '#E91E63',
  },
  contactName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  contactNumber: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginTop: 4,
  },
  primaryText: {
    color: '#ffffff',
  },
});

export default AmbulanceScreen;

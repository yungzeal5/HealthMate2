import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform, Alert, ActivityIndicator } from 'react-native';
import React, { useState, useCallback, useEffect } from 'react';
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import { useGlobalContext } from "@/utils/global-provider"; 
import { changeLanguage, i1n } from "@/utils/localization"; 

interface LanguageOption {
  code: string; 
  name: string; 
}

const LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' },
  { code: 'de', name: 'Deutsch' },
];

export default function AppLanguageScreen() {
  const router = useRouter();
  const { appLanguage, setAppLanguage } = useGlobalContext(); 
  const [selectedLanguageCode, setSelectedLanguageCode] = useState(appLanguage || 'en'); // Default to 'en'
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (appLanguage) {
      setSelectedLanguageCode(appLanguage);
    }
  }, [appLanguage]);

  const handleLanguageSelect = useCallback(async (language: LanguageOption) => {
    setSelectedLanguageCode(language.code);
    setIsSaving(true);
    try {
      await changeLanguage(language.code);
      setAppLanguage(language.code); 
      Alert.alert(i1n.t('languageChangedSuccessTitle'), i1n.t('languageChangedSuccessMessage', { language: language.name }));
    } catch (error) {
      console.error("Failed to change language:", error);
      Alert.alert(i1n.t('errorTitle'), i1n.t('languageChangeErrorMessage'));
    } finally {
      setIsSaving(false);
    }
  }, [setAppLanguage]); 

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton} disabled={isSaving}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{i1n.t('selectLanguage')}</Text>
      </View>

      <ScrollView style={styles.languageList} showsVerticalScrollIndicator={false}>
        {LANGUAGES.map((lang) => (
          <TouchableOpacity
            key={lang.code}
            style={[
              styles.languageItem,
              selectedLanguageCode === lang.code && styles.selectedLanguageItem,
            ]}
            onPress={() => handleLanguageSelect(lang)}
            disabled={isSaving}
          >
            <Text style={styles.languageName}>{lang.name}</Text>
            {selectedLanguageCode === lang.code && (
              isSaving ? (
                <ActivityIndicator size="small" color="#00bfa6" />
              ) : (
                <Ionicons name="checkmark-circle" size={24} color="#00bfa6" />
              )
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>

      {isSaving && (
        <View style={styles.savingOverlay}>
          <ActivityIndicator size="large" color="#00bfa6" />
          <Text style={styles.savingText}>{i1n.t('savingLanguage')}</Text>
        </View>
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
  languageList: {
    paddingHorizontal: 20,
  },
  languageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 20,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  selectedLanguageItem: {
    borderColor: '#00bfa6',
    borderWidth: 2,
  },
  languageName: {
    fontSize: 18,
    color: '#333',
    fontWeight: '500',
  },
  savingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  savingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#333',
  },
});

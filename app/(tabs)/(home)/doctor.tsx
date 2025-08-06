import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { doctors, doctorCategories } from '@/constants/data'
import { router } from 'expo-router';

const DoctorListScreen = () => {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredDoctors =
    selectedCategory === 'All'
      ? doctors
      : doctors.filter((doc) => doc.category === selectedCategory);

  const renderCategory = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[
        styles.categoryButton,
        selectedCategory === item.category && styles.categorySelected,
      ]}
      onPress={() => setSelectedCategory(item.category)}
    >
      <Ionicons
        name={item.icon || 'person-outline'}
        size={16}
        color={selectedCategory === item.category ? '#fff' : '#00bfa6'}
      />
      <Text
        style={[
          styles.categoryText,
          selectedCategory === item.category && { color: '#fff' },
        ]}
      >
        {item.title}
      </Text>
    </TouchableOpacity>
  );

  const renderDoctor = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.card} onPress={() => router.push(`/doctor-profile?id=${item.id}`)}>
      <Image source={{ uri: item.avatar }} style={styles.avatar} />
      <View style={styles.cardInfo}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.category}>{item.category}</Text>
        <Text style={styles.location}>{item.location}</Text>
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={16} color="#fbbf24" />
          <Text style={styles.ratingText}>{item.ratings.toFixed(1)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Find a Doctor</Text>

      <View style={styles.categoryContainer}>
        <FlatList
          horizontal
          data={doctorCategories}
          renderItem={renderCategory}
          keyExtractor={(item) => item.category}
          showsHorizontalScrollIndicator={false}
        />
      </View>

      <FlatList
        data={filteredDoctors}
        renderItem={renderDoctor}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

export default DoctorListScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f9fc',
    paddingTop: 60,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 20,
  },
  categoryContainer: {
    marginBottom: 16,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#00bfa6',
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginRight: 10,
    backgroundColor: '#fff',
  },
  categorySelected: {
    backgroundColor: '#00bfa6',
    borderColor: '#00bfa6',
  },
  categoryText: {
    marginLeft: 6,
    fontSize: 14,
    color: '#00bfa6',
    fontWeight: '500',
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginRight: 12,
  },
  cardInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  category: {
    fontSize: 14,
    color: '#6b7280',
  },
  location: {
    fontSize: 13,
    color: '#9ca3af',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  ratingText: {
    marginLeft: 4,
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
});

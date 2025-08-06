import { doctorCategories } from "@/constants/data";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity } from "react-native";
const DoctorFilter = () => {
  const params = useLocalSearchParams<{ filter?: string }>();
  const [selectedCategory, setSelectedCategory] = useState(
    params.filter || "All"
  );

  const handleCategoryPress = (category: string) => {
    if (selectedCategory === category) {
      setSelectedCategory('All');
      router.setParams({ filter: 'All' });
      return;
    }
    setSelectedCategory(category);
    router.setParams({filter:'All'})
  };
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="mt-3 mb-2"
    >
      {doctorCategories.map((item, index) => (
        <TouchableOpacity
          key={item.title || index}
          onPress={() => handleCategoryPress(item.title)}
          className={`flex flex-col items-start mr-4 px-4 py-2 rounded-full ${
            selectedCategory === item.category
              ? "bg-[#008f7a] text-white"
              : "bg-green-100 border-green-200"
          }`}
        >
          <Text
          className={`text-sm ${selectedCategory === item.category ? 'text-white font-rubik-bold mt-0.5' : 'text-[#015a4d]'}`}
          >{item.title}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};

export default DoctorFilter;

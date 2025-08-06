// HomeScreen.tsx
import Cards, { HealthArticleCard } from "@/components/cards";
import { useGlobalContext } from "@/utils/global-provider";
import seed from "@/utils/seed";
import {
  FontAwesome5,
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";
import MaskedView from "@react-native-masked-view/masked-view";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams, usePathname } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Animated,
  Button,
  FlatList,
  Image,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useDebouncedCallback } from "use-debounce";
import { useTabBar } from "../_layout";
import { useAppwrite } from "@/utils/useAppwrite";
import { getCardsDoctors, getHealthCards } from "@/utils/appwrite";

const HomeScreen = () => {
  const path = usePathname();
  const params = useLocalSearchParams<{
    filter: any; query: string 
}>();
  const [search, setSearch] = useState(params.query || "");
  const { scrollY } = useTabBar();
  const { user } = useGlobalContext();

  const debouncedSearch = useDebouncedCallback(
    (text: string) =>
      router.setParams({
        query: text,
      }),
    300
  );

  const handleSearch = (text: string) => {
    setSearch(text);
    debouncedSearch(text);
  };
  
  const {data:doctors, loading, refetch} = useAppwrite({
    fn: getHealthCards,
    params: {
      filter: params.filter!,
      query: params.query!,
      limit:5,
    },
    skip:true,
  })
  useEffect(() => {
    refetch({
      filter: params.filter!,
      query: params.query!,
      limit: 5,
    })
  }, [params.filter, params.query]);

  return (
    <SafeAreaView style={styles.safeArea}>

      <Animated.FlatList
        style={styles.container}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
        data={[1, 2,3,4,5,6]}
        renderItem={({ item }) => <HealthArticleCard />}
        keyExtractor={(item) => item.toString()}
        numColumns={2}
        contentContainerClassName="pb-32"
        columnWrapperClassName="flex gap-5 px-1"
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <View style={styles.welcomeSection}>
              <View
              
              style={styles.welcomeHeader}>
                <Image
                  source={require("@/assets/Vector2.png")}
                  style={styles.welcomeImage}
                />
                <View
                className="flex item-center justify-center"
                style={styles.welcomeTextContainer}>
                  <MaskedView
                    style={{ height: 35 }}
                    maskElement={
                      <Text style={styles.welcomeText}>HealthMate</Text>
                    }
                  >
                    <LinearGradient
                      colors={["#005c4b", "#00a389"]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={{ flex: 1 }}
                    />
                  </MaskedView>
                  <Text style={styles.welcomeSubText}>
                    {('your health companion')}
                  </Text>
                </View>
              </View>
              <TouchableOpacity style={styles.notificationIcon}>
                <Ionicons
                  name="notifications-outline"
                  size={24}
                  color="black"
                />
              </TouchableOpacity>
            </View>

            <View style={styles.searchBarContainer}>
              <Ionicons name="search" size={20} color="gray" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search doctor, drugs, articles..."
                placeholderTextColor="gray"
                value={search}
                onChangeText={handleSearch}
              />
            </View>

            <View style={styles.categoriesContainer}>
              <TouchableOpacity
                style={styles.categoryItem}
                onPress={() => router.push("/doctor")}
              >
                <MaterialCommunityIcons
                  name="stethoscope"
                  size={24}
                  color="#008f7a"
                />
                <Text style={styles.categoryText}>Doctor</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.categoryItem}>
                <FontAwesome5 name="pills" size={24} color="#FF5722" />
                <Text style={styles.categoryText}>Pharmacy</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.categoryItem}>
                <FontAwesome5 name="hospital-alt" size={24} color="#2196F3" />
                <Text style={styles.categoryText}>Hospital</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.categoryItem}
                onPress={() => router.push("/ambulance")}
              >
                <MaterialCommunityIcons
                  name="ambulance"
                  size={24}
                  color="#E91E63"
                />
                <Text style={styles.categoryText}>Ambulance</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.earlyProtectionCard}>
              <View style={styles.earlyProtectionTextContainer}>
                <Text style={styles.earlyProtectionTitle}>Hello! </Text>
                <Text style={styles.earlyProtectionTitle}>{user?.name}</Text>
                <TouchableOpacity
                  style={styles.learnMoreButton}
                  onPress={() => router.push("/chatmate")}
                >
                  <Text style={styles.learnMoreButtonText}>Chat with Mate</Text>
                </TouchableOpacity>
              </View>
              <Image
                source={require("@/assets/images/ladydoctor.png")}
                style={styles.earlyProtectionImage}
              />
            </View>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Top Doctors</Text>
              <TouchableOpacity onPress={() => router.push("/doctor")}>
                <Text style={styles.seeAllText}>See all</Text>
              </TouchableOpacity>
            </View>
           
            <FlatList
              data={doctors}
              renderItem={({ item }) => <Cards />}
              keyExtractor={(item) => item.$id}
              horizontal
              bounces={false}
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="flex gap-5 mt-5"
            />

            <View className="mt-5" style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Health article</Text>
              <TouchableOpacity >
                <Text style={styles.seeAllText}>See all</Text>
              </TouchableOpacity>
            </View>
          </>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f8f8f8", 
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: Platform.OS === "ios" ? 85 : 65, 
  },
  welcomeSection: {
    marginBottom: 20,
    position: "relative",
  },
  welcomeHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  welcomeImage: {
    width: 32,
    height: 32,
    resizeMode: "contain",
  },
  welcomeTextContainer: {
    flex: 1,
    justifyContent: "center",
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: "bold",
    backgroundColor: "transparent",
  },
  welcomeSubText: {
    fontSize: 16,
    color: "#666",
    marginTop: -10,
  },
  notificationIcon: {
    position: "absolute",
    right: 0,
    top: 5,
  },
  searchBarContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
  },
  categoriesContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 30,
  },
  categoryItem: {
    alignItems: "center",
    padding: 10,
  },
  categoryText: {
    fontSize: 14,
    color: "#555",
    marginTop: 5,
  },
  earlyProtectionCard: {
    backgroundColor: "#E8F3F1", 
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 20,
    marginBottom: 30,
  },
  earlyProtectionTextContainer: {
    flex: 1,
    marginRight: 10,
  },
  earlyProtectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  learnMoreButton: {
    backgroundColor: "#00bfa6",
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    marginTop: 10,
    alignSelf: "flex-start",
  },
  learnMoreButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },
  earlyProtectionImage: {
    width: 100,
    height: 100,
    borderRadius: 50, 
    resizeMode: "contain",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  seeAllText: {
    color: "#00bfa6",
    fontSize: 16,
  },
  doctorCard: {
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 15,
    marginRight: 15,
    alignItems: "center",
    width: 150, 
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  doctorImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 10,
  },
  doctorName: {
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 2,
  },
  doctorSpecialty: {
    fontSize: 12,
    color: "gray",
    textAlign: "center",
    marginBottom: 5,
  },
  doctorRating: {
    flexDirection: "row",
    alignItems: "center",
  },
  doctorRatingText: {
    fontSize: 12,
    color: "#555",
    marginLeft: 3,
  },
});

export default HomeScreen;

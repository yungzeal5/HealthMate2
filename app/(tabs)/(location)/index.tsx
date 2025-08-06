import { useGlobalContext } from "@/utils/global-provider";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Dimensions,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Linking, 
} from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE, Callout } from "react-native-maps";
import { useTabBar } from "../_layout";
import Geolocation from "react-native-geolocation-service";
import { functions } from "@/utils/appwrite";

const { width } = Dimensions.get("window");

interface Region {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

interface LatLng {
  latitude: number;
  longitude: number;
}

interface GooglePlace {
  place_id: string;
  name: string;
  vicinity: string; // Or address_line1, etc. depending on Google's response
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
  // Add other properties you might use, e.g., types, rating, icon, photos
}


interface HealthFacility {
  id: number;
  type: "pharmacy" | "hospital"; 
  name: string;
  address: string;
  coordinate: {
    latitude: number;
    longitude: number;
  };
}

const healthFacilities: HealthFacility[] = [

  {
    id: 8,
    type: "pharmacy",
    name: "City Pharmacy",
    address: "Accra Central",
    coordinate: { latitude: 5.556, longitude: -0.198 },
  },
  {
    id: 9,
    type: "hospital",
    name: "Accra General Hospital",
    address: "Cantonments",
    coordinate: { latitude: 5.59, longitude: -0.16 },
  },
  {
    id: 11,
    type: "hospital",
    name: "37 Military Hospital",
    address: "Burma Camp, Accra",
    coordinate: { latitude: 5.6046, longitude: -0.1654 },
  },
  {
    id: 12,
    type: "hospital",
    name: "Korle Bu Teaching Hospital",
    address: "Korle Bu, Accra",
    coordinate: { latitude: 5.5417, longitude: -0.2222 },
  },
  {
    id: 13,
    type: "hospital",
    name: "Ridge Hospital (Greater Accra Regional Hospital)",
    address: "Ridge, Accra",
    coordinate: { latitude: 5.5843, longitude: -0.1912 },
  },
  {
    id: 14,
    type: "hospital",
    name: "Lekma Hospital",
    address: "Teshie, Accra",
    coordinate: { latitude: 5.5684, longitude: -0.0987 },
  },
  {
    id: 15,
    type: "hospital",
    name: "Achimota Hospital",
    address: "Achimota, Accra",
    coordinate: { latitude: 5.642, longitude: -0.224 },
  },
  {
    id: 16,
    type: "hospital",
    name: "La General Hospital",
    address: "La, Accra",
    coordinate: { latitude: 5.567, longitude: -0.125 },
  },
  {
    id: 17,
    type: "hospital",
    name: "Police Hospital",
    address: "Cantonments, Accra",
    coordinate: { latitude: 5.594, longitude: -0.166 },
  },
  {
    id: 18,
    type: "hospital",
    name: "Trust Hospital",
    address: "Osu, Accra",
    coordinate: { latitude: 5.58, longitude: -0.18 },
  },
  {
    id: 19,
    type: "hospital",
    name: "Tema General Hospital",
    address: "Community 3, Tema",
    coordinate: { latitude: 5.67, longitude: -0.005 },
  },
  {
    id: 20,
    type: "hospital",
    name: "Ga East Municipal Hospital",
    address: "Abokobi, Accra",
    coordinate: { latitude: 5.76, longitude: -0.2 },
  },
  {
    id: 21,
    type: "hospital",
    name: "Adabraka Polyclinic",
    address: "Adabraka, Accra",
    coordinate: { latitude: 5.57, longitude: -0.202 },
  },
  {
    id: 22,
    type: "hospital",
    name: "Mamprobi Polyclinic",
    address: "Mamprobi, Accra",
    coordinate: { latitude: 5.52, longitude: -0.245 },
  },
  {
    id: 23,
    type: "hospital",
    name: "Spintex Community Hospital",
    address: "Spintex Road, Accra",
    coordinate: { latitude: 5.655, longitude: -0.08 },
  },
  {
    id: 24,
    type: "hospital",
    name: "Dansoman Polyclinic",
    address: "Dansoman, Accra",
    coordinate: { latitude: 5.55, longitude: -0.27 },
  },
  {
    id: 25,
    type: "hospital",
    name: "Akropong Government Hospital",
    address: "Akropong, Akuapem",
    coordinate: { latitude: 5.96, longitude: -0.09 }, // Slightly outside Accra, but common referral
  },
  {
    id: 26,
    type: "hospital",
    name: "Prampram Polyclinic",
    address: "Prampram, Accra",
    coordinate: { latitude: 5.72, longitude: 0.09 },
  },
  {
    id: 27,
    type: "hospital",
    name: "Kasoa Polyclinic",
    address: "Kasoa, Accra",
    coordinate: { latitude: 5.55, longitude: -0.4 },
  },
  {
    id: 28,
    type: "hospital",
    name: "Pantang Hospital",
    address: "Pantang, Accra",
    coordinate: { latitude: 5.76, longitude: -0.1 },
  },
  {
    id: 29,
    type: "hospital",
    name: "Airport West Medical Centre",
    address: "Airport Residential Area, Accra",
    coordinate: { latitude: 5.605, longitude: -0.175 },
  },
  {
    id: 30,
    type: "hospital",
    name: "East Legon Hospital",
    address: "East Legon, Accra",
    coordinate: { latitude: 5.65, longitude: -0.13 },
  },

  {
    id: 31,
    type: "pharmacy",
    name: "Ernest Chemists - Osu Branch",
    address: "Oxford Street, Osu",
    coordinate: { latitude: 5.586, longitude: -0.17 },
  },
  {
    id: 32,
    type: "pharmacy",
    name: "Game Centre Pharmacy",
    address: "Accra Mall, Tetteh Quarshie",
    coordinate: { latitude: 5.617, longitude: -0.158 },
  },
  {
    id: 33,
    type: "pharmacy",
    name: "Pharmanova - Kaneshie",
    address: "Kaneshie Market Area",
    coordinate: { latitude: 5.55, longitude: -0.24 },
  },
  {
    id: 34,
    type: "pharmacy",
    name: "M&G Pharmaceuticals",
    address: "Labone, Accra",
    coordinate: { latitude: 5.58, longitude: -0.15 },
  },
  {
    id: 35,
    type: "pharmacy",
    name: "Health Essentials Pharmacy",
    address: "North Kaneshie",
    coordinate: { latitude: 5.58, longitude: -0.245 },
  },
  {
    id: 36,
    type: "pharmacy",
    name: "Dzolali Pharmacy",
    address: "Lapaz, Accra",
    coordinate: { latitude: 5.61, longitude: -0.27 },
  },
  {
    id: 37,
    type: "pharmacy",
    name: "Cantonments Pharmacy",
    address: "Cantonments Road",
    coordinate: { latitude: 5.592, longitude: -0.168 },
  },
  {
    id: 38,
    type: "pharmacy",
    name: "Dansoman Pharmacy",
    address: "Dansoman Roundabout",
    coordinate: { latitude: 5.545, longitude: -0.26 },
  },
  {
    id: 39,
    type: "pharmacy",
    name: "East Legon Pharmacy",
    address: "Adjiringanor, East Legon",
    coordinate: { latitude: 5.66, longitude: -0.12 },
  },
  {
    id: 40,
    type: "pharmacy",
    name: "Tema Community 1 Pharmacy",
    address: "Community 1, Tema",
    coordinate: { latitude: 5.666, longitude: 0.005 },
  },
  {
    id: 41,
    type: "pharmacy",
    name: "Achimota Retail Centre Pharmacy",
    address: "Dome, Accra",
    coordinate: { latitude: 5.65, longitude: -0.2 },
  },
  {
    id: 42,
    type: "pharmacy",
    name: "Labadi Beach Pharmacy",
    address: "Labadi, Accra",
    coordinate: { latitude: 5.56, longitude: -0.1 },
  },
  {
    id: 43,
    type: "pharmacy",
    name: "Airport Residential Pharmacy",
    address: "Liberation Road",
    coordinate: { latitude: 5.61, longitude: -0.17 },
  },
  {
    id: 44,
    type: "pharmacy",
    name: "Tesano Pharmacy",
    address: "Tesano, Accra",
    coordinate: { latitude: 5.6, longitude: -0.24 },
  },
  {
    id: 45,
    type: "pharmacy",
    name: "Adenta Pharmacy",
    address: "Adenta Barrier",
    coordinate: { latitude: 5.72, longitude: -0.15 },
  },
  {
    id: 46,
    type: "pharmacy",
    name: "Madina Pharmacy",
    address: "Zion Junction, Madina",
    coordinate: { latitude: 5.665, longitude: -0.145 },
  },
  {
    id: 47,
    type: "pharmacy",
    name: "Pokuase Pharmacy",
    address: "Pokuase, Accra",
    coordinate: { latitude: 5.72, longitude: -0.28 },
  },
  {
    id: 48,
    type: "pharmacy",
    name: "Ashaiman Main Pharmacy",
    address: "Ashaiman Market",
    coordinate: { latitude: 5.68, longitude: 0.07 },
  },
  {
    id: 49,
    type: "pharmacy",
    name: "Sakumono Pharmacy",
    address: "Sakumono Estate",
    coordinate: { latitude: 5.67, longitude: 0.02 },
  },
  {
    id: 50,
    type: "pharmacy",
    name: "Kwabenya Pharmacy",
    address: "Kwabenya, Accra",
    coordinate: { latitude: 5.7, longitude: -0.2 },
  },
  {
    id: 51,
    type: "hospital",
    name: "Komfo Anokye Teaching Hospital",
    address: "Bantama, Kumasi",
    coordinate: { latitude: 6.6833, longitude: -1.6167 }, // Central large hospital
  },
  {
    id: 52,
    type: "hospital",
    name: "Manhyia District Hospital",
    address: "Manhyia, Kumasi",
    coordinate: { latitude: 6.71, longitude: -1.63 },
  },
  {
    id: 53,
    type: "hospital",
    name: "Kumasi South Hospital (Agogo Hospital)",
    address: "Ahensan, Kumasi",
    coordinate: { latitude: 6.65, longitude: -1.61 },
  },
  {
    id: 54,
    type: "hospital",
    name: "Kwadaso SDA Hospital",
    address: "Kwadaso, Kumasi",
    coordinate: { latitude: 6.68, longitude: -1.67 },
  },
  {
    id: 55,
    type: "hospital",
    name: "KNUST Hospital",
    address: "KNUST Campus, Kumasi",
    coordinate: { latitude: 6.671, longitude: -1.566 },
  },
  {
    id: 56,
    type: "hospital",
    name: "Tafo Government Hospital",
    address: "Old Tafo, Kumasi",
    coordinate: { latitude: 6.73, longitude: -1.62 },
  },
  {
    id: 57,
    type: "hospital",
    name: "Suntreso Government Hospital",
    address: "Suntreso, Kumasi",
    coordinate: { latitude: 6.68, longitude: -1.635 },
  },
  {
    id: 58,
    type: "hospital",
    name: "Asokwa Polyclinic",
    address: "Asokwa, Kumasi",
    coordinate: { latitude: 6.64, longitude: -1.6 },
  },
  {
    id: 59,
    type: "hospital",
    name: "Sepaase Clinic",
    address: "Sepaase, Kumasi",
    coordinate: { latitude: 6.62, longitude: -1.68 },
  },
  {
    id: 60,
    type: "hospital",
    name: "Bomso Polyclinic",
    address: "Bomso, Kumasi",
    coordinate: { latitude: 6.685, longitude: -1.58 },
  },
  {
    id: 61,
    type: "hospital",
    name: "Anloga Polyclinic",
    address: "Anloga, Kumasi",
    coordinate: { latitude: 6.7, longitude: -1.59 },
  },
  {
    id: 62,
    type: "hospital",
    name: "Okomfo Anokye Mother and Baby Unit",
    address: "Komfo Anokye Teaching Hospital",
    coordinate: { latitude: 6.682, longitude: -1.615 },
  },
  {
    id: 63,
    type: "hospital",
    name: "Fomena Community Hospital",
    address: "Fomena, Adansi North",
    coordinate: { latitude: 6.31, longitude: -1.61 }, // South of Kumasi
  },
  {
    id: 64,
    type: "hospital",
    name: "Mampong General Hospital",
    address: "Mampong, Ashanti",
    coordinate: { latitude: 7.05, longitude: -1.38 }, // North of Kumasi
  },
  {
    id: 65,
    type: "hospital",
    name: "Afrancho Health Centre",
    address: "Afrancho, Kumasi",
    coordinate: { latitude: 6.75, longitude: -1.66 },
  },
  {
    id: 66,
    type: "hospital",
    name: "Ejisu Government Hospital",
    address: "Ejisu, Ashanti",
    coordinate: { latitude: 6.72, longitude: -1.48 }, // East of Kumasi
  },
  {
    id: 67,
    type: "hospital",
    name: "Dabaa Health Center",
    address: "Dabaa, Kumasi",
    coordinate: { latitude: 6.705, longitude: -1.71 },
  },
  {
    id: 68,
    type: "hospital",
    name: "Bokankye Polyclinic",
    address: "Bokankye, Kumasi",
    coordinate: { latitude: 6.65, longitude: -1.7 },
  },
  {
    id: 69,
    type: "hospital",
    name: "Asokore Mampong Municipal Hospital",
    address: "Asokore Mampong, Kumasi",
    coordinate: { latitude: 6.715, longitude: -1.595 },
  },
  {
    id: 70,
    type: "hospital",
    name: "Sofoline Polyclinic",
    address: "Sofoline, Kumasi",
    coordinate: { latitude: 6.66, longitude: -1.65 },
  },

  // Pharmacies (20 entries, IDs 71-90) - Kumasi
  {
    id: 71,
    type: "pharmacy",
    name: "Ernest Chemist - Adum Branch",
    address: "Adum, Kumasi",
    coordinate: { latitude: 6.695, longitude: -1.62 }, // Central Kumasi
  },
  {
    id: 72,
    type: "pharmacy",
    name: "HealthPlus Pharmacy - Kumasi City Mall",
    address: "Kumasi City Mall, Asokwa",
    coordinate: { latitude: 6.635, longitude: -1.605 },
  },
  {
    id: 73,
    type: "pharmacy",
    name: "Maxcare Pharmacy - Kejetia",
    address: "Kejetia Market, Kumasi",
    coordinate: { latitude: 6.696, longitude: -1.625 },
  },
  {
    id: 74,
    type: "pharmacy",
    name: "Kingsway Pharmacy - Bantama",
    address: "Bantama High Street",
    coordinate: { latitude: 6.685, longitude: -1.62 },
  },
  {
    id: 75,
    type: "pharmacy",
    name: "Medilab Pharmacy - Suame",
    address: "Suame Magazine",
    coordinate: { latitude: 6.72, longitude: -1.64 },
  },
  {
    id: 76,
    type: "pharmacy",
    name: "Kumasi Central Pharmacy",
    address: "Central Business District, Kumasi",
    coordinate: { latitude: 6.6885, longitude: -1.6244 },
  },
  {
    id: 77,
    type: "pharmacy",
    name: "Ayigya Pharmacy",
    address: "Ayigya, Kumasi",
    coordinate: { latitude: 6.67, longitude: -1.57 },
  },
  {
    id: 78,
    type: "pharmacy",
    name: "Abrepo Junction Pharmacy",
    address: "Abrepo Junction, Kumasi",
    coordinate: { latitude: 6.7, longitude: -1.66 },
  },
  {
    id: 79,
    type: "pharmacy",
    name: "Amakom Pharmacy",
    address: "Amakom, Kumasi",
    coordinate: { latitude: 6.675, longitude: -1.6 },
  },
  {
    id: 80,
    type: "pharmacy",
    name: "Ahodwo Pharmacy",
    address: "Ahodwo Roundabout, Kumasi",
    coordinate: { latitude: 6.65, longitude: -1.63 },
  },
  {
    id: 81,
    type: "pharmacy",
    name: "Asokore Mampong Pharmacy",
    address: "Asokore Mampong, Kumasi",
    coordinate: { latitude: 6.712, longitude: -1.59 },
  },
  {
    id: 82,
    type: "pharmacy",
    name: "Santasi Pharmacy",
    address: "Santasi, Kumasi",
    coordinate: { latitude: 6.64, longitude: -1.65 },
  },
  {
    id: 83,
    type: "pharmacy",
    name: "Ejisu Pharmacy",
    address: "Ejisu, Ashanti",
    coordinate: { latitude: 6.718, longitude: -1.485 },
  },
  {
    id: 84,
    type: "pharmacy",
    name: "Tech Junction Pharmacy",
    address: "Tech Junction, Kumasi",
    coordinate: { latitude: 6.62, longitude: -1.57 },
  },
  {
    id: 85,
    type: "pharmacy",
    name: "Adum Central Pharmacy",
    address: "Prempeh II Street, Adum",
    coordinate: { latitude: 6.69, longitude: -1.628 },
  },
  {
    id: 86,
    type: "pharmacy",
    name: "Anwomaso Pharmacy",
    address: "Anwomaso, Kumasi",
    coordinate: { latitude: 6.675, longitude: -1.52 },
  },
  {
    id: 87,
    type: "pharmacy",
    name: "Gyinyase Pharmacy",
    address: "Gyinyase, Kumasi",
    coordinate: { latitude: 6.625, longitude: -1.585 },
  },
  {
    id: 88,
    type: "pharmacy",
    name: "Oforikrom Pharmacy",
    address: "Oforikrom, Kumasi",
    coordinate: { latitude: 6.69, longitude: -1.56 },
  },
  {
    id: 89,
    type: "pharmacy",
    name: "New Tafo Pharmacy",
    address: "New Tafo, Kumasi",
    coordinate: { latitude: 6.725, longitude: -1.615 },
  },
  {
    id: 90,
    type: "pharmacy",
    name: "Atonsu Pharmacy",
    address: "Atonsu, Kumasi",
    coordinate: { latitude: 6.62, longitude: -1.62 },
  },
];


export default function LocationScreen() {
  const { user, refetch } = useGlobalContext();
  const [userLocation, setUserLocation] = useState<Region | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredFacilities, setFilteredFacilities] =
    useState<HealthFacility[]>(healthFacilities); 
  const tabBarContext = useTabBar();
  const [hospitalsFromApi, setHospitalsFromApi] = useState<GooglePlace[]>([]);
  const [pharmaciesFromApi, setPharmaciesFromApi] = useState<GooglePlace[]>([]);
  const mapRef = useRef<MapView>(null);
  const scrollY = tabBarContext?.scrollY || new Animated.Value(0);

  useEffect(() => {
    Geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation({ 
          latitude,
          longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        });
      },
      (error) => Alert.alert("Error", error.message),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  }, []);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Denied",
          "Location permission is required to find nearby places.",
          [{ text: "OK" }]
        );
        setUserLocation({
          latitude: 5.6037, 
          longitude: -0.187,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        });
        return;
      }

      try {
        const locationResult = await Location.getCurrentPositionAsync({ 
          accuracy: Location.Accuracy.High,
        });
        setUserLocation({
          latitude: locationResult.coords.latitude,
          longitude: locationResult.coords.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
      } catch (error) {
        console.log("Error getting location:", error);
        Alert.alert(
          "Location Error",
          "Could not get your current location. Showing a default area."
        );
        setUserLocation({
          latitude: 5.6037, // Accra, Ghana (Default)
          longitude: -0.187,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        });
      }
    })();
  }, []);


  // Search nearby places using Appwrite Function
  const searchNearby = async (type: 'pharmacy' | 'hospital') => {
    if (!userLocation){ 
      Alert.alert('Error', "Your current location is not available yet.");
      return;
    }
    try {
      const APPWRITE_FUNCTION_ID = '688a04a7c275e7ff58c7'; 
      
      const response = await functions.createExecution(
        APPWRITE_FUNCTION_ID,
        '',
        undefined,
        `?type=${type}&latitude=${userLocation.latitude}&longitude=${userLocation.longitude}`
      );

      const functionResult = JSON.parse((response as any).response ?? (response as any).stdout ?? '{}');
      if (functionResult.error){
        throw new Error(functionResult.error);
      }
      
      const places: GooglePlace[] = functionResult.results;

      const validPlaces = places.filter(place => place.geometry?.location);
  
      if (type === "hospital") {
        setHospitalsFromApi(validPlaces); 
        setPharmaciesFromApi([]); 
      } else {
        setPharmaciesFromApi(validPlaces);
        setHospitalsFromApi([]); 
      }
  
      if (mapRef.current && validPlaces.length > 0) {
        const coordinatesToFit: LatLng[] = validPlaces.map((place) => ({
          latitude: place.geometry.location.lat,
          longitude: place.geometry.location.lng,
        }));
        coordinatesToFit.push({ // Also include user's current location
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
        });
  
        mapRef.current.fitToCoordinates(coordinatesToFit, {
          edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
          animated: true,
        });
      }
    } catch (error: any) {
      console.error('Failed to fetch locations via Appwrite Function:', error);
      Alert.alert("Error", `Failed to fetch nearby places: ${error.message || 'Unknown error'}. Please check Appwrite functions logs.`);
    }
  };

  // Get directions
  const getDirections = (place: GooglePlace) => { // Typed 'place' as GooglePlace
    const destination = `${place.geometry.location.lat},${place.geometry.location.lng}`;
    const origin = userLocation ? `${userLocation.latitude},${userLocation.longitude}` : ''; // Use userLocation
    
    if (origin) {
      Linking.openURL(
        `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=driving`
      );
    } else {
      Alert.alert("Error", "Your current location is not available for directions.");
    }
  };

  // Filtering local facilities based on search query
  useEffect(() => {
    const filtered = healthFacilities.filter(
      (facility) =>
        facility.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        facility.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
        facility.type.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredFacilities(filtered);
  }, [searchQuery]);

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Denied",
          "Location permission is required to find nearby places."
        );
        return;
      }

      const locationResult = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setUserLocation({
        latitude: locationResult.coords.latitude,
        longitude: locationResult.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    } catch (error) {
      console.log("Error getting location:", error);
      Alert.alert("Error", "Failed to get your location. Please try again.");
    }
  };
  

  const renderMarker = (facility: HealthFacility) => {
    let iconName: any = "location-sharp"; // Default icon
    let markerColor = "#007BFF"; // Default blue marker color

    switch (facility.type) {
      case "pharmacy":
        iconName = "bandage"; // Closer to medical cross
        markerColor = "#28A745"; // Green for pharmacy
        break;
      case "hospital":
        iconName = "pulse"; // Heartbeat/medical
        markerColor = "#DC3545"; // Red for hospital
        break;
      default:
        iconName = "location-sharp";
        markerColor = "#007BFF";
    }

    // Adjusting marker style to be simpler, more like Google Maps generic pins
    return (
      <Marker
        key={facility.id}
        coordinate={facility.coordinate}
        title={facility.name}
        description={facility.address}
      >
        <View style={[styles.customMarker, { backgroundColor: markerColor }]}>
          <Ionicons name={iconName} size={18} color="white" />
        </View>
      </Marker>
    );
  };


  if (!userLocation) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading map...</Text>
      </View>
    );
  }

  return (
    <Animated.View
      style={styles.container}
      onLayout={() => {
        scrollY.setValue(0);
      }}
    >
      <MapView
        style={styles.map}
        region={userLocation} // Use userLocation for map region
        showsUserLocation={true}
        showsMyLocationButton={false} // Custom button is used
        provider={PROVIDER_GOOGLE}
        ref={mapRef} // Assign ref directly
      >
        {/* Markers for Hospitals from Google Places API */}
        {hospitalsFromApi.map((hospital) => (
          <Marker
            key={hospital.place_id}
            coordinate={{
              latitude: hospital.geometry.location.lat,
              longitude: hospital.geometry.location.lng,
            }}
            title={hospital.name}
            description={hospital.vicinity} // Use vicinity for description
          >
            <View style={[styles.customMarker, { backgroundColor: "#DC3545" }]}>
                <Ionicons name="pulse" size={18} color="white" />
            </View>
            <Callout onPress={() => getDirections(hospital)}>
              <View>
                <Text>{hospital.name}</Text>
                <Text>{hospital.vicinity}</Text>
                <Text style={{fontWeight: 'bold', marginTop: 5}}>Tap for directions</Text>
              </View>
            </Callout>
          </Marker>
        ))}
        {/* Markers for Pharmacies from Google Places API */}
        {pharmaciesFromApi.map((pharmacy) => (
          <Marker
            key={pharmacy.place_id}
            coordinate={{
              latitude: pharmacy.geometry.location.lat,
              longitude: pharmacy.geometry.location.lng,
            }}
            title={pharmacy.name}
            description={pharmacy.vicinity} // Use vicinity for description
          >
            <View style={[styles.customMarker, { backgroundColor: "#28A745" }]}>
                <Ionicons name="bandage" size={18} color="white" />
            </View>
            <Callout onPress={() => getDirections(pharmacy)}>
              <View>
                <Text>{pharmacy.name}</Text>
                <Text>{pharmacy.vicinity}</Text>
                <Text style={{fontWeight: 'bold', marginTop: 5}}>Tap for directions</Text>
              </View>
            </Callout>
          </Marker>
        ))}
        {/* Markers for your static healthFacilities */}
        {filteredFacilities.map(renderMarker)}
      </MapView>

      {/* Top Search Bar and Icons */}
      <View style={styles.topContainer}>
        <View style={styles.searchBarWithIcons}>
          <Ionicons
            name="search"
            size={22}
            color="#6B7280"
            style={styles.searchIconLeft}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search here"
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#9CA3AF"
          />
          <TouchableOpacity
            onPress={() => {
              /* Handle mic search */
            }}
          >
            <Ionicons
              name="mic"
              size={22}
              color="#6B7280"
              style={styles.micIcon}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              /* Handle profile tap */
            }}
          >
            <View
            //style={styles.profileAvatar}
            >
              <Image
                source={{
                  uri: user?.avatar ?? "https://ui-avatars.com/api/?name=User",
                }}
                style={styles.profileAvatar}
              />
            </View>
          </TouchableOpacity>
        </View>

        {/* Categories (Gas, Shopping, etc.) */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScrollContainer}
        >
          {['Pharmacy', "Hospitals"].map(
            (category, index) => (
              <TouchableOpacity key={index} style={styles.categoryPill}
              onPress={()=> category === "Pharmacy" ? searchNearby("pharmacy") : searchNearby("hospital")}>
                <Ionicons
                  name={
                    category === "Pharmacy"
                      ? "medkit"
                      : category === "Hospitals"
                        ? "medkit" // Using medkit for both for now, can change to pulse if preferred
                        : "add-outline"
                  }
                  size={18}
                  color="#6B7280"
                />
                <Text style={styles.categoryText}>{category}</Text>
              </TouchableOpacity>
            )
          )}
          <TouchableOpacity style={styles.categoryPill}>
            <Ionicons name="add-outline" size={18} color="#6B7280" />
            <Text style={styles.categoryText}>More</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Custom Current Location Button */}
      <TouchableOpacity
        style={styles.customCurrentLocationButton}
        onPress={getCurrentLocation}
      >
        <Ionicons name="navigate" size={24} color="#34495e" />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f7f9fc",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f7f9fc",
  },
  loadingText: {
    fontSize: 16,
    color: "#666",
  },
  map: {
    flex: 1,
  },
  topContainer: {
    position: "absolute",
    top: Platform.OS === "ios" ? 50 : 20,
    left: 10,
    right: 10,
    paddingHorizontal: 5,
    paddingTop: 5,
    gap: 10,
  },
  searchBarWithIcons: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 25,
    paddingVertical: Platform.OS === "ios" ? 12 : 8,
    paddingHorizontal: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 4,
  },
  searchIconLeft: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#1F2937",
  },
  micIcon: {
    marginLeft: 10,
    marginRight: 10,
  },
  profileAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#4CAF50",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 5,
  },
  profileAvatarText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
  categoryScrollContainer: {
    paddingVertical: 5,
    paddingLeft: 5,
  },
  categoryPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginRight: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1.5,
    elevation: 2,
    gap: 5,
  },
  categoryText: {
    fontSize: 14,
    color: "#374151",
    fontWeight: "500",
  },
  customMarker: {
    padding: 6,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.7)",
  },
  customCurrentLocationButton: {
    position: "absolute",
    bottom: 150,
    right: 20,
    backgroundColor: "white",
    borderRadius: 10,
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 4,
  },
  floatingActionButton: {
    position: "absolute",
    bottom: 80,
    right: 20,
    backgroundColor: "#00bfa6",
    borderRadius: 24,
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  googleMapsTextContainer: {
    position: "absolute",
    bottom: Platform.OS === "ios" ? 50 : 20,
    left: 10,
    backgroundColor: "rgba(255,255,255,0.7)",
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 5,
  },
  googleMapsText: {
    fontSize: 12,
    color: "#34495e",
    fontWeight: "500",
  },
});
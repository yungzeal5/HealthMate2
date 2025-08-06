import { doctors } from "@/constants/data";
import icons from "@/constants/icons";
import images from "@/constants/images";
import { Ionicons } from "@expo/vector-icons";
import { Image, Text, TouchableOpacity, View } from "react-native";

interface Props {
  onPress?: () => void;
}

const Cards = ({ onPress }: Props) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="flex flex-col items-start w-40 h-60 relative"
    >
      <Image
        source={require("@/assets/images/doctor1.jpg")}
        className=" size-full rounded-2xl"
      />
      <Image
        source={images.cardGradient}
        className="size-full rounded-2xl absolute bottom-0"
      />
      <View className="flex flex-row items-center bg-white/90 px-3 py-1.5 rounded-full absolute top-4 right-4">
        <Image source={icons.star} className="size-3.5" />
        <Text className="text-xs font-rubik-bold ml-1 ">
          {doctors && doctors.length > 0 ? doctors[0].ratings : "Ratings"}
        </Text>
      </View>
      <View className="flex flex-col items-start absolute bottom-3 inset-x-3">
        <Text className="text-xl font-rubik-extrabold text-white">
          {doctors && doctors.length > 0 ? doctors[0].name : "Doctor Name"}
        </Text>
        <Text className="text-base font-rubik text-white">
          {doctors && doctors.length > 0 ? doctors[0].category : "category"}
        </Text>
        <View className="flex flex-row items-center justify-between w-full">
          <Ionicons className="size-3.5" name="location" color={"white"} />
          <Text className="text-xs font-rubik text-white mr-12">
            {doctors && doctors.length > 0 ? doctors[0].location : "Location"}
          </Text>
          <Image source={icons.heart} className="size-5" />
        </View>
      </View>
    </TouchableOpacity>
  );
};

export const HealthArticleCard = ({ onPress }: Props) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="flex-1 w-full mt-4 px-3
       py-4 rounded-lg bg-white shadow-lg
        shadow-black-100/70 relative"
    >
      <Image source={images.fruits2} className="w-full h-40 rounded-lg" />
      <Image
        source={images.cardGradient}
        className="size-full ml-3 pb-12 rounded-lg absolute bottom-3"
      />
      <View className="flex flex-col mt-2">
        <Text className="text-base font-rubik-bold text-black-300">
          Health Tips On Fruits
        </Text>
        <Text className="text-s font-rubik text-black-100">Learn more</Text>
      </View>
    </TouchableOpacity>
  );
};

export default Cards;

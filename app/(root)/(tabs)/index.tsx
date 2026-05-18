import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useCallback, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useUser } from "@clerk/expo";
import { useFocusEffect, useRouter } from "expo-router";
import { Property } from "@/types";
import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import FeaturedCard from "@/components/FeaturedCard";
import PropertyCard from "@/components/PropertyCard";

export default function HomeScreen() {
  const { user } = useUser();
  const router = useRouter();

  const [featured, setFeatured] = useState<Property[]>([]);
  const [recommended, setRecommended] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchProperties = async () => {
    try {
      setLoading(true);

      const { data: featuredData } = await supabase
        .from("properties")
        .select("*")
        .eq("is_featured", true)
        .order("created_at", { ascending: false });

      const { data: recommendedData } = await supabase
        .from("properties")
        .select("*")
        .eq("is_featured", false)
        .order("created_at", { ascending: false });

      setFeatured(featuredData ?? []);
      setRecommended(recommendedData ?? []);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchProperties();
  };

  useFocusEffect(
    useCallback(() => {
      fetchProperties();
    }, []),
  );

  return (
    <SafeAreaView className="flex-1 bg-[#F8FAFC]">
      <FlatList
        data={recommended}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: 120,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#2563EB"
          />
        }
        ListHeaderComponent={
          <View>
            {/* Top Header */}
            <View className="px-5 pt-4 pb-6">
              <View className="flex-row items-center justify-between">
                {/* Logo */}
                <View className="py-3">
                  <Image
                    source={require("../../../assets/images/kribb.png")}
                    style={{ width: 80, height: 30 }}
                    resizeMode="contain"
                  />
                </View>

                {/* Right  */}
                <View className="items-end">
                  <Text className="text-gray-500 text-sm">Welcome back 👋</Text>

                  <Text className="text-2xl font-bold text-gray-900 mt-1">
                    {user?.firstName ?? "User"}
                  </Text>
                </View>
              </View>
            </View>

            {/* Hero Banner */}
            <View className="mx-5 mb-6 bg-blue-600 rounded-[28px] p-5 overflow-hidden">
              {/* Background Circle */}
              <View className="absolute -right-10 -top-10 w-40 h-40 bg-blue-500 rounded-full opacity-40" />

              <View className="absolute right-8 bottom-0 w-24 h-24 bg-blue-400 rounded-full opacity-30" />

              <Text className="text-white text-2xl font-bold leading-8">
                Find Your {"\n"}Dream Home
              </Text>

              <Text className="text-blue-100 mt-2 text-sm leading-5 pr-10">
                Explore apartments, villas, studios and luxury homes near you.
              </Text>

              <View className="flex-row items-center justify-between mt-5">
                <TouchableOpacity
                  onPress={() => router.push("/(root)/(tabs)/search")}
                  className="bg-white px-5 py-3 rounded-2xl flex-row items-center"
                >
                  <Ionicons name="search-outline" size={18} color="#2563EB" />

                  <Text className="text-blue-600 font-bold ml-2">
                    Search Now
                  </Text>
                </TouchableOpacity>

                {/* Filter Button */}
                <TouchableOpacity
                  onPress={() =>
                    router.push("/(root)/(tabs)/search?openFilters=true")
                  }
                  className="w-12 h-12 bg-white rounded-2xl items-center justify-center"
                >
                  <Ionicons name="options-outline" size={20} color="#2563EB" />
                </TouchableOpacity>
              </View>
            </View>

            

            {/* Quick Categories */}
            <View className="mb-7">
              <View className="flex-row items-center justify-between px-5 mb-4">
                <Text className="text-lg font-bold text-gray-900">
                  Categories
                </Text>

                {/* <TouchableOpacity
                  onPress={() => router.push("/(root)/(tabs)/search")}
                >
                  <Text className="text-blue-600 font-semibold text-sm">
                    See All
                  </Text>
                </TouchableOpacity> */}
              </View>

              <FlatList
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{
                  paddingHorizontal: 20,
                }}
                data={[
                  {
                    label: "Apartment",
                    icon: "business-outline",
                    type: "apartment",
                  },
                  {
                    label: "House",
                    icon: "home-outline",
                    type: "house",
                  },
                  {
                    label: "Villa",
                    icon: "diamond-outline",
                    type: "villa",
                  },
                  {
                    label: "Studio",
                    icon: "bed-outline",
                    type: "studio",
                  },
                ]}
                keyExtractor={(item) => item.label}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    onPress={() =>
                      router.push({
                        pathname: "/(root)/(tabs)/search",
                        params: {
                          category: item.type,
                        },
                      })
                    }
                    className="mr-3 bg-white border border-gray-100 rounded-3xl px-5 py-4 items-center"
                    style={{
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.04,
                      shadowRadius: 6,
                      elevation: 2,
                    }}
                  >
                    <View className="w-12 h-12 bg-blue-50 rounded-2xl items-center justify-center mb-3">
                      <Ionicons
                        name={item.icon as any}
                        size={22}
                        color="#2563EB"
                      />
                    </View>

                    <Text className="text-gray-700 font-semibold text-sm">
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                )}
              />
            </View>

            {/* Featured */}
            <View className="mb-7">
              <View className="flex-row items-center justify-between px-5 mb-4">
                <Text className="text-lg font-bold text-gray-900">
                  Featured Properties
                </Text>

                <TouchableOpacity
                  onPress={() => router.push("/(root)/(tabs)/search")}
                >
                  <Text className="text-blue-600 font-semibold text-sm">
                    View All
                  </Text>
                </TouchableOpacity>
              </View>

              {loading ? (
                <ActivityIndicator
                  size="small"
                  color="#2563EB"
                  className="py-10"
                />
              ) : featured.length > 0 ? (
                <FlatList
                  horizontal
                  data={featured}
                  keyExtractor={(item) => item.id}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{
                    paddingHorizontal: 20,
                  }}
                  renderItem={({ item }) => <FeaturedCard property={item} />}
                />
              ) : (
                <View className="items-center py-10">
                  <Ionicons name="home-outline" size={42} color="#D1D5DB" />

                  <Text className="text-gray-400 mt-3">
                    No featured properties
                  </Text>
                </View>
              )}
            </View>

            {/* Recommended Header */}
            <View className="flex-row items-center justify-between px-5 mb-4">
              <Text className="text-lg font-bold text-gray-900">
                Recommended For You
              </Text>

              <Text className="text-gray-400 text-sm">
                {recommended.length} properties
              </Text>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <View className="px-5">
            <PropertyCard property={item} />
          </View>
        )}
        ListEmptyComponent={
          !loading ? (
            <View className="items-center py-20">
              <View className="w-20 h-20 rounded-full bg-blue-50 items-center justify-center mb-4">
                <Ionicons name="search-outline" size={36} color="#2563EB" />
              </View>

              <Text className="text-gray-700 text-lg font-bold">
                No properties found
              </Text>

              <Text className="text-gray-400 text-center mt-2 px-10 leading-5">
                Properties added by admin will appear here
              </Text>

              <TouchableOpacity
                onPress={() => fetchProperties()}
                className="mt-6 bg-blue-600 px-6 py-3 rounded-2xl"
              >
                <Text className="text-white font-semibold">Refresh</Text>
              </TouchableOpacity>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}
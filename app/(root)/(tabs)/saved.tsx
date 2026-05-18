import {
  View,
  Text,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import React, { useCallback, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@clerk/expo";
import { useSupabase } from "@/hooks/useSupabase";
import { useFocusEffect, useRouter } from "expo-router";
import { Property } from "@/types";
import PropertyCard from "@/components/PropertyCard";
import { Ionicons } from "@expo/vector-icons";

interface SavedProperty {
  id: string;
  property_id: string;
  properties: Property;
}

export default function Saved() {
  const { userId } = useAuth();
  const authSupabase = useSupabase();
  const router = useRouter();

  const [saved, setSaved] = useState<SavedProperty[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchSaved = useCallback(async () => {
    if (!userId) return;

    const { data } = await authSupabase
      .from("saved_properties")
      .select("id, property_id, properties(*)")
      .eq("user_clerk_id", userId)
      .order("id", { ascending: false });

    setSaved((data as unknown as SavedProperty[]) ?? []);
    setLoading(false);
    setRefreshing(false);
  }, [userId]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchSaved();
  };

  useFocusEffect(
    useCallback(() => {
      fetchSaved();
    }, [fetchSaved]),
  );

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-[#F8FAFC]">
        {/* Header Skeleton */}
        <View className="px-6 pt-5 pb-4">
          <View className="h-8 w-40 bg-gray-200 rounded-xl" />
          <View className="h-4 w-28 bg-gray-100 rounded-lg mt-3" />
        </View>

        {/* Loader */}
        <View className="flex-1 items-center justify-center">
          <View className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 items-center">
            <ActivityIndicator size="large" color="#2563EB" />

            <Text className="text-gray-700 font-semibold mt-4 text-base">
              Loading Saved Properties
            </Text>

            <Text className="text-gray-400 text-sm mt-1">
              Please wait a moment...
            </Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-[#F8FAFC]">
      {/* Header */}
      <View className="px-6 pt-5 pb-4 bg-white border-b border-gray-100">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-3xl font-bold text-gray-900">
              Saved Homes
            </Text>

            <Text className="text-gray-500 mt-1 text-sm">
              Your favorite properties collection
            </Text>
          </View>

          <View className="bg-blue-50 px-5 py-3 rounded-2xl border border-blue-100">
            <Text className="text-blue-500 font-bold text-base">
              {saved.length}
            </Text>
          </View>
        </View>
      </View>

      {/* Content */}
      <FlatList
        data={saved}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 20,
          paddingBottom: 120,
          flexGrow: saved.length === 0 ? 1 : undefined,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#2563EB"
          />
        }
        ItemSeparatorComponent={() => <View className="h-5" />}
        renderItem={({ item, index }) => (
          <View>
            {/* Property Number Badge */}
            <View className="absolute top-3 left-3 z-10 bg-black/60 px-2.5 py-1 rounded-full">
              <Text className="text-white text-xs font-bold">#{index + 1}</Text>
            </View>

            <PropertyCard
              property={item.properties}
              onUnsave={() =>
                setSaved((prev) => prev.filter((s) => s.id !== item.id))
              }
              showSave
            />
          </View>
        )}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center px-6">
            {/* Empty Card */}
            <View className="bg-white w-full rounded-[32px] p-8 items-center border border-gray-100 shadow-sm">
              {/* Icon */}
              <View className="w-24 h-24 rounded-full bg-red-50 items-center justify-center mb-6">
                <Ionicons name="heart-outline" size={42} color="#EF4444" />
              </View>

              {/* Title */}
              <Text className="text-2xl font-bold text-gray-900 mb-2">
                No Saved Properties
              </Text>

              {/* Subtitle */}
              <Text className="text-gray-500 text-center leading-6 text-base">
                Save properties you love and quickly access them anytime from
                here.
              </Text>

              {/* Features */}
              <View className="w-full mt-8 gap-3">
                <FeatureRow
                  icon="heart"
                  text="Save your favorite homes instantly"
                />

                <FeatureRow icon="flash" text="Access saved listings anytime" />

                <FeatureRow
                  icon="location"
                  text="Navigate the location easily"
                />
              </View>

              {/* CTA */}
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => router.push("/(root)/(tabs)/search")}
                className="bg-blue-600 w-full py-4 rounded-2xl items-center mt-8"
                style={{
                  shadowColor: "#2563EB",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                  elevation: 4,
                }}
              >
                <View className="flex-row items-center">
                  <Ionicons name="search-outline" size={20} color="white" />

                  <Text className="text-white font-bold text-base ml-2">
                    Explore Properties
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        }
      />
    </SafeAreaView>
  );
}

function FeatureRow({
  icon,
  text,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  text: string;
}) {
  return (
    <View className="flex-row items-center bg-gray-50 rounded-2xl p-4">
      <View className="w-10 h-10 rounded-full bg-blue-100 items-center justify-center">
        <Ionicons name={icon} size={18} color="#2563EB" />
      </View>

      <Text className="text-gray-700 font-medium ml-3 flex-1">{text}</Text>
    </View>
  );
}

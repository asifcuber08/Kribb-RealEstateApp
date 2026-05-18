import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
} from "react-native";
import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFilterStore } from "@/store/filterStore";
import { useLocalSearchParams } from "expo-router";
import FilterModal from "@/components/FilterModal";
import { formatPrice } from "@/lib/utils";
import { supabase } from "@/lib/supabase";
import PropertyCard from "@/components/PropertyCard";
import { Property } from "@/types";

export default function Search() {
  const [results, setResults] = useState<Property[]>([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const { openFilters, category } = useLocalSearchParams<{
    openFilters?: string;
    category?: string;
  }>();

  const {
    search,
    type,
    bedrooms,
    minPrice,
    maxPrice,
    setSearch,
    setType,
    setBedrooms,
    setMinPrice,
    setMaxPrice,
  } = useFilterStore();

  // Open Filter Modal
  useEffect(() => {
    if (openFilters === "true") {
      setShowFilters(true);
    }
  }, [openFilters]);

  // Category From Home Screen
  useEffect(() => {
    if (!category) return;

    if (
      ["apartment", "house", "villa", "studio"].includes(category)
    ) {
      setType(category as any);
    }
  }, [category]);

  const activeFilterCount = [
    type !== null,
    bedrooms !== null,
    minPrice !== null,
    maxPrice !== null,
  ].filter(Boolean).length;

  // Fetch Results
  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchResults();
    }, 0);

    return () => clearTimeout(timeout);
  }, [search, type, bedrooms, minPrice, maxPrice]);

  const fetchResults = async () => {
    setLoading(true);

    let query = supabase.from("properties").select("*");

    if (search) {
      query = query.or(
        `title.ilike.%${search}%,city.ilike.%${search}%`
      );
    }

    if (type) {
      query = query.eq("type", type);
    }

    if (bedrooms) {
      query = query.eq("bedrooms", bedrooms);
    }

    if (minPrice) {
      query = query.gte("price", minPrice);
    }

    if (maxPrice) {
      query = query.lte("price", maxPrice);
    }

    const { data } = await query.order("created_at", {
      ascending: false,
    });

    setResults(data ?? []);
    setLoading(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F8FAFC]">
      {/* Header */}
      <View className="px-5 pt-5 pb-4 bg-white border-b border-gray-100">
        <View className="flex-row items-center justify-between mb-5">
          <View>
            <Text className="text-3xl font-black text-gray-900">
              Discover
            </Text>

            <Text className="text-gray-500 mt-1">
              Find your dream property
            </Text>
          </View>

          <View className="w-12 h-12 rounded-2xl bg-blue-50 items-center justify-center">
            <Ionicons
              name="search-outline"
              size={22}
              color="#2563EB"
            />
          </View>
        </View>

        {/* Search Bar */}
        <View className="flex-row items-center gap-3">
          <View
            className="flex-1 flex-row items-center bg-[#F8FAFC] rounded-2xl px-4 py-1 border border-gray-100"
            style={{
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.04,
              shadowRadius: 8,
              elevation: 2,
            }}
          >
            <Ionicons
              name="search-outline"
              size={20}
              color="#9CA3AF"
            />

            <TextInput
              className="flex-1 py-3 px-3 text-gray-800 text-[15px]"
              placeholder="Search by city or property..."
              placeholderTextColor="#9CA3AF"
              value={search}
              onChangeText={setSearch}
              autoCapitalize="none"
            />

            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch("")}>
                <Ionicons
                  name="close-circle"
                  size={20}
                  color="#9CA3AF"
                />
              </TouchableOpacity>
            )}
          </View>

          {/* Filter Button */}
          <TouchableOpacity
            onPress={() => setShowFilters(true)}
            className={`w-14 h-14 rounded-2xl items-center justify-center ${
              activeFilterCount > 0
                ? "bg-blue-600"
                : "bg-white border border-gray-100"
            }`}
            style={{
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.05,
              shadowRadius: 8,
              elevation: 3,
            }}
          >
            <Ionicons
              name="options-outline"
              size={22}
              color={
                activeFilterCount > 0 ? "#FFFFFF" : "#374151"
              }
            />

            {activeFilterCount > 0 && (
              <View className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-red-500 rounded-full items-center justify-center px-1">
                <Text className="text-white text-[10px] font-bold">
                  {activeFilterCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Active Filters */}
        {activeFilterCount > 0 && (
          <View className="mt-4">
            <FlatList
              horizontal
              data={[
                type && {
                  key: "type",
                  label: type,
                  onRemove: () => setType(null),
                  icon: "home-outline",
                },

                bedrooms !== null && {
                  key: "bedrooms",
                  label:
                    bedrooms === 4
                      ? "4+ Beds"
                      : `${bedrooms} Bed`,
                  onRemove: () => setBedrooms(null),
                  icon: "bed-outline",
                },

                (minPrice !== null || maxPrice !== null) && {
                  key: "price",
                  label:
                    minPrice && maxPrice
                      ? `${formatPrice(
                          minPrice
                        )} - ${formatPrice(maxPrice)}`
                      : minPrice
                      ? `From ${formatPrice(minPrice)}`
                      : `Up to ${formatPrice(maxPrice!)}`,
                  onRemove: () => {
                    setMinPrice(null);
                    setMaxPrice(null);
                  },
                  icon: "cash-outline",
                },
              ].filter(Boolean)}
              keyExtractor={(item: any) => item.key}
              showsHorizontalScrollIndicator={false}
              renderItem={({ item }: any) => (
                <View className="flex-row items-center bg-blue-50 border border-blue-100 rounded-full px-4 py-2 mr-2">
                  <Ionicons
                    name={item.icon}
                    size={14}
                    color="#2563EB"
                  />

                  <Text className="text-blue-700 text-xs font-bold ml-1.5 mr-2 capitalize">
                    {item.label}
                  </Text>

                  <TouchableOpacity onPress={item.onRemove}>
                    <Ionicons
                      name="close"
                      size={14}
                      color="#2563EB"
                    />
                  </TouchableOpacity>
                </View>
              )}
            />
          </View>
        )}
      </View>

      {/* Results */}
      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          padding: 20,
          paddingBottom: 120,
        }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View className="mb-5">
            <PropertyCard property={item} />
          </View>
        )}
        ListHeaderComponent={
          <View className="flex-row items-center justify-between mb-5">
            <Text className="text-gray-500 font-medium">
              {loading
                ? "Searching properties..."
                : "Properties for you"}
            </Text>

            {!loading && results.length > 0 && (
              <View className="flex-row items-center bg-white px-3 py-2 rounded-full border border-gray-100">
                <Ionicons
                  name="sparkles-outline"
                  size={14}
                  color="#2563EB"
                />

                <Text className="text-blue-600 text-xs font-semibold ml-1">
                  Updated
                </Text>
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          !loading ? (
            <View className="items-center justify-center py-24">
              <View className="w-24 h-24 bg-blue-50 rounded-full items-center justify-center mb-5">
                <Ionicons
                  name="search-outline"
                  size={42}
                  color="#2563EB"
                />
              </View>

              <Text className="text-gray-800 text-xl font-bold">
                No Properties Found
              </Text>

              <Text className="text-gray-400 text-center mt-2 px-10 leading-6">
                Try changing your filters or search using a
                different keyword
              </Text>

              <TouchableOpacity
                onPress={() => {
                  setSearch("");
                  setType(null);
                  setBedrooms(null);
                  setMinPrice(null);
                  setMaxPrice(null);
                }}
                className="mt-6 bg-blue-600 px-6 py-4 rounded-2xl"
              >
                <Text className="text-white font-bold">
                  Clear Filters
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View className="items-center justify-center py-24">
              <ActivityIndicator
                size="large"
                color="#2563EB"
              />

              <Text className="text-gray-400 mt-4">
                Finding the best properties...
              </Text>
            </View>
          )
        }
      />

      {/* Filter Modal */}
      <FilterModal
        visible={showFilters}
        onClose={() => setShowFilters(false)}
      />
    </SafeAreaView>
  );
}
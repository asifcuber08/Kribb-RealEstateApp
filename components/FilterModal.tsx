import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from "react-native";
import React, { useState } from "react";
import { PropertyType, useFilterStore } from "@/store/filterStore";
import { Ionicons } from "@expo/vector-icons";

const TYPES: { label: string; value: PropertyType }[] = [
  { label: "All", value: null },
  { label: "Apartment", value: "apartment" },
  { label: "House", value: "house" },
  { label: "Villa", value: "villa" },
  { label: "Studio", value: "studio" },
];

const BEDS = [
  { label: "Any", value: null },
  { label: "1", value: 1 },
  { label: "2", value: 2 },
  { label: "3", value: 3 },
  { label: "4+", value: 4 },
];

const PRICE_PRESETS = [
  { label: "Under ₹50L", min: null, max: 5000000 },
  { label: "₹50L – ₹1Cr", min: 5000000, max: 10000000 },
  { label: "₹1Cr – ₹2Cr", min: 10000000, max: 20000000 },
  { label: "Above ₹2Cr", min: 20000000, max: null },
];

export default function FilterModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const {
    type,
    bedrooms,
    minPrice,
    maxPrice,
    setType,
    setBedrooms,
    setMinPrice,
    setMaxPrice,
    resetFilters,
  } = useFilterStore();

  const [localMin, setLocalMin] = useState(
    minPrice ? String(minPrice) : ""
  );

  const [localMax, setLocalMax] = useState(
    maxPrice ? String(maxPrice) : ""
  );

  const activeCount = [
    type,
    bedrooms,
    minPrice,
    maxPrice,
  ].filter((v) => v !== null).length;

  const handleApply = () => {
    setMinPrice(localMin ? Number(localMin) : null);
    setMaxPrice(localMax ? Number(localMax) : null);
    onClose();
  };

  const handleReset = () => {
    setLocalMin("");
    setLocalMax("");
    resetFilters();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-[#F8FAFC]">
        {/* Header */}
        <View className="bg-white px-6 pt-6 pb-5 border-b border-gray-100">
          <View className="flex-row items-center justify-between">
            <TouchableOpacity
              onPress={onClose}
              className="w-11 h-11 rounded-2xl bg-gray-100 items-center justify-center"
            >
              <Ionicons
                name="close"
                size={20}
                color="#374151"
              />
            </TouchableOpacity>

            <View className="items-center">
              <Text className="text-2xl font-black text-gray-900">
                Filters
              </Text>

              <Text className="text-gray-500 text-sm mt-1">
                Refine your search
              </Text>
            </View>

            <TouchableOpacity
              onPress={handleReset}
              className="px-4 py-2 rounded-xl bg-red-50"
            >
              <Text className="text-red-500 font-bold text-sm">
                Reset
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            padding: 20,
            paddingBottom: 120,
          }}
        >
          {/* Property Type */}
          <View className="mb-8">
            <View className="flex-row items-center mb-4">
              <View className="w-10 h-10 rounded-2xl bg-blue-50 items-center justify-center">
                <Ionicons
                  name="business-outline"
                  size={18}
                  color="#2563EB"
                />
              </View>

              <View className="ml-3">
                <Text className="text-lg font-bold text-gray-900">
                  Property Type
                </Text>

                <Text className="text-gray-500 text-sm">
                  Choose preferred property
                </Text>
              </View>
            </View>

            <View className="flex-row flex-wrap gap-3">
              {TYPES.map((item) => {
                const active = type === item.value;

                return (
                  <TouchableOpacity
                    key={String(item.value)}
                    onPress={() => setType(item.value)}
                    className={`px-5 py-3 rounded-2xl border ${
                      active
                        ? "bg-blue-600 border-blue-600"
                        : "bg-white border-gray-200"
                    }`}
                    style={{
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.04,
                      shadowRadius: 6,
                      elevation: 2,
                    }}
                  >
                    <Text
                      className={`font-bold text-sm ${
                        active
                          ? "text-white"
                          : "text-gray-700"
                      }`}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Bedrooms */}
          <View className="mb-8">
            <View className="flex-row items-center mb-4">
              <View className="w-10 h-10 rounded-2xl bg-purple-50 items-center justify-center">
                <Ionicons
                  name="bed-outline"
                  size={18}
                  color="#7C3AED"
                />
              </View>

              <View className="ml-3">
                <Text className="text-lg font-bold text-gray-900">
                  Bedrooms
                </Text>

                <Text className="text-gray-500 text-sm">
                  Select bedroom count
                </Text>
              </View>
            </View>

            <View className="flex-row gap-3">
              {BEDS.map((item) => {
                const active = bedrooms === item.value;

                return (
                  <TouchableOpacity
                    key={String(item.value)}
                    onPress={() => setBedrooms(item.value)}
                    className={`flex-1 py-4 rounded-2xl border items-center ${
                      active
                        ? "bg-blue-600 border-blue-600"
                        : "bg-white border-gray-200"
                    }`}
                    style={{
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.04,
                      shadowRadius: 6,
                      elevation: 2,
                    }}
                  >
                    <Text
                      className={`font-black ${
                        active
                          ? "text-white"
                          : "text-gray-700"
                      }`}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Price Range */}
          <View className="mb-8">
            <View className="flex-row items-center mb-4">
              <View className="w-10 h-10 rounded-2xl bg-green-50 items-center justify-center">
                <Ionicons
                  name="cash-outline"
                  size={18}
                  color="#16A34A"
                />
              </View>

              <View className="ml-3">
                <Text className="text-lg font-bold text-gray-900">
                  Budget Range
                </Text>

                <Text className="text-gray-500 text-sm">
                  Set your preferred budget
                </Text>
              </View>
            </View>

            {/* Min Max */}
            <View className="flex-row gap-4 mb-5">
              <View className="flex-1">
                <Text className="text-gray-600 text-sm font-semibold mb-2">
                  Min Price
                </Text>

                <View className="bg-white border border-gray-200 rounded-2xl px-4 py-1 flex-row items-center">
                  <Text className="text-gray-400 text-base mr-2">
                    ₹
                  </Text>

                  <TextInput
                    className="flex-1 py-3 text-gray-800"
                    placeholder="0"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="numeric"
                    value={localMin}
                    onChangeText={setLocalMin}
                  />
                </View>
              </View>

              <View className="flex-1">
                <Text className="text-gray-600 text-sm font-semibold mb-2">
                  Max Price
                </Text>

                <View className="bg-white border border-gray-200 rounded-2xl px-4 py-1 flex-row items-center">
                  <Text className="text-gray-400 text-base mr-2">
                    ₹
                  </Text>

                  <TextInput
                    className="flex-1 py-3 text-gray-800"
                    placeholder="Any"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="numeric"
                    value={localMax}
                    onChangeText={setLocalMax}
                  />
                </View>
              </View>
            </View>

            {/* Presets */}
            <View className="flex-row flex-wrap gap-3">
              {PRICE_PRESETS.map((preset) => {
                const active =
                  minPrice === preset.min &&
                  maxPrice === preset.max;

                return (
                  <TouchableOpacity
                    key={preset.label}
                    onPress={() => {
                      setLocalMin(
                        preset.min
                          ? String(preset.min)
                          : ""
                      );

                      setLocalMax(
                        preset.max
                          ? String(preset.max)
                          : ""
                      );

                      setMinPrice(preset.min);
                      setMaxPrice(preset.max);
                    }}
                    className={`px-4 py-3 rounded-2xl border ${
                      active
                        ? "bg-blue-50 border-blue-300"
                        : "bg-white border-gray-200"
                    }`}
                  >
                    <Text
                      className={`text-sm font-bold ${
                        active
                          ? "text-blue-700"
                          : "text-gray-600"
                      }`}
                    >
                      {preset.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Info Card */}
          <View className="bg-blue-50 border border-blue-100 rounded-3xl p-5 flex-row">
            <View className="w-12 h-12 rounded-2xl bg-blue-100 items-center justify-center">
              <Ionicons
                name="sparkles-outline"
                size={22}
                color="#2563EB"
              />
            </View>

            <View className="flex-1 ml-4">
              <Text className="text-blue-900 font-bold mb-1">
                Smart Filtering
              </Text>

              <Text className="text-blue-700 text-sm leading-5">
                Use filters to quickly find properties that
                match your exact preferences.
              </Text>
            </View>
          </View>
        </ScrollView>

        {/* Bottom Button */}
        <View className="bg-white border-t border-gray-100 px-5 pt-4 pb-8">
          <TouchableOpacity
            onPress={handleApply}
            className="bg-blue-600 rounded-3xl py-5 items-center"
            style={{
              shadowColor: "#2563EB",
              shadowOffset: { width: 0, height: 5 },
              shadowOpacity: 0.3,
              shadowRadius: 10,
              elevation: 5,
            }}
          >
            <View className="flex-row items-center">
              <Ionicons
                name="checkmark-circle-outline"
                size={22}
                color="white"
              />

              <Text className="text-white font-black text-base ml-2">
                Apply Filters
                {activeCount > 0
                  ? ` (${activeCount})`
                  : ""}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
import { useAuth, useUser } from "@clerk/expo";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Profile() {
  const { user, isLoaded } = useUser();
  const { signOut } = useAuth();
  const router = useRouter();

  const [isUpdating, setIsUpdating] = useState(false);

  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const handleUpdateProfileImage = async () => {
    try {
      const permissionResult =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow photo library access.",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: "images",
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: true,
      });

      if (result.canceled) return;

      setIsUpdating(true);

      const base64Image = result.assets[0].base64;
      const uri = result.assets[0].uri;

      const filename = uri.split("/").pop() || "profile.jpg";
      const match = /\.(\w+)$/.exec(filename);

      const mimeType = match ? `image/${match[1]}` : "image/jpeg";

      const dataUrl = `data:${mimeType};base64,${base64Image}`;

      await user?.setProfileImage({
        file: dataUrl,
      });

      Alert.alert("Success", "Profile picture updated successfully!");
    } catch (error) {
      console.error("Error updating profile image:", error);

      Alert.alert("Error", "Failed to update profile picture.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handlePasswordUpdate = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert("Error", "Please fill all password fields.");
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match.");
      return;
    }

    if (newPassword.length < 8) {
      Alert.alert("Error", "Password must be at least 8 characters.");
      return;
    }

    setIsUpdatingPassword(true);

    try {
      await user?.updatePassword({
        currentPassword,
        newPassword,
      });

      Alert.alert("Success", "Password updated successfully!");

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setShowSettings(false);
    } catch (error) {
      console.error(error);

      Alert.alert("Error", "Failed to update password.");
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  if (!isLoaded || !user) {
    return (
      <SafeAreaView className="flex-1 bg-[#F8FAFC] items-center justify-center">
        <ActivityIndicator size="large" color="#2563EB" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-[#F8FAFC]">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: 140,
        }}
      >
        {/* HEADER */}
        <View className="px-6 pt-5 pb-8 bg-white rounded-b-[34px] border-b border-gray-100">
          <View className="flex-row items-center justify-between mb-8">
            <View>
              <Text className="text-3xl font-black text-gray-900">Profile</Text>

              <Text className="text-gray-500 mt-1">Manage your account</Text>
            </View>

            <View className="w-12 h-12 rounded-2xl bg-blue-50 items-center justify-center">
              <Ionicons name="person-outline" size={22} color="#2563EB" />
            </View>
          </View>

          {/* PROFILE CARD */}
          <View
            className="bg-[#2563EB] rounded-[32px] p-6 overflow-hidden"
            style={{
              shadowColor: "#2563EB",
              shadowOffset: {
                width: 0,
                height: 10,
              },
              shadowOpacity: 0.22,
              shadowRadius: 20,
              elevation: 8,
            }}
          >
            {/* Decorative */}
            <View className="absolute -top-12 -right-10 w-40 h-40 bg-blue-400 rounded-full opacity-30" />

            <View className="absolute -bottom-12 -left-10 w-32 h-32 bg-blue-500 rounded-full opacity-30" />

            <View className="items-center">
              {/* Avatar */}
              <View className="relative">
                <Image
                  source={{ uri: user.imageUrl }}
                  className="w-28 h-28 rounded-full border-4 border-white"
                />

                <TouchableOpacity
                  onPress={handleUpdateProfileImage}
                  disabled={isUpdating}
                  className="absolute bottom-1 right-1 bg-white w-10 h-10 rounded-full items-center justify-center"
                >
                  {isUpdating ? (
                    <ActivityIndicator size="small" color="#2563EB" />
                  ) : (
                    <Ionicons name="camera" size={18} color="#2563EB" />
                  )}
                </TouchableOpacity>
              </View>

              {/* User */}
              <Text className="text-white text-2xl font-black mt-5">
                {user.firstName} {user.lastName}
              </Text>

              <Text className="text-blue-100 mt-1 text-center">
                {user.emailAddresses[0].emailAddress}
              </Text>

              {/* STATS */}
              <View className="flex-row mt-7 gap-3">
                {/* <InfoCard
                  icon="heart-outline"
                  value="Saved"
                  label="Properties"
                /> */}

                <InfoCard
                  icon="shield-checkmark-outline"
                  value="Secured"
                  label="Account"
                />

                <InfoCard icon="home-outline" value="Kribb" label="Member" />
              </View>
            </View>
          </View>
        </View>

        {/* QUICK ACTIONS
        <View className="px-6 mt-6">
          <Text className="text-lg font-bold text-gray-900 mb-4">
            Quick Actions
          </Text>

          <View className="flex-row gap-3">
            <QuickAction
              icon="heart"
              label="Saved"
              color="#EF4444"
              bg="bg-red-50"
              onPress={() => router.push("/(root)/(tabs)/saved")}
            />

            <QuickAction
              icon="notifications"
              label="Alerts"
              color="#F59E0B"
              bg="bg-amber-50"
              onPress={() => setShowNotifications(true)}
            />

            <QuickAction
              icon="settings"
              label="Settings"
              color="#2563EB"
              bg="bg-blue-50"
              onPress={() => setShowSettings(true)}
            />
          </View>
        </View> */}

        {/* MENU */}
        <View className="px-6 mt-7">
          <Text className="text-lg font-bold text-gray-900 mb-4">Account</Text>

          <View className="bg-white rounded-[28px] border border-gray-100 overflow-hidden">
            <MenuItem
              icon="heart-outline"
              label="Saved Properties"
              subtitle="View your favourite listings"
              onPress={() => router.push("/(root)/(tabs)/saved")}
            />

            <Divider />

            <MenuItem
              icon="notifications-outline"
              label="Notifications"
              subtitle="Property alerts & updates"
              onPress={() => setShowNotifications(true)}
            />

            <Divider />

            <MenuItem
              icon="settings-outline"
              label="Settings"
              subtitle="Security & preferences"
              onPress={() => setShowSettings(true)}
            />

            <Divider />

            <MenuItem
              icon="help-circle-outline"
              label="Help & Support"
              subtitle="Contact support team"
              onPress={() =>
                Linking.openURL(
                  "mailto:asifshamim12816@gmail.com?subject=Kribb Support",
                )
              }
            />
          </View>
        </View>
      </ScrollView>

      {/* SIGN OUT */}
      <View className="absolute bottom-0 left-0 right-0 px-6 pb-8 pt-4 bg-[#F8FAFC]">
        <TouchableOpacity
          onPress={handleSignOut}
          className="bg-red-50 border border-red-100 rounded-3xl py-5 flex-row items-center justify-center"
        >
          <Ionicons name="log-out-outline" size={20} color="#EF4444" />

          <Text className="text-red-500 font-bold text-base ml-2">
            Sign Out
          </Text>
        </TouchableOpacity>
      </View>

      {/* NOTIFICATIONS MODAL */}
      <Modal
        visible={showNotifications}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowNotifications(false)}
      >
        <SafeAreaView className="flex-1 bg-[#F8FAFC]">
          <View className="flex-row items-center justify-between px-6 py-5 bg-white border-b border-gray-100">
            <View>
              <Text className="text-2xl font-bold text-gray-900">
                Notifications
              </Text>

              <Text className="text-gray-500 mt-1">
                Stay updated with property alerts
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => setShowNotifications(false)}
              className="bg-gray-100 p-2 rounded-full"
            >
              <Ionicons name="close" size={22} color="#374151" />
            </TouchableOpacity>
          </View>

          <View className="flex-1 items-center justify-center px-10">
            <View className="w-28 h-28 rounded-full bg-blue-50 items-center justify-center mb-6">
              <Ionicons
                name="notifications-outline"
                size={48}
                color="#2563EB"
              />
            </View>

            <Text className="text-2xl font-bold text-gray-900">
              No Notifications
            </Text>

            <Text className="text-gray-400 text-center mt-3 leading-6">
              Property alerts, updates and recommendations will appear here.
            </Text>
          </View>
        </SafeAreaView>
      </Modal>

      {/* SETTINGS MODAL */}
      <Modal
        visible={showSettings}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowSettings(false)}
      >
        <SafeAreaView className="flex-1 bg-[#F8FAFC]">
          {/* HEADER */}
          <View className="flex-row items-center justify-between px-6 py-5 bg-white border-b border-gray-100">
            <View>
              <Text className="text-2xl font-bold text-gray-900">Settings</Text>

              <Text className="text-gray-500 mt-1">Security & preferences</Text>
            </View>

            <TouchableOpacity
              onPress={() => setShowSettings(false)}
              className="bg-gray-100 p-2 rounded-full"
            >
              <Ionicons name="close" size={22} color="#374151" />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              padding: 24,
              paddingBottom: 50,
            }}
          >
            {/* PASSWORD CARD */}
            <View className="bg-white rounded-[32px] p-6 border border-gray-100">
              <View className="flex-row items-center mb-7">
                <View className="w-14 h-14 rounded-2xl bg-blue-100 items-center justify-center">
                  <Ionicons
                    name="lock-closed-outline"
                    size={24}
                    color="#2563EB"
                  />
                </View>

                <View className="ml-4">
                  <Text className="text-xl font-bold text-gray-900">
                    Change Password
                  </Text>

                  <Text className="text-gray-500 mt-1">
                    Keep your account secure
                  </Text>
                </View>
              </View>

              <InputField
                label="Current Password"
                value={currentPassword}
                onChangeText={setCurrentPassword}
                placeholder="Enter current password"
              />

              <InputField
                label="New Password"
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="Minimum 8 characters"
              />

              <InputField
                label="Confirm Password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Re-enter password"
              />

              <TouchableOpacity
                onPress={handlePasswordUpdate}
                disabled={isUpdatingPassword}
                className="bg-blue-600 rounded-2xl py-4 items-center mt-3"
              >
                {isUpdatingPassword ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <View className="flex-row items-center">
                    <Ionicons
                      name="shield-checkmark-outline"
                      size={20}
                      color="white"
                    />

                    <Text className="text-white font-bold text-base ml-2">
                      Update Password
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>

            {/* INFO CARD */}
            <View className="bg-blue-50 border border-blue-100 rounded-3xl p-5 mt-6 flex-row">
              <View className="w-12 h-12 rounded-2xl bg-white items-center justify-center">
                <Ionicons
                  name="information-circle-outline"
                  size={22}
                  color="#2563EB"
                />
              </View>

              <View className="flex-1 ml-4">
                <Text className="text-blue-700 font-bold">
                  Secure Authentication
                </Text>

                <Text className="text-blue-600 text-sm mt-1 leading-5">
                  Your account is managed securely through Kribb.
                </Text>
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

/* ---------------- COMPONENTS ---------------- */

function Divider() {
  return <View className="h-[1px] bg-gray-100 ml-16" />;
}

function InfoCard({
  icon,
  value,
  label,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  value: string;
  label: string;
}) {
  return (
    <View className="bg-white/15 rounded-2xl px-4 py-3 items-center min-w-[90px]">
      <Ionicons name={icon} size={18} color="white" />

      <Text className="text-white font-bold mt-2 text-sm">{value}</Text>

      <Text className="text-blue-100 text-xs mt-0.5">{label}</Text>
    </View>
  );
}

function QuickAction({
  icon,
  label,
  color,
  bg,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  color: string;
  bg: string;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className={`flex-1 ${bg} rounded-[26px] py-6 items-center`}
    >
      <Ionicons name={icon} size={26} color={color} />

      <Text className="text-gray-700 font-bold mt-3">{label}</Text>
    </TouchableOpacity>
  );
}

function MenuItem({
  icon,
  label,
  subtitle,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  subtitle: string;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="flex-row items-center px-5 py-5"
    >
      <View className="w-12 h-12 rounded-2xl bg-gray-100 items-center justify-center">
        <Ionicons name={icon} size={22} color="#374151" />
      </View>

      <View className="flex-1 ml-4">
        <Text className="text-gray-900 font-bold text-[15px]">{label}</Text>

        <Text className="text-gray-400 text-xs mt-1">{subtitle}</Text>
      </View>

      <Ionicons name="chevron-forward" size={18} color="#D1D5DB" />
    </TouchableOpacity>
  );
}

function InputField({
  label,
  value,
  onChangeText,
  placeholder,
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
}) {
  return (
    <View className="mb-5">
      <Text className="text-gray-700 font-semibold mb-2">{label}</Text>

      <TextInput
        className="bg-[#F8FAFC] border border-gray-200 rounded-2xl px-4 py-4 text-gray-800"
        placeholder={placeholder}
        placeholderTextColor="#9CA3AF"
        secureTextEntry
        value={value}
        onChangeText={onChangeText}
      />
    </View>
  );
}

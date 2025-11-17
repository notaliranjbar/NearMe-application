import React, { useEffect, useState, useRef } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { getCurrentUser, logout } from "./services/usersServices.utils";
import { ImageBackground } from "react-native";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  ScrollView,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const SCREEN_WIDTH = Dimensions.get("window").width;
const defaultAvatar = require("../assets/defaultAvatar.png");

export default function SideMenu({
  visible,
  onClose,
  onSignupPress,
  onLoginPress,
  onLogout,
  onProfilePress,
}) {
  const [user, setUser] = useState(null);
  const translateX = useRef(new Animated.Value(SCREEN_WIDTH)).current;
  useEffect(() => {
    const loadUser = async () => {
      const current = await getCurrentUser();
      setUser(current);
    };
    loadUser();
  }, [visible]);

  useEffect(() => {
    Animated.timing(translateX, {
      toValue: visible ? 0 : SCREEN_WIDTH,
      duration: 150,
      useNativeDriver: true,
    }).start();
  }, [visible]);

  const handleLogout = async () => {
    await logout();
    setUser(null);
    if (onLogout) onLogout();
  };

  const avatarSource =
    user && user.avatar && user.avatar !== ""
      ? { uri: user.avatar }
      : defaultAvatar;

  return (
    <Animated.View style={[styles.overlay, { transform: [{ translateX }] }]}>
      <View style={styles.notchSafeArea} />
      <LinearGradient
        colors={["#017dc3", "#f0f0f0ff"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1}}
        locations={[0, 0.99]}
        style={{
          width: "100%",
          height : "130"
        }}
      >
        <View style={styles.headerContainer}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Ionicons name="arrow-forward" size={27} color="#e8e8e8ff"  />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Image source={avatarSource} style={styles.avatar} />
            <Text style={styles.username}>
              {user ? user.username : "کاربر مهمان"}
            </Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.menuOptions}
        contentContainerStyle={{ paddingTop: 10 }}
      >
        {!user && (
          <>
            <TouchableOpacity style={styles.option} onPress={onSignupPress}>
              <Text style={styles.optionText}>ثبت نام</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.option} onPress={onLoginPress}>
              <Text style={styles.optionText}>ورود</Text>
            </TouchableOpacity>
          </>
        )}

        {user && (
          <TouchableOpacity style={styles.option} onPress={onProfilePress}>
            <Text style={styles.optionText}>پروفایل</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.option}>
          <Text style={styles.optionText}>سیاست حفظ حریم خصوصی</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.option}>
          <Text style={styles.optionText}>ثبت مکان جدید</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.option}>
          <Text style={styles.optionText}>درباره ما</Text>
        </TouchableOpacity>
      </ScrollView>

      {user && (
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#fff" />
          <Text style={styles.logoutText}>خروج</Text>
        </TouchableOpacity>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    right: 0,
    width: SCREEN_WIDTH,
    height: "100%",
    zIndex:11,
    backgroundColor: "#e8e8e8ff",
  },
  notchSafeArea: {
    height: 47,
    backgroundColor: "#017dc3",
  },
  headerContainer: {
    paddingHorizontal: 10,
    
  },
  headerContent: {
    flexDirection: "row-reverse",
    alignItems: "center",
    marginTop: 40,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 37.5,
    borderWidth: 2,
    borderColor: "#ccccccff",
    marginRight : 5
  },
  username: {
    fontSize: 22,
    fontWeight: "500",
    marginHorizontal: 15,
  },
  closeButton: {
    position: "absolute",
    top: 5,
    right: 12,
  },
  menuOptions: {
    backgroundColor: "white",
    flex: 1,
    marginTop : 0,
    backgroundColor : "#f0f0f0ff"
  },
  option: {
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderBottomWidth: 0.5,
    borderBottomColor: "#ddd",
    width: "100%",
  },
  optionText: {
    fontSize: 16,
    color: "#333",
    textAlign: "right",
    fontWeight: "500",
  },
  logoutButton: {
    position: "absolute",
    bottom: 50,
    right: 20,
    backgroundColor: "#b93a38ff",
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  logoutText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 8,
  },
});

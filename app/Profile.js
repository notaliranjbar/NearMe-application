import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  Image,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { getCurrentUser, updateUserData } from "./services/usersServices.utils";

const avatarOptions = [
  require("../assets/defaultAvatar.png"),
  require("../assets/avatar1.png"),
  require("../assets/avatar2.png"),
  require("../assets/avatar3.png"),
  require("../assets/avatar4.png"),
];

export default function Profile({ visible, onClose }) {
  const [user, setUser] = useState(null);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [optionLoading, setOptionLoading] = useState([]);
  const [errors, setErrors] = useState({});
  const [shakeAnim] = useState({
    username: new Animated.Value(0),
    password: new Animated.Value(0),
    phone: new Animated.Value(0),
  });

useEffect(() => {
  const loadUser = async () => {
    const current = await getCurrentUser();
    setUser(current);
    setOptionLoading(new Array(avatarOptions.length).fill(true));
    setErrors({});
    Object.keys(shakeAnim).forEach((key) => shakeAnim[key].setValue(0));
  };
  if (visible) loadUser();
}, [visible]);

  const handleSave = async () => {
    if (!user) return;

    const newErrors = {};
    const usernameRegex = /^.{5,}$/;
    if (!usernameRegex.test(user.username || "")) {
      newErrors.username = "نام کاربری باید حداقل ۵ کاراکتر داشته باشد.";
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z]).{5,}$/;
    if (!passwordRegex.test(user.password || "")) {
      newErrors.password =
        "رمز عبور باید حداقل ۵ کاراکتر داشته باشد و شامل حداقل یک حرف بزرگ و یک حرف کوچک باشد.";
    }

    const phoneRegex = /^09\d{9}$/;
    if (!phoneRegex.test(user.phone || "")) {
      newErrors.phone = "شماره تلفن باید با 09 شروع شده و 11 رقم باشد.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      Object.keys(newErrors).forEach((key) => {
        Animated.sequence([
          Animated.timing(shakeAnim[key], {
            toValue: 10,
            duration: 50,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnim[key], {
            toValue: -10,
            duration: 50,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnim[key], {
            toValue: 0,
            duration: 50,
            useNativeDriver: true,
          }),
        ]).start();
      });
      return;
    }

    try {
      await updateUserData(user);
      onClose();
    } catch (err) {
      if (err.message.includes("نام کاربری")) {
        setErrors({ username: err.message });
        Animated.sequence([
          Animated.timing(shakeAnim.username, { toValue: 10, duration: 50, useNativeDriver: true }),
          Animated.timing(shakeAnim.username, { toValue: -10, duration: 50, useNativeDriver: true }),
          Animated.timing(shakeAnim.username, { toValue: 0, duration: 50, useNativeDriver: true }),
        ]).start();
      }
      if (err.message.includes("شماره تلفن")) {
        setErrors({ phone: err.message });
        Animated.sequence([
          Animated.timing(shakeAnim.phone, { toValue: 10, duration: 50, useNativeDriver: true }),
          Animated.timing(shakeAnim.phone, { toValue: -10, duration: 50, useNativeDriver: true }),
          Animated.timing(shakeAnim.phone, { toValue: 0, duration: 50, useNativeDriver: true }),
        ]).start();
      }
    }
  };

const handleAvatarChange = (avatarSource) => {
  setAvatarLoading(true);
  const uri = Image.resolveAssetSource(avatarSource).uri;
  setUser({ ...user, avatar: uri });
  setShowAvatarPicker(false);
  setTimeout(() => setAvatarLoading(false), 300);
};

  const handleImportAvatar = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      setAvatarLoading(true);
      setUser({ ...user, avatar: result.assets[0].uri });
      setShowAvatarPicker(false);
    }
  };

  if (!user) return null;

  return (
    <Modal animationType="slide" visible={visible} transparent={false}>
      <View style={{ height: 47, backgroundColor: "#017dc3" }} />
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="arrow-forward" size={26} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>پروفایل</Text>
          <View style={{ width: 30 }} />
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.avatarContainer}>
            <Image
              source={
                user.avatar
                  ? { uri: user.avatar }
                  : require("../assets/defaultAvatar.png")
              }
              style={styles.avatar}
            />
            <TouchableOpacity
              style={styles.editIcon}
              onPress={() => setShowAvatarPicker(true)}
            >
              <Ionicons name="pencil" size={18} color="white" />
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>نام کاربری</Text>
          <Animated.View
            style={{
              transform: [{ translateX: shakeAnim.username }],
              width: "100%",
            }}
          >
            <TextInput
              style={[styles.input, errors.username && styles.inputError]}
              value={user.username}
              onChangeText={(text) => setUser({ ...user, username: text })}
            />
          </Animated.View>
          {errors.username && (
            <Text style={styles.errorText}>{errors.username}</Text>
          )}

          <Text style={styles.label}>رمز عبور</Text>
          <Animated.View
            style={{
              transform: [{ translateX: shakeAnim.password }],
              width: "100%",
            }}
          >
            <TextInput
              style={[styles.input, errors.password && styles.inputError]}
              value={user.password}
              secureTextEntry
              onChangeText={(text) => setUser({ ...user, password: text })}
            />
          </Animated.View>
          {errors.password && (
            <Text style={styles.errorText}>{errors.password}</Text>
          )}

          <Text style={styles.label}>شماره تلفن</Text>
          <Animated.View
            style={{
              transform: [{ translateX: shakeAnim.phone }],
              width: "100%",
            }}
          >
            <TextInput
              style={[styles.input, errors.phone && styles.inputError]}
              value={user.phone}
              keyboardType="phone-pad"
              onChangeText={(text) => setUser({ ...user, phone: text })}
            />
          </Animated.View>
          {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}



          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveText}>ذخیره</Text>
          </TouchableOpacity>
        </ScrollView>

        <Modal visible={showAvatarPicker} animationType="slide" transparent={true}>
          <TouchableOpacity
            style={styles.avatarPickerOverlay}
            activeOpacity={1}
            onPress={() => setShowAvatarPicker(false)}
          >
            <View style={styles.avatarPickerContainer}>
              <TouchableOpacity activeOpacity={1}>
                <View style={styles.avatarPicker}>
                  <Text style={styles.avatarPickerTitle}>انتخاب آواتار</Text>
                  <View style={styles.avatarGrid}>
                    {avatarOptions.map((av, idx) => (
                      <View key={idx} style={styles.avatarOptionWrapper}>
                        {optionLoading[idx] && (
                          <ActivityIndicator
                            size="small"
                            color="#017cc2"
                            style={styles.optionLoader}
                          />
                        )}
                        <Image
                          source={av}
                          style={styles.avatarOption}
                          onLoadStart={() => {
                            setOptionLoading((prev) => {
                              const newState = [...prev];
                              newState[idx] = true;
                              return newState;
                            });
                          }}
                          onLoadEnd={() => {
                            setOptionLoading((prev) => {
                              const newState = [...prev];
                              newState[idx] = false;
                              return newState;
                            });
                          }}
                        />
                        <TouchableOpacity
                          style={StyleSheet.absoluteFill}
                          onPress={() => handleAvatarChange(av)}
                        />
                      </View>
                    ))}
                    <View style={styles.avatarOptionWrapper}>
                      <TouchableOpacity
                        style={[styles.avatarOption, styles.plusOption]}
                        onPress={handleImportAvatar}
                      >
                        <Ionicons name="add" size={30} color="#017cc2" />
                      </TouchableOpacity>
                    </View>
                  </View>
                  <TouchableOpacity
                    style={styles.closePicker}
                    onPress={() => setShowAvatarPicker(false)}
                  >
                    <Text style={styles.closeText}>بستن</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>

      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f0f0f0ff",
  },
  header: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  content: {
    padding: 20,
    alignItems: "center",
  },
  avatarContainer: {
    position: "relative",
    alignItems: "center",
    marginBottom: 25,
  },
  avatarLoader: {
    position: "absolute",
    zIndex: 2,
    top: 40,
    left: 40,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: "#017cc2",
  },
  editIcon: {
    position: "absolute",
    right: 5,
    bottom: 5,
    backgroundColor: "#017cc2",
    borderRadius: 12,
    padding: 4,
    zIndex: 3,
  },
  label: {
    alignSelf: "flex-end",
    marginRight: 10,
    marginBottom: 5,
    fontWeight: "600",
    color: "#333",
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 10,
    marginBottom: 15,
    textAlign: "right",
  },
  inputError: {
    borderColor: "red",
  },
  errorText: {
    color: "red",
    textAlign: "right",
    fontSize: 12,
    marginBottom: 10,
  },
  reservedTitle: {
    alignSelf: "flex-end",
    fontSize: 18,
    marginTop: 30,
    fontWeight : "bold",
    color: "#017cc2",
    marginBottom: 30,
  },
  saveButton: {
    backgroundColor: "#017cc2",
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 30,
    marginTop: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  saveText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
  avatarPickerOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  avatarPicker: {
    backgroundColor: "white",
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  avatarPickerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 15,
  },
  avatarGrid: {
    flexDirection: "row",
    justifyContent: "space-around",
    flexWrap: "wrap",
  },
  avatarOptionWrapper: {
    width: 70,
    height: 70,
    margin: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarOption: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 2,
    borderColor: "#017cc2",
  },
  plusOption: {
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#e6f2fa",
  },
  optionLoader: {
    position: "absolute",
    zIndex: 2,
  },
  closePicker: {
    backgroundColor: "#017cc2",
    borderRadius: 10,
    marginTop: 15,
    padding: 10,
  },
  closeText: {
    color: "white",
    textAlign: "center",
    fontWeight: "bold",
  },
});

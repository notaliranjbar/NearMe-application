import React, { useEffect, useRef, useState } from "react";
import { signup, login } from "./services/usersServices.utils";
import PopupMessage from "./PopupMessage";
import { Ionicons } from "@expo/vector-icons";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Animated,
  Keyboard,
  Pressable,
  Dimensions,
  PanResponder,
  Easing,
  Platform,
} from "react-native";

const { height } = Dimensions.get("window");

const SignupPage = ({ visible, onClose , onLoginSuccess}) => {
  const slideAnim = useRef(new Animated.Value(height)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const keyboardOffset = useRef(new Animated.Value(0)).current;
  const [rendered, setRendered] = useState(false);
  const dragY = useRef(new Animated.Value(0)).current;

  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({ username: "", phone: "", password: "" });
  const [popup, setPopup] = useState({ visible: false, message: "" });
  const [showPassword, setShowPassword] = useState(false);


  const shakeUsername = useRef(new Animated.Value(0)).current;
  const shakePhone = useRef(new Animated.Value(0)).current;
  const shakePassword = useRef(new Animated.Value(0)).current;
  const showPopup = (message) => {
    setPopup({ visible: true, message });
    setTimeout(() => setPopup({ visible: false, message: "" }), 2500);
  };
  const shake = (anim) => {
    Animated.sequence([
      Animated.timing(anim, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(anim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(anim, { toValue: 6, duration: 60, useNativeDriver: true }),
      Animated.timing(anim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  useEffect(() => {
    if (visible) {
      setRendered(true);
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 350,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: height,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start(() => setRendered(false));
    }
  }, [visible]);

  useEffect(() => {
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, (e) => {
      Animated.spring(keyboardOffset, {
        toValue: -e.endCoordinates.height + 10,
        useNativeDriver: true,
      }).start();
    });

    const hideSub = Keyboard.addListener(hideEvent, () => {
      Animated.spring(keyboardOffset, {
        toValue: 0,
        useNativeDriver: true,
      }).start();
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) => gesture.dy > 5,
      onPanResponderMove: (_, gesture) => {
        if (gesture.dy > 0) dragY.setValue(gesture.dy);
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dy > 120) {
          Animated.timing(slideAnim, {
            toValue: height,
            duration: 200,
            useNativeDriver: true,
          }).start(() => {
            dragY.setValue(0);
            onClose();
          });
        } else {
          Animated.spring(dragY, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  const validate = () => {
    const newErrors = { username: "", phone: "", password: "" };
    let valid = true;

    if (!username.trim()) {
      newErrors.username = "empty";
      shake(shakeUsername);
      valid = false;
    } else if (username.length < 5) {
      newErrors.username = "نام کاربری باید حداقل ۵ کاراکتر باشد.";
      valid = false;
    }

    if (!phone.trim()) {
      newErrors.phone = "empty";
      shake(shakePhone);
      valid = false;
    } else if (!/^09\d{9}$/.test(phone)) {
      newErrors.phone = "شماره تلفن باید ۱۱ رقم و با 09 شروع شود.";
      valid = false;
    }

    if (!password.trim()) {
      newErrors.password = "empty";
      shake(shakePassword);
      valid = false;
    } else if (!/^(?=.*[a-z])(?=.*[A-Z]).{5,}$/.test(password)) {
      newErrors.password = "رمز باید حداقل ۵ رقم و شامل حروف بزرگ و کوچک باشد.";
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleSignup = async () => {
    if (validate()) {
        try {
          const user = await signup({ username, phone, password });
          if (onLoginSuccess) onLoginSuccess(user);
          onClose();
        } catch (error) {
          showPopup(error.message)
        }
    }
    };

  if (!rendered) return null;
  const translateY = Animated.add(slideAnim, Animated.add(keyboardOffset, dragY));

  return (
    <Animated.View
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: fadeAnim.interpolate({
          inputRange: [0, 1],
          outputRange: ["rgba(0,0,0,0)", "rgba(0,0,0,0.4)"],
        }),
        justifyContent: "flex-end",
        zIndex: 50,
      }}
    >
      <Pressable onPress={onClose} style={{ flex: 1 }} />
      <Animated.View
        {...panResponder.panHandlers}
        style={{
          transform: [{ translateY }],
          backgroundColor: "#fff",
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          padding: 20,
          paddingBottom: 30,
        }}
      >
        <View style={{ alignItems: "center", marginBottom: 10 }}>
          <View
            style={{
              width: 50,
              height: 4,
              backgroundColor: "#ccc",
              borderRadius: 2,
              marginBottom: 10,
            }}
          />
          <Text style={{ fontSize: 20, fontWeight: "bold" }}>ثبت نام</Text>
        </View>

        <Animated.View style={{ transform: [{ translateX: shakeUsername }] }}>
          <TextInput
            placeholder="نام کاربری"
            placeholderTextColor="#999"
            style={[
              styles.input,
              errors.username && { borderColor: "red" },
            ]}
            value={username}
            onChangeText={setUsername}
          />
        </Animated.View>
        {errors.username && errors.username !== "empty" ? (
          <Text style={styles.error}>{errors.username}</Text>
        ) : null}

        <Animated.View style={{ transform: [{ translateX: shakePhone }] }}>
          <TextInput
            placeholder="شماره تلفن"
            placeholderTextColor="#999"
            keyboardType="phone-pad"
            style={[
              styles.input,
              errors.phone && { borderColor: "red" },
            ]}
            value={phone}
            onChangeText={setPhone}
          />
        </Animated.View>
        {errors.phone && errors.phone !== "empty" ? (
          <Text style={styles.error}>{errors.phone}</Text>
        ) : null}

        <Animated.View style={{ transform: [{ translateX: shakePassword }] }}>
            <View style={{ position: "relative" }}>
              <TextInput
                placeholder="رمز عبور"
                placeholderTextColor="#999"
                secureTextEntry={!showPassword}
                style={[
                  styles.input,
                  errors.password && { borderColor: "red" },
                  
                ]}
                value={password}
                onChangeText={setPassword}
              />

              <TouchableOpacity
                style={{ position: "absolute", left: 14, top: 9}}
                onPress={() => setShowPassword(!showPassword)}
              >
                <Ionicons
                  name={showPassword ? "eye-off" : "eye"}
                  size={22}
                  color="#666"
                />
              </TouchableOpacity>
            </View>
          </Animated.View>

        {errors.password && errors.password !== "empty" ? (
          <Text style={styles.error}>{errors.password}</Text>
        ) : null}

        <TouchableOpacity style={styles.button} onPress={handleSignup}>
          <Text style={{ color: "#fff", fontSize: 16, fontWeight: "bold" }}>
            ایجاد حساب
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={onClose} style={{ alignItems: "center" }}>
          <Text style={{ color: "#017cc2", marginTop: 10 }}>انصراف</Text>
        </TouchableOpacity>
        <PopupMessage visible={popup.visible} message={popup.message}/>
      </Animated.View>
    </Animated.View>
  );
};

const styles = {
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 10,
    marginBottom: 5,
    textAlign: "right",
  },
  button: {
    backgroundColor: "#017cc2",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  error: {
    color: "red",
    fontSize: 13,
    textAlign: "right",
    marginBottom: 8,
  },
};

export default SignupPage;

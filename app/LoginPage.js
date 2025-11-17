import React, { useEffect, useRef, useState } from "react";
import { signup, login } from "./services/usersServices.utils";
import PopupMessage from "./PopupMessage";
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
const LoginPage = ({ visible, onClose , onLoginSuccess}) => {
  const slideAnim = useRef(new Animated.Value(height)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const keyboardOffset = useRef(new Animated.Value(0)).current;
  const dragY = useRef(new Animated.Value(0)).current;
  const [rendered, setRendered] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [popup, setPopup] = useState({ visible: false, message: "" });
  const showPopup = (message) => {
    setPopup({ visible: true, message });
    setTimeout(() => setPopup({ visible: false, message: "" }), 2500);
  };
  const handleLogin = async () => {
    try {
      const user = await login(identifier, password);
      if (onLoginSuccess) {
        onLoginSuccess(user); 
      }
    } catch (error) {
      showPopup(error.message);
    }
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
            Keyboard.dismiss();
            Animated.parallel([
            Animated.timing(slideAnim, {
                toValue: height,
                duration: 250,
                easing: Easing.in(Easing.ease),
                useNativeDriver: true,
            }),
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 200,
                useNativeDriver: true,
            }),
            ]).start(() => {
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
      <Pressable onPress={onClose} style={{ flex: 1 }}  />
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
          <Text style={{ fontSize: 20, fontWeight: "bold" }}>ورود</Text>
        </View>

        <TextInput
          placeholder="نام کاربری یا شماره تلفن"
          placeholderTextColor="#999"
          style={styles.input}
          value={identifier}
          onChangeText={setIdentifier}
        />

        <TextInput
          placeholder="رمز عبور"
          placeholderTextColor="#999"
          secureTextEntry
          style={styles.input}
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={{ color: "#fff", fontSize: 16, fontWeight: "bold" }}>
            ورود
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={onClose} style={{ alignItems: "center" }}>
          <Text style={{ color: "#017cc2", marginTop: 10 }}>لغو</Text>
        </TouchableOpacity>
        <PopupMessage visible={popup.visible} message={popup.message} />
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
    marginBottom: 15,
    textAlign: "right",
  },
  button: {
    backgroundColor: "#017cc2",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
};

export default LoginPage;

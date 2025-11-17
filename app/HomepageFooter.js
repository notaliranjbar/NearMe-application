import React, { useRef, useState, useEffect } from "react";
import {
  View,
  Text,
  Pressable,
  Animated,
  StyleSheet,
  Dimensions,
  ScrollView,
  Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import HomepageHeader from "./HomepageHeader";
import HomepageFooter from "./HomepageFooter";

export default function Homepage() {
  const signInScale = useRef(new Animated.Value(1)).current;
  const logInScale = useRef(new Animated.Value(1)).current;
  const [hoveredButton, setHoveredButton] = useState(null);
  const [screenWidth, setScreenWidth] = useState(Dimensions.get("window").width);
  const [showFooter, setShowFooter] = useState(false);

  useEffect(() => {
    const onChange = ({ window }) => setScreenWidth(window.width);
    Dimensions.addEventListener("change", onChange);
    return () => Dimensions.removeEventListener("change", onChange);
  }, []);

  const hoverScale = screenWidth >= 1200 ? 1.07 : screenWidth >= 768 ? 1.05 : 1.02;

  const animateScale = (animatedValue, toValue) => {
    Animated.spring(animatedValue, {
      toValue,
      useNativeDriver: true,
      friction: 5,
      tension: 150,
    }).start();
  };

  const getButtonWidth = () => {
    if (screenWidth < 768) return Math.min(screenWidth * 0.8, 220);
    if (screenWidth < 1200) return Math.min(screenWidth * 0.5, 350);
    return Math.min(screenWidth * 0.3, 500);
  };

  const getButtonStyle = (buttonName, scale) => [
    styles.button,
    { transform: [{ scale }], width: getButtonWidth() },
    hoveredButton === buttonName && styles.buttonHovered,
  ];

  return (
    <View style={{ flex: 1 }}>
      <HomepageHeader pageName="Home" />

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        onScroll={(event) => {
          const offsetY = event.nativeEvent.contentOffset.y;
          if (offsetY > 300) setShowFooter(true);
          else setShowFooter(false);
        }}
        scrollEventThrottle={16}
      >
        <LinearGradient
          colors={["#f7e6ca", "#b19d61ff"]}
          style={styles.gradientContainer}
        >
          <Text style={styles.title}>AMA</Text>

          <View style={styles.buttonContainer}>
            <Pressable
              onMouseEnter={() =>
                setHoveredButton("signIn") || animateScale(signInScale, hoverScale)
              }
              onMouseLeave={() =>
                setHoveredButton(null) || animateScale(signInScale, 1)
              }
              onPressIn={() => animateScale(signInScale, 0.98)}
              onPressOut={() => animateScale(signInScale, 1)}
              onPress={() => alert("Sign In pressed")}
            >
              <Animated.View style={getButtonStyle("signIn", signInScale)}>
                <Text style={styles.buttonText}>Sign In</Text>
              </Animated.View>
            </Pressable>

            <Pressable
              onMouseEnter={() =>
                setHoveredButton("logIn") || animateScale(logInScale, hoverScale)
              }
              onMouseLeave={() =>
                setHoveredButton(null) || animateScale(logInScale, 1)
              }
              onPressIn={() => animateScale(logInScale, 0.95)}
              onPressOut={() => animateScale(logInScale, 1)}
              onPress={() => alert("Log In pressed")}
            >
              <Animated.View style={getButtonStyle("logIn", logInScale)}>
                <Text style={styles.buttonText}>Log In</Text>
              </Animated.View>
            </Pressable>

            <Text style={styles.description}>
              Best application for finding parking spots {"\n"} near any location
              you want to go. Open the app {"\n"}and check on the map the nearest
              parkings with {"\n"} empty places for your car.
            </Text>
          </View>
        </LinearGradient>
        <View style={{ height: 500 }} />
        {showFooter && <HomepageFooter />}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
  },
  gradientContainer: {
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 150,
  },
  title: {
    fontSize: 60,
    fontWeight: "bold",
    marginBottom: 40,
    color: "#6a5b28ff",
    textAlign: "center",
    textShadowColor: "#9b8a51ff",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  description: {
    fontSize: 15,
    fontWeight: "bold",
    marginBottom: 40,
    marginTop: 10,
    color: "#362f152f",
    textAlign: "center",
    textShadowColor: "#9b8a515e",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },
  buttonContainer: {
    alignItems: "center",
    width: "100%",
    paddingHorizontal: 20,
  },
  button: {
    height: 45,
    borderRadius: 30,
    backgroundColor: "#ffeaa7",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  buttonHovered: {
    backgroundColor: "#b89f4eff",
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});

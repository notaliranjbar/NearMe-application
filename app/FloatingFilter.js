import React, { useState, useRef } from "react";
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Switch,
  Animated,
} from "react-native";
import Slider from "@react-native-community/slider";
import { Ionicons } from "@expo/vector-icons";

export default function FloatingFilter({ onApply }) {
  const [expanded, setExpanded] = useState(false);
  const [radius, setRadius] = useState(3); 
  const [workingHoursOnly, setWorkingHoursOnly] = useState(false);

  const animWidth = useRef(new Animated.Value(60)).current;
  const animHeight = useRef(new Animated.Value(60)).current;
  const animRadius = useRef(new Animated.Value(12)).current;

  const toggleExpand = () => {
    const toWidth = expanded ? 55 : 230;
    const toHeight = expanded ? 55 : 180;
    const toRadius = expanded ? 12 : 15;

    Animated.parallel([
      Animated.spring(animWidth, { toValue: toWidth, useNativeDriver: false }),
      Animated.spring(animHeight, { toValue: toHeight, useNativeDriver: false }),
      Animated.spring(animRadius, { toValue: toRadius, useNativeDriver: false }),
    ]).start();

    setExpanded(!expanded);
  };

  const handleApply = () => {
    onApply?.({ radius });
    toggleExpand();
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          width: animWidth,
          height: animHeight,
          borderRadius: animRadius,
          shadowColor: "#e5e5e5ff",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 4,
          elevation: 6,
        },
      ]}
    >
      {!expanded ? (
        <TouchableOpacity style={styles.button} onPress={toggleExpand}>
          <Ionicons name="funnel-outline" size={22} color="#fff" />
        </TouchableOpacity>
      ) : (
        <View style={styles.expandedContainer}>
          <Text style={styles.title}>تنظیم فیلترها</Text>

          <Text style={styles.label}>شعاع جستجو: {radius} کیلومتر</Text>
          <Slider
            minimumValue={1}
            maximumValue={10}
            step={1}
            value={radius}
            onValueChange={setRadius}
            style={styles.slider}
          />
          <View style={styles.row}>
            
            <Switch
              value={workingHoursOnly}
              onValueChange={setWorkingHoursOnly}
            />
            <Text style={styles.label}>فقط مکان‌های فعال:</Text>
          </View>

          <TouchableOpacity style={styles.applyButton} onPress={handleApply}>
            <Text style={styles.applyText}>اعمال</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.closeButton} onPress={toggleExpand}>
            <Ionicons name="close" size={20} color="#ddddddff" />
          </TouchableOpacity>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 70,
    left: 20,
    backgroundColor: "#153986ff",
    elevation: 8,
    zIndex : 1
  },
  button: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  expandedContainer: {
    flex: 1,
    backgroundColor: "#153986ff",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    justifyContent: "space-between",
  },
  title: {
    fontWeight: "bold",
    fontSize: 15,
    marginBottom: 6,
    textAlign: "center",
    color : "#ffffffdd"
  },
  label: {
    fontSize: 13,
    marginBottom: 4,
    textAlign: "right",
    color : "#ffffffdf"
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  slider: {
    width: "100%",
    marginBottom: 8,
  },
  applyButton: {
    backgroundColor: "#3575ffff",
    paddingVertical: 7,
    borderRadius: 8,
    alignItems: "center",
    alignSelf: "stretch",
  },
  applyText: {
    color: "#fff",
    fontWeight: "bold",
  },
  closeButton: {
    position: "absolute",
    top: 6,
    right: 6,
  },
});

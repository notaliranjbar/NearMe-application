import React, { useMemo } from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import { locations } from "./data/PlacesLocations";

export default function PlaceInfoPopup({ placeId }) {
  const placesById = useMemo(() => {
    const m = new Map();
    for (const p of locations) m.set(p.id, p);
    return m;
  }, []);

  const place = placesById.get(placeId);
  if (!place) {
    console.warn("⚠️ No place found for ID:", placeId);
    return (
      <View style={styles.popup}>
        <Text style={{ color: "red", fontSize: 14 }}>
          اطلاعاتی یافت نشد (ID: {placeId})
        </Text>
      </View>
    );
  }
  return (
    <View style={styles.wrapper}>
      <View style={styles.popup}>
        {place.image && (
          <Image source={place.image} style={styles.image} />
        )}
        <Text style={styles.title}>{place.name || "بدون نام"}</Text>
        {place.description && (
          <Text style={styles.description}>{place.description}</Text>
        )}
        {place.address && (
          <Text style={styles.address}>{place.address}</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: 10,
    overflow: "hidden",
  },
  popup: {
    backgroundColor: "white",
    padding: 12,
    width: 220,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  image: {
    width: 200,
    height: 80,
    borderRadius: 8,
    marginBottom: 8,
    resizeMode: "cover",
  },
  title: {
    fontWeight: "600",
    fontSize: 16,
    marginBottom: 4,
    textAlign: "center",
  },
  description: {
    fontSize: 13,
    marginBottom: 4,
    textAlign: "center",
  },
  address: {
    fontSize: 12,
    color: "#555",
    textAlign: "center",
  },
});

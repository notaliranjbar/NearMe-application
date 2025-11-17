import React, { useState, useRef, useEffect } from "react";
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Text,
  FlatList,
  Keyboard,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

export default function HomepageHeader({ onSelectLocation, onMenuPress }) {
  const [searchText, setSearchText] = useState("");
  const [results, setResults] = useState([]);
  const inputRef = useRef(null);
  const typingTimeout = useRef(null);

  const handleSearch = (text) => {
    setSearchText(text);
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    if (!text.trim()) {
      setResults([]);
      return;
    }

    typingTimeout.current = setTimeout(async () => {
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&accept-language=fa&q=${encodeURIComponent(
          text
        )}&limit=10`;
        const res = await fetch(url);
        const data = await res.json();
        if (!Array.isArray(data)) {
          setResults([]);
          return;
        }
        const formatted = data.map((item, index) => ({
          id: index,
          title: item.display_name.split(",")[0],
          subtitle: [
            item.address.road,
            item.address.suburb,
            item.address.state,
          ]
            .filter(Boolean)
            .join("، "),
          lat: parseFloat(item.lat),
          lon: parseFloat(item.lon),
        }));
        setResults(formatted);
      } catch (err) {
        setResults([]);
      }
    }, 400);
  };

  const handleSelect = (item) => {
    setSearchText("");
    setResults([]);
    Keyboard.dismiss();
    onSelectLocation?.({ latitude: item.lat, longitude: item.lon });
  };

  const dismissSearch = () => {
    setSearchText("");
    setResults([]);
    Keyboard.dismiss();
    inputRef.current?.blur();
  };

  useEffect(() => {
    const hide = Keyboard.addListener("keyboardDidHide", dismissSearch);
    return () => hide.remove();
  }, []);

  return (
    <SafeAreaView style={styles.safeArea} pointerEvents="box-none">
      <View style={styles.topHalfBackground} />
      <Pressable onPress={dismissSearch}>
        <View style={styles.container}>
          <View style={styles.header}>
            <View style={styles.searchRow}>
              <View style={styles.searchWrapper}>
                <TextInput
                  ref={inputRef}
                  style={[styles.searchInput, { textAlign: "right" }]}
                  placeholder="جستجو..."
                  placeholderTextColor="#365483ff"
                  value={searchText}
                  onChangeText={handleSearch}
                />
              </View>

              <TouchableOpacity
                style={styles.menuButton}
                onPress={onMenuPress}
              >
                <Ionicons name="menu" size={28} color="#064c75ff" />
              </TouchableOpacity>
            </View>

            {results.length > 0 && (
              <View style={styles.resultsContainer}>
                <FlatList
                  keyboardShouldPersistTaps="handled"
                  data={results}
                  keyExtractor={(item) => item.id.toString()}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={styles.resultItem}
                      onPress={() => handleSelect(item)}
                    >
                      <Text style={styles.resultTitle}>{item.title}</Text>
                      {item.subtitle ? (
                        <Text style={styles.resultSubtitle}>
                          {item.subtitle}
                        </Text>
                      ) : null}
                    </TouchableOpacity>
                  )}
                />
              </View>
            )}
          </View>
        </View>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  topHalfBackground: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "80%",
    backgroundColor: "#017dc3",
    zIndex: -1,
  },
  safeArea: { 
    position: "absolute", 
    top: 0, 
    left: 0, 
    right: 0, 
    zIndex: 10 
  },
  container: { width: "100%" },
  header: {
    backgroundColor: "#e8e8e8ff",
    paddingHorizontal: 15,
    paddingTop: 10,
    paddingBottom: 10,
    width: "100%",
    shadowColor: "#323232ff",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 6,
    elevation: 6,
    zIndex: 10,
  },
  searchRow: { flexDirection: "row", alignItems: "center" },
  searchWrapper: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#cbcbcbff",
    borderRadius: 10,
    height: 45,
    paddingHorizontal: 10,
  },
  searchInput: { 
    flex: 1, 
    color: "#ffffffff",
  },
  menuButton: { marginLeft: 10 },
  resultsContainer: {
    marginTop: 10,
    backgroundColor: "#F2F2F2",
    borderRadius: 10,
    maxHeight: 250,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 5,
    zIndex: 30,
  },
  resultItem: {
    padding: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: "#DADADA",
  },
  resultTitle: { 
    fontSize: 16, 
    color: "#333333",
    textAlign: "right" 
  },
  resultSubtitle: { 
    fontSize: 12, 
    color: "#7A7A7A",
    textAlign: "right" 
  },
});


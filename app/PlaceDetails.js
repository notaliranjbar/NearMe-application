import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView
} from "react-native";
import { getDistance } from "./services/nearestLocation";
import { locations } from "./data/PlacesLocations";
import { FlatList } from "react-native-gesture-handler";

export default function PlaceDetails({ place, onClose }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState([
    { text: "این مکان عالی بود!", date: new Date("2025-01-01") },
    { text: "قیمت‌ها مناسب و دسترسی خوب بود.", date: new Date("2025-02-15") },
    { text: "محیط تمیز و کارکنان مهربان.", date: new Date("2025-03-10") },
    ]);

  const [nearby, setNearby] = useState([]);
  const slideAnim = useRef(new Animated.Value(100)).current;
  const handleClose = () => {
    Animated.timing(slideAnim, {
        toValue: 100, 
        duration: 300,
        useNativeDriver: true,
    }).start(() => {
        onClose(); 
    });
    };

  

  useEffect(() => {
    if (place) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();

      const near = locations
        .map((loc) => ({
          ...loc,
          distance: getDistance(place.lat, place.lng, loc.lat, loc.lng),
        }))
        .filter(
          (loc) =>
            loc.id !== place.id &&
            loc.category === place.category &&
            loc.distance <= 10
        );

      setNearby(near);
    }
  }, [place]);

  const handleAddComment = () => {
    if (!comment.trim()) return;
    setComments((prev) => [...prev, { text: comment, date: new Date() }]);
    setComment("");
  };

  if (!place) return null;

  return (
    <Animated.View style={[styles.overlay, { transform: [{ translateY: slideAnim }] }]}>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1, paddingTop: Platform.OS === "ios" ? 60 : 30 }}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled={true}
          >
            <Image source={place.image} style={styles.image} />
            <Text style={styles.title}>{place.name}</Text>
            <View style={styles.starContainer}>
              {[1, 2, 3, 4, 5].map((i) => (
                <TouchableOpacity key={i} onPress={() => setRating(i)}>
                  <Text style={rating >= i ? styles.starActive : styles.star}>★</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.locationText}>{place.address}</Text>
            <Text style={styles.description}>
            این مکان یکی از محبوب‌ترین جاهای شهر است که به خاطر فضای زیبا و آرامش‌بخش خود معروف است. 
            شما می‌توانید از امکانات رفاهی کامل، کافی‌شاپ‌های دلنشین و محیط دوستانه لذت ببرید. 
            فراموش نکنید عکس‌های زیبای اینجا را ثبت کنید
            </Text>
            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.button}>
                <Text style={styles.buttonText}>مسیر</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.button}>
                <Text style={styles.buttonText}>سایت مکان</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.sectionTitle}>مکان‌های مشابه نزدیک</Text>
            <View pointerEvents="box-none" style ={{marginHorizontal : -20}}>
            <FlatList
                horizontal
                showsHorizontalScrollIndicator={false}
                data={nearby}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={{ paddingHorizontal: 16}}
                nestedScrollEnabled={true}
                renderItem={({ item }) => (
                    <View style={styles.nearItem}>
                    <Image source={item.image} style={styles.nearImage} />
                    <Text style={styles.nearTitle}>{item.name}</Text>
                    <Text style={styles.nearDistance}>{item.distance.toFixed(1)} km</Text>
                    </View>
                )}
                ListEmptyComponent={() => (
                    <View style={styles.noSuggestionsBox}>
                    <Text style={styles.noSuggestionsText}>
                        هیچ پیشنهاد مشابهی وجود ندارد
                    </Text>
                    </View>
                )}
                />

            </View>
            <Text style={styles.sectionTitle}>نظرات</Text>

            {comments.map((c, i) => (
              <View key={i} style={styles.commentBox}>
                <Text style={styles.commentText}>{c.text}</Text>
                <Text style={styles.commentDate}>{c.date.toLocaleDateString("fa-IR")}</Text>
              </View>
            ))}
            <View style={styles.commentInputRow}>
              <TextInput
                style={[styles.commentInput, { textAlign: "right", writingDirection: "rtl" }]}
                value={comment}
                onChangeText={setComment}
                placeholder="نظر خود را بنویسید..."
                placeholderTextColor="#888"
              />
              <TouchableOpacity style={styles.sendButton} onPress={handleAddComment}>
                <Text style={styles.sendButtonText}>ارسال</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
          <TouchableOpacity style={styles.backButton} onPress={handleClose}>
                <Text style={styles.backButtonText}>بازگشت به نقشه</Text>
            </TouchableOpacity>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Animated.View>
  );
}
const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#fff",
    zIndex: 9999,
    elevation: 9999,
  },
  safe: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scroll: {
    padding: 16,
    paddingBottom: 100,
  },
  image: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    marginBottom: 18,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "right",
  },
  starContainer: {
    flexDirection: "row",
    justifyContent: "flex-start",
    marginBottom: 18,
    marginLeft : 20
  },
  star: {
    fontSize: 24,
    color: "#ccc",
    marginHorizontal: 0,
  },
  starActive: {
    fontSize: 24,
    color: "#FFD700",
    marginHorizontal: 0,
  },
  locationText: {
    fontSize: 16,
    color: "#666",
    marginBottom: 12,
    textAlign: "right",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 20,
  },
    button: {
    backgroundColor: "#2b71c0ff",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
    },

    buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginVertical: 12,
    textAlign: "right",
  },
  horizontalScroll: {
    marginBottom: 20,
  },
  nearItem: {
    width: 280,
    marginRight: 12,
    alignItems: "center",
    backgroundColor: "#f9f9f9",
    borderRadius: 10,
    padding: 8,
  },
  nearImage: {
    width: 260,
    height: 160,
    borderRadius: 8,
    marginBottom: 6,
  },
  nearTitle: {
    fontSize: 16,
    textAlign: "center",
    fontWeight: "500",
  },
  nearDistance: {
    fontSize: 14,
    color: "#666",
  },
  noSuggestionsBox: {
    height: 100,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f0f0f0",
    borderRadius: 10,
    paddingHorizontal: 16,
  },
  noSuggestionsText: {
    fontSize: 16,
    color: "#888",
  },
  commentBox: {
    backgroundColor: "#f2f2f2",
    padding: 10,
    borderRadius: 8,
    marginBottom: 8,
    alignContent : "flex-start"
  },
  commentText: {
    fontSize: 16,
  },
  commentDate: {
    fontSize: 12,
    color: "#666",
    textAlign: "left",
  },
  commentInputRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 30,
  },
  commentInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 16,
  },
  sendButton: {
    backgroundColor: "#4a90e2",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    marginLeft: 8,
  },
  sendButtonText: {
    color: "#fff",
    fontSize: 16,
  },
  closeText: {
    color: "#fff",
    fontSize: 16,
  },
  description: {
  fontSize: 17,
  color: "#444",
  lineHeight: 26,
  textAlign: "right",
  marginBottom: 16,
  backgroundColor: "#f9f9f9",
  paddingVertical: 18,
  paddingHorizontal: 12,
  borderRadius: 8,
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.1,
  shadowRadius: 2,
  elevation: 2,
    },
    backButton: {
        position: "absolute",
        bottom: 20,
        right: 20,
        backgroundColor: "#155a9a", 
        paddingHorizontal: 14,  
        paddingVertical: 14,  
        borderRadius: 20,        
        shadowColor: "#000",    
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 5,           
    },
    backButtonText: {
        color: "#fff",
        fontSize: 14,     
        fontWeight: "bold",
    },

});

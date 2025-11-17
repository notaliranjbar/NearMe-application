import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  FlatList,
  Image,
  StyleSheet,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ScrollView } from "react-native-gesture-handler";
import { locations } from "./data/PlacesLocations";
import { useStateForPath } from "@react-navigation/native";

const SCREEN_WIDTH = Dimensions.get("window").width;

const categoryList = [
  { key: "Parking", label: "پارکینگ" },
  { key: "Restaurant", label: "رستوران" },
  { key: "Cafe", label: "کافه" },
  { key: "Museum", label: "موزه" },
  { key: "Shopping Mall", label: "مرکز خرید" },
];

export default function SpecialEventsBar({ onShowMap }) {
  const slideAnim = useRef(new Animated.Value(0)).current;
  const [isOpen, setIsOpen] = useState(false);
  const [groupedData, setGroupedData] = useState({});
  const [showMore , setShowMore] = useState(false)

  useEffect(() => {
    const grouped = {};
    categoryList.forEach((cat) => {
      const filtered = (locations || []).filter((l) => l.category === cat.key);
      const withRatings = filtered.map((item) => ({
        ...item,
        stars: Math.floor(Math.random() * 5) + 1,
      }));
      grouped[cat.key] = shuffle(withRatings).slice(0, 6);
    });
    setGroupedData(grouped);
  }, []);

  const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

  const toggleBar = () => {
    Animated.timing(slideAnim, {
      toValue: isOpen ? 0 : 1,
      duration: 250,
      useNativeDriver: true,
    }).start();
    setIsOpen(!isOpen);
  };

  const barTranslateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [520 - 60, 0],
  });

  const renderStars = (count) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Ionicons
          key={i}
          name={i <= count ? "star" : "star-outline"}
          size={14}
          color={i <= count ? "#f1c40f" : "#BDBDBD"}
          style={{ marginRight: 2 }}
        />
      );
    }
    return <View style={styles.starsRow}>{stars}</View>;
  };

  const renderCategory = (item) => (
    <View style={styles.categoryBlock} key={item.key}>
      <Text style={styles.categoryTitle}>{item.label}</Text>
      <FlatList
        horizontal
        inverted
        showsHorizontalScrollIndicator={false}
        nestedScrollEnabled
        removeClippedSubviews
        initialNumToRender={4}
        maxToRenderPerBatch={4}
        data={groupedData[item.key]}
        keyExtractor={(loc) => loc.id.toString()}
        renderItem={({ item: loc }) => (
          <View style={styles.card}>
            <Image source={loc.image} style={styles.cardImage} />
            <Text style={styles.cardName}>{loc.name}</Text>
            <Text style={styles.cardAddress}>{loc.address}</Text>
            {renderStars(loc.stars)}
          </View>
        )}
        contentContainerStyle={{ paddingHorizontal: 4 }}
      />
    </View>
  );

  return (
    <View style={styles.overlayContainer} pointerEvents="box-none">
      {isOpen && (
        <TouchableOpacity
          style={styles.backgroundOverlay}
          pointerEvents="auto"
          onPress={toggleBar}
        />
      )}

      <Animated.View
        style={[styles.barContainer, { transform: [{ translateY: barTranslateY }] }]}
      >
        <TouchableOpacity onPress={toggleBar} style={styles.handle} activeOpacity={0.8}>
          <Ionicons name={isOpen ? "chevron-down" : "chevron-up"} size={34} color="#1E293B" />
        </TouchableOpacity>
        {isOpen && (
          <ScrollView
            style={styles.contentScroll}
            contentContainerStyle={styles.contentContainer}
            nestedScrollEnabled
          >
            <Text style={styles.title}>رویداد های مهم</Text>
            {categoryList.map(renderCategory)}

            <View style={styles.descriptionContainer}>
              <Text style={styles.descriptionText}>
                اپلیکیشن «نزدیک من» به شما کمک می‌کند بهترین مکان‌های اطراف خود را پیدا کنید.
              </Text>

              {showMore && (
                <Text style={styles.descriptionMore}>
                رستوران‌ها، پارکینگ‌ها، کافه‌ها، موزه‌ها و مراکز خرید را ببینید و به راحتی مکان‌های مورد علاقه‌تان را پیدا کنید.  
                با استفاده از این اپلیکیشن می‌توانید نظرات کاربران دیگر را بخوانید، بهترین مسیرها را پیدا کنید و از تخفیف‌ها و پیشنهادهای ویژه بهره‌مند شوید.  
                تمامی مکان‌ها بر اساس موقعیت مکانی شما به‌روز می‌شوند و می‌توانید فیلترهای دلخواه خود را اعمال کنید.  
                نقشه‌ی دقیق و تصاویر هر مکان به شما کمک می‌کند انتخابی مطمئن داشته باشید.  
                امکان ذخیره کردن مکان‌های مورد علاقه و دریافت اعلان‌های جدید نیز فراهم شده است.  
                با نزدیک من، تجربه‌ی بازدید و گردش در اطراف خود را به یک تجربه‌ی هوشمند و لذت‌بخش تبدیل کنید.
              </Text>
              )}

              <TouchableOpacity onPress={() => setShowMore(!showMore)}>
                <Text style={styles.showMoreText}>{showMore ? "نمایش کمتر" : "نمایش بیشتر"}</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}

        {isOpen && (
          <TouchableOpacity style={styles.showMapButton} onPress={toggleBar} activeOpacity={0.85}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="map-sharp" size={18} color="#fff" style={{ marginRight: 6 }} />
              <Text style={styles.showMapText}>نمایش نقشه</Text>
            </View>
          </TouchableOpacity>

        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlayContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
  },
  backgroundOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.2)",
  },
  barContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 520,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    backgroundColor: "#fff",
    overflow: "hidden",
    zIndex: 10000,
  },
  handle: {
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    borderBottomWidth: 1,
    borderColor: "#EEE",
    backgroundColor: "#FFFFFF",
    zIndex: 10001,
  },
  contentScroll: {
    maxHeight: 460,
  },
  contentContainer: {
    paddingBottom: 120,
    paddingHorizontal: 0,
    paddingTop: 6,
  },
  categoryBlock: {
    marginBottom: 18,
  },
  title: {
    paddingHorizontal : 12,
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 15,
    paddingBottom : 15,
    textAlign: "right",
    borderBottomWidth: 1,
    borderColor: "#EEE",
  },
  categoryTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 12,
    textAlign: "right",
    paddingHorizontal : 16
  },
  card: {
    width: 220,
    marginRight: 5,
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    padding: 10,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  cardImage: {
    width: "100%",
    height: 140,
    borderRadius: 8,
    marginBottom: 8,
  },
  cardName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 4,
    textAlign: "right",
  },
  cardAddress: {
    fontSize: 12,
    color: "#475569",
    marginBottom: 6,
    textAlign: "right",
  },
  starsRow: {
    flexDirection: "row",
    justifyContent: "flex-start",
  },
  descriptionContainer: {
    marginTop: 20,
    paddingBottom: 10,
    paddingHorizontal : 12
  },
  descriptionText: {
    textAlign: "right",
    color: "#374151",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 6,
  },
  descriptionMore: {
    textAlign: "right",
    color: "#374151",
    fontSize: 13,
    lineHeight: 19,
  },
  showMapButton: {
    position: "absolute",
    bottom: 24,
    right: 18,
    backgroundColor: "#153986ff",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    zIndex: 10000,
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  showMapText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
  showMoreText: {
  color: "#2563EB",
  fontWeight: "700",
  fontSize: 14,
  marginTop: 4,
  textAlign: "right",
  }

});

import React, { useRef, useState, useEffect } from "react";
import { View, Text, Image, StyleSheet, TouchableOpacity, Pressable, Keyboard, Animated , FlatList } from "react-native";
import MapView, { Marker, Callout, PROVIDER_GOOGLE } from "react-native-maps";
import { useNavigation } from "@react-navigation/native";

import PlaceInfoPopup from "./PlaceInfoPopup"; 
import { Ionicons } from "@expo/vector-icons";
import ResultsListPopup from "./ResultsListPopup";
import FloatingFilter from "./FloatingFilter";
import PlaceDetails from "./PlaceDetails";

import SignupPage from "./SignupPage";
import LoginPage from "./LoginPage";
import Profile from "./Profile";
import HomepageHeader from "./HomepageHeader";
import SideMenu from "./SideMenu";
import BottomFilterBar from "./BottomFilterBar";

import { getCurrentUser, logout } from "./services/usersServices.utils";
import { locations } from "./data/PlacesLocations";
import { getNearestLocationsIds } from "./services/nearestLocation";
import { LightSpeedInLeft } from "react-native-reanimated";

const PIN_WIDTH = 60;
const PIN_HEIGHT = 60;
const DOT_SIZE = 10.5;
const GAP = 0;

export default function HomePage() {
  const mapRef = useRef(null);

  const [mapLayout, setMapLayout] = useState({ width: 0, height: 0 });
  const [mapCenter, setMapCenter] = useState({ latitude: 35.6892, longitude: 51.389 });
  const [menuVisible, setMenuVisible] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [successVisible, setSuccessVisible] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [nearestParkingIds, setNearestParkingIds] = useState([]);
  const [selectedParking, setSelectedParking] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState(null);
  const [showResultsPopup, setShowResultsPopup] = useState(false);
  const noCategoryPopupOpacity = useRef(new Animated.Value(0)).current;
  const [filterRadius, setFilterRadius] = useState(3);
  const [selectedPlaceDetails, setSelectedPlaceDetails] = useState(null);
  const lightMapStyle = [
    { elementType: "geometry", stylers: [{ color: "#F2F2F2" }] },
    { elementType: "labels.text.fill", stylers: [{ color: "#4A4A4A" }] },
    { elementType: "labels.text.stroke", stylers: [{ color: "#FFFFFF" }] },

    {
      featureType: "administrative",
      elementType: "geometry",
      stylers: [{ color: "#E0E0E0" }],
    },
    {
      featureType: "poi",
      elementType: "geometry",
      stylers: [{ color: "#E8E8E8" }],
    },
    {
      featureType: "poi.park",
      elementType: "geometry",
      stylers: [{ color: "#CDECC7" }],
    },
    {
      featureType: "road",
      elementType: "geometry",
      stylers: [{ color: "#B0C4DE" }],
    },
    {
      featureType: "road",
      elementType: "geometry.stroke",
      stylers: [{ color: "#9AB0C8" }],
    },
    {
      featureType: "road.highway",
      elementType: "geometry",
      stylers: [{ color: "#8AA6C1" }],
    },
    {
      featureType: "water",
      elementType: "geometry",
      stylers: [{ color: "#A3C1D9" }],
    },
  ];


  const navigation = useNavigation();

  const triggerNoCategoryPopup = () => {
    Animated.timing(noCategoryPopupOpacity, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setTimeout(() => {
        Animated.timing(noCategoryPopupOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start();
      }, 2000);
    });
  };

  const filterOptions = [
    { id: "Parking", label: "پارکینگ" },
    { id: "Bank", label: "بانک" },
    { id: "Museum", label: "موزه" },
    { id: "Park", label: "پارک" },
    { id: "Hospital", label: "بیمارستان" },
    { id: "Shopping Mall", label: "مرکز خرید" },
    { id: "Gas", label: "پمپ بنزین" },
    { id: "Cafe", label: "کافه" },
    { id: "Restaurant", label: "رستوران" },
  ];
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const parkingById = React.useMemo(() => {
    const m = new Map();
    for (const p of locations) m.set(p.id, p);
    return m;
  }, []);
  const resultsList = nearestParkingIds
    .map(id => locations.find(loc => loc.id === id))
    .filter(loc => loc && loc.category === selectedFilter);
    
  useEffect(() => {
    const fetchUser = async () => {
      const user = await getCurrentUser();
      if (user) setCurrentUser(user);
    };
    fetchUser();
  }, []);

  const showSuccessPopup = () => {
    setSuccessVisible(true);
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start(() => {
      setTimeout(() => {
        Animated.timing(fadeAnim, { toValue: 0, duration: 400, useNativeDriver: true }).start(() => setSuccessVisible(false));
      }, 2000);
    });
  };

  const handleLayout = (e) => {
    const { width, height } = e.nativeEvent.layout;
    setMapLayout({ width, height });
  };

  const handleLogout = async () => {
    await logout();
    setCurrentUser(null);
    setMenuVisible(false);
  };

  const handleBack = () => {
    setSelectedLocation(null);
    setNearestParkingIds([]);
    setSelectedParking(null);
  };

  const handleCenterDotSelection = async () => {
    if (!selectedFilter) {
      triggerNoCategoryPopup();
      return;
    }
    if (!mapRef.current || !mapLayout.width || !mapLayout.height) return;

    const center = { x: mapLayout.width / 2, y: mapLayout.height / 2 };
    const offsetY = (PIN_HEIGHT + DOT_SIZE + GAP) / 2;
    const adjusted = { x: center.x, y: center.y + offsetY };
    const coordinate = await mapRef.current.coordinateForPoint(adjusted);

    setSelectedLocation(coordinate);
    setSelectedParking(null);

    const nearestIds = getNearestLocationsIds(
        { lat: coordinate.latitude, lng: coordinate.longitude },
        filterRadius
      );
      setNearestParkingIds(nearestIds);


    mapRef.current.animateToRegion(
      {
        latitude: coordinate.latitude,
        longitude: coordinate.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      },
      500
    );

    Keyboard.dismiss();
  };

  const handleSelectLocationFromSearch = (location) => {
    if (!selectedFilter) {
      triggerNoCategoryPopup();
      return;
    }
    const coords = { latitude: location.latitude, longitude: location.longitude };
    setSelectedLocation(coords);
    setSelectedParking(null);

    const nearestIds = getNearestLocationsIds(
        { lat: coords.latitude, lng: coords.longitude },
        filterRadius
      );
      setNearestParkingIds(nearestIds);

    mapRef.current.animateToRegion(
      {
        latitude: coords.latitude,
        longitude: coords.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      },
      500
    );

    Keyboard.dismiss();
  };

  const renderedMarkers = nearestParkingIds
    .map(id => locations.find(loc => loc.id === id)) 
    .filter(loc => loc && (!selectedFilter || loc.category === selectedFilter)) 
    .map(loc => (
      <Marker
        key={loc.id}
        coordinate={{ latitude: loc.lat, longitude: loc.lng }}
      >
        <Image
          source={require("../assets/pin2.png")}
          style={{ width: PIN_WIDTH / 1.3, height: PIN_HEIGHT / 1.3 }}
        />
        <Callout tooltip onPress={() => setSelectedPlaceDetails(loc)}>
          <View style={{ width: 220 }}>
            <PlaceInfoPopup placeId={loc.id} />
          </View>
        </Callout>

      </Marker>
    ));


  return (
    <Pressable style={{ flex: 1 }} onPress={Keyboard.dismiss}>
      <View style={{ flex: 1 } } onLayout={handleLayout}>
        <View style={styles.stickyWhiteBar} />
        <HomepageHeader mapCenter={mapCenter} onSelectLocation={handleSelectLocationFromSearch} onMenuPress={() => setMenuVisible(true)} />
        <View style={styles.filterBar} pointerEvents="box-none">
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={filterOptions}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.filterButton,
                    selectedFilter === item.id && styles.filterButtonActive,
                  ]}
                  onPress={() => {
                    if (selectedFilter === item.id) setSelectedFilter(null);
                    else setSelectedFilter(item.id);
                  }}
                >
                  <Text
                    style={[
                      styles.filterText,
                      selectedFilter === item.id && styles.filterTextActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>

        <MapView
          ref={mapRef}
          style={[StyleSheet.absoluteFillObject, { zIndex: 0 }]}
          customMapStyle={lightMapStyle}
          provider={PROVIDER_GOOGLE}
          initialRegion={{ latitude: mapCenter.latitude, longitude: mapCenter.longitude, latitudeDelta: 0.05, longitudeDelta: 0.05 }}
        >
          {selectedLocation && (
            <Marker coordinate={selectedLocation} anchor={{ x: 0.5, y: 1 }}>
              <Image source={require("../assets/pin.png")} style={{ width: PIN_WIDTH, height: PIN_HEIGHT }} />
            </Marker>
          )}
        {renderedMarkers}
        </MapView>
        {selectedLocation && 
          <TouchableOpacity
              style={{
                position: "absolute",
                bottom: 60,
                right: 15,
                backgroundColor: "#254da3ff",
                paddingVertical: 12,
                paddingHorizontal: 18,
                borderRadius: 25,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 4,
                elevation: 8,
                zIndex: 20,
              }}
              onPress={() => setShowResultsPopup(true)}
            >
              <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 14 }}>
                لیست نتایج
              </Text>
            </TouchableOpacity>
        }
        <TouchableOpacity style={styles.floatingSignUpButton} activeOpacity={0.8}>
          <Text style={styles.floatingSignUpText}>ثبت‌نام در برنامه</Text>
        </TouchableOpacity>



        {!selectedLocation && (
          <View style={styles.centerDotContainer}>
            <View style={styles.centerDot} />
            <View style={styles.centerPinWrapper}>
              <Image source={require("../assets/pin.png")} style={styles.centerPin} />
            </View>
            <TouchableOpacity style={styles.centerPinTouchArea} onPress={handleCenterDotSelection} />
          </View>
        )}

        {selectedLocation && (
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Ionicons name="arrow-forward" size={24} color="#e9e9e9ff" />
          </TouchableOpacity>
        )}
        {showResultsPopup && (
          <ResultsListPopup
            results={resultsList}
            visible={showResultsPopup} 
            onClose={() => setShowResultsPopup(false)}
            onSelect={(place) => {
              setSelectedPlaceDetails(place);
              setShowResultsPopup(false); 
            }}
          />
        )}
        <Animated.View
          style={[
            styles.noCategoryPopupContainer,
            { opacity: noCategoryPopupOpacity }
          ]}
        >
          <Text style={styles.noCategoryPopupText}>
            لطفاً ابتدا یک دسته‌بندی را انتخاب کنید
          </Text>
        </Animated.View>


        <SideMenu
          visible={menuVisible}
          onClose={() => setMenuVisible(false)}
          username={currentUser?.username || "کاربر مهمان"}
          onSignupPress={() => setShowSignup(true)}
          onLoginPress={() => setShowLogin(true)}
          onLogout={handleLogout}
          onProfilePress={() => { setShowProfile(true); setMenuVisible(false); }}
        />

        <BottomFilterBar />
        <FloatingFilter
          onApply={({ radius }) => {
            setFilterRadius(radius);

            if (selectedLocation) {
              const nearestIds = getNearestLocationsIds(
                { lat: selectedLocation.latitude, lng: selectedLocation.longitude },
                radius
              );
              setNearestParkingIds(nearestIds);
            }
          }}
        />



        <SignupPage
          visible={showSignup}
          onClose={() => setShowSignup(false)}
          onLoginSuccess={(user) => {
            setCurrentUser(user);
            setShowSignup(false);
            setMenuVisible(false);
            showSuccessPopup();
          }}
        />

        <LoginPage
          visible={showLogin}
          onClose={() => setShowLogin(false)}
          onLoginSuccess={(user) => {
            setCurrentUser(user);
            setShowLogin(false);
            setMenuVisible(false);
            showSuccessPopup();
          }}
        />

        <Profile
          visible={showProfile}
          onClose={() => setShowProfile(false)}
        />
        {successVisible && (
          <Animated.View style={[styles.successPopup, { opacity: fadeAnim }]}>
            <Text style={styles.successText}>با موفقیت وارد شدید</Text>
          </Animated.View>
        )}
                {selectedPlaceDetails && (
            <PlaceDetails
              place={selectedPlaceDetails}
              onClose={() => setSelectedPlaceDetails(null)}
            />
          )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  stickyWhiteBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 60,
    backgroundColor: "#F5F7FA",
    zIndex: 9,
  },

  centerDotContainer: {
    position: "absolute",
    top: "50%",
    left: "50%",
    width: 70,
    height: 70 + DOT_SIZE + GAP,
    marginLeft: -35,
    marginTop: -(70 + DOT_SIZE + GAP) / 2,
    alignItems: "center",
    justifyContent: "flex-start",
  },

  centerDot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    backgroundColor: "#017dc3",
    borderRadius: DOT_SIZE / 2,
    borderWidth: 1.5,
    borderColor: "#F5F7FA",
    position: "absolute",
    bottom: 0,
  },

  centerPinWrapper: {
    position: "absolute",
    bottom: DOT_SIZE + GAP,
    width: 70,
    height: 70,
    shadowColor: "#1E293B",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },

  centerPin: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },

  centerPinTouchArea: {
    position: "absolute",
    bottom: 0,
    width: 70,
    height: 70 + DOT_SIZE + GAP,
  },

  backButton: {
    position: "absolute",
    bottom: 110,
    right: 20,
    padding: 7,
    backgroundColor: "#3062cdff",
    borderRadius: 8,
    elevation: 5,
    shadowColor: "#1E293B",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },

  popup: {
    backgroundColor: "#F5F7FA",
    padding: 12,
    borderRadius: 10,
    width: 220,
    alignItems: "center",
    shadowColor: "#1E293B",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },

  popupTitle: {
    fontWeight: "600",
    fontSize: 16,
    color: "#1E293B",
  },

  popupAddress: {
    fontSize: 13,
    marginTop: 4,
    color: "#475569",
  },

  successPopup: {
    position: "absolute",
    top: "85%",
    left: "12%",
    right: "12%",
    backgroundColor: "#22C55E",
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: "center",
    elevation: 6,
    zIndex: 999,
  },

  successText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },

  filterBar: {
    position: "absolute",
    top: 125,
    left: 0,
    right: 0,
    paddingHorizontal: 0,
    marginHorizontal: 0,
    zIndex: 1,
    alignItems: "flex-start",
  },
  filterButton: {
    backgroundColor: "#265aa7ff", 
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 14,
    marginRight: 8,
    shadowColor: "#FFFFFF", 
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    elevation: 2,
  },
  filterButtonActive: {
    backgroundColor: "#017dc3", 
  },

  filterText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
  },
  filterTextActive: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },

  noCategoryPopupContainer: {
    position: "absolute",
    top: 160,
    left: 20,
    right: 20,
    padding: 12,
    backgroundColor: "rgba(147, 197, 253, 0.8)",
    borderRadius: 15,
    alignItems: "center",
    zIndex: 20,
  },

  noCategoryPopupText: {
    color: "#1E293B",
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
  },
  floatingSignUpButton: {
      position: "absolute",
      top: "20%",
      left: -12,  
      backgroundColor: "#1171d1ff",
      paddingVertical: 7,
      paddingHorizontal: 16,
      borderRadius: 12,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 6,
      elevation: 8,
      zIndex: 1,
    },

    floatingSignUpText: {
      color: "#fff",
      fontSize: 14,
      fontWeight: "500",
      textAlign: "center",
    }

});

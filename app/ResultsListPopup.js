import React from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Modal,
  Pressable,
  Image,
  TouchableOpacity,
} from "react-native";

export default function ResultsListPopup({ results, visible, onClose, onSelect }) {
  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <View />
      </Pressable>

      <View style={styles.popupContainer}>
        <Text style={styles.popupTitle}>نتایج</Text>

        <FlatList
          data={results}
          keyExtractor={(item) => item.id.toString()}
          style={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.listItem}
              onPress={() => {
                onSelect?.(item); 
                onClose?.(); 
              }}
            >
              {item.image && (
                <Image
                  source={item.image}
                  style={styles.listItemImage}
                  resizeMode="cover"
                />
              )}
              <View style={styles.textContainer}>
                <Text style={styles.listItemTitle}>{item.name}</Text>
                {item.address && (
                  <Text style={styles.listItemSubtitle}>{item.address}</Text>
                )}
              </View>
            </TouchableOpacity>
          )}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  popupContainer: {
    position: "absolute",
    top: "20%",
    left: 20,
    right: 20,
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 15,
    maxHeight: "60%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 10,
  },
  popupTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    textAlign: "center",
  },
  list: {
    flexGrow: 0,
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: "#ddd",
  },
  listItemImage: {
    width: 120,
    height: 80, 
    borderRadius: 10,
  },
  textContainer: {
    flex: 1,
    marginLeft: 15,
    justifyContent: "center",
  },
  listItemTitle: {
    fontSize: 16,
    fontWeight: "bold",
  },
  listItemSubtitle: {
    fontSize: 13,
    color: "#555",
    marginTop: 4,
  },
});

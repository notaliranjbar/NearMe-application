📍 NearMe — React Native Location Finder App

NearMe is a modern React Native application that helps users quickly discover nearby places using an interactive map, smart suggestions, and a clean, minimal UI.
This project showcases skills in React Native, Expo, Maps, Animations, API integration, and mobile UI design.

📺 Demo Video

Watch the full demo of the NearMe app on YouTube:
👉 YouTube Demo Video

https://youtu.be/QL7D4mHEHRw

🚀 Features

🗺️ Interactive Map using Google Maps

📍 Real-time location detection

🔍 Search bar with smart filtering

⭐ Recommended places section

📌 Clickable map markers

📄 Place details popup with image, rating & description

🎨 Custom map styling (light mode)

🧭 Smooth animations for better UX

📱 Modern UI optimized for both Android & iOS

⚡ Fast and responsive, built with Expo


🛠️ Technologies Used
Framework	React Native (Expo)
Maps	react-native-maps
State Management	useState, useEffect, useRef
UI	Custom components, Animated API
Location	expo-location
Styling	StyleSheet + custom map style
📂 Project Structure
/nearme
│── assets/
│── components/
│   ├── PlaceInfoPopup.js
│   ├── SuggestPart.js
│── data/
│   ├── parkingLocations.js
│── services/
│   ├── nearestParking.js
│── Homepage.js
│── MapPage.js
│── App.js
│── package.json

⚙️ Installation & Setup
1️⃣ Clone the repo
git clone https://github.com/YOUR_USERNAME/nearme.git
cd nearme

2️⃣ Install dependencies
npm install

3️⃣ Start the app
expo start


Scan the QR code with your phone — app runs instantly.

🧩 Environment

Make sure to add your Google Maps API key inside app.json:

"android": {
  "config": {
    "googleMaps": {
      "apiKey": "YOUR_API_KEY"
    }
  }
},
"ios": {
  "config": {
    "googleMapsApiKey": "YOUR_API_KEY"
  }
}

🧠 What I Learned

This project helped me learn:

Implementing maps in React Native

Working with user location & permissions

Creating reusable UI components

Managing animations manually

Designing clean UI/UX

Handling data from custom APIs

💬 Contact

If you want to discuss or collaborate:
📧 ali.ranjbar@example.com
ali123ranjbar456@gmail.com
🐙 GitHub: https://github.com/notaliranjbar

⭐ Support

If you like this project, please star the repo to support it!

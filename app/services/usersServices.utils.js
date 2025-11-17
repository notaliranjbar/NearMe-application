import * as FileSystem from "expo-file-system/legacy";
import AsyncStorage from "@react-native-async-storage/async-storage";
import uuid from "react-native-uuid";

const fileUri = FileSystem.documentDirectory + "usersData.json";
const defaultAvatar = "../assets/defaultAvatar.png";

async function ensureFileExists() {
  try {
    const fileInfo = await FileSystem.getInfoAsync(fileUri);
    if (!fileInfo.exists) {
      await FileSystem.writeAsStringAsync(fileUri, JSON.stringify({ users: [] }));
    }
  } catch (error) {
    console.error("Error creating users file:", error);
    throw new Error("خطا در ایجاد فایل کاربران");
  }
}

export const saveCurrentUser = async (user) => {
  try {
    await AsyncStorage.setItem("currentUser", JSON.stringify(user));
  } catch (error) {
    console.error("Error saving current user:", error);
  }
};

export const getCurrentUser = async () => {
  try {
    const saved = await AsyncStorage.getItem("currentUser");
    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    console.error("Error loading current user:", error);
    return null;
  }
};

export const logout = async () => {
  try {
    await AsyncStorage.removeItem("currentUser");
  } catch (error) {
    console.error("Error removing current user:", error);
  }
};

export async function loadUsers() {
  await ensureFileExists();
  const data = await FileSystem.readAsStringAsync(fileUri);
  const parsed = JSON.parse(data);
  let users = parsed.users || [];

  let changed = false;
  users = users.map((u) => {
    if (!u.id) {
      changed = true;
      return { id: uuid.v4(), ...u };
    }
    return u;
  });

  if (changed) {
    await saveUsers(users);
  }

  return users;
}

async function saveUsers(users) {
  try {
    await FileSystem.writeAsStringAsync(fileUri, JSON.stringify({ users }));
  } catch (error) {
    console.error("Error saving users:", error);
    throw new Error("خطا در ذخیره اطلاعات کاربران");
  }
}

export async function signup(newUser) {
  const users = await loadUsers();

  const duplicate = users.find(
    (u) => u.username === newUser.username || u.phone === newUser.phone
  );

  if (duplicate) {
    if (duplicate.username === newUser.username) {
      throw new Error("این نام کاربری قبلاً استفاده شده است.");
    }
    if (duplicate.phone === newUser.phone) {
      throw new Error("این شماره تلفن قبلاً استفاده شده است.");
    }
  }

  const userWithId = {
    id: uuid.v4(),
    ...newUser,
    avatar: newUser.avatar || defaultAvatar,
  };

  users.push(userWithId);
  await saveUsers(users);
  await saveCurrentUser(userWithId);
  return userWithId;
}

export const login = async (identifier, password) => {
  const users = await loadUsers();
  const user = users.find(
    (u) =>
      (u.username === identifier || u.phone === identifier) &&
      u.password === password
  );

  if (!user) {
    throw new Error("نام کاربری یا رمز عبور اشتباه است");
  }

  await saveCurrentUser(user);
  return user;
};

export async function updateUserData(updatedUser) {
  const users = await loadUsers();

  const duplicate = users.find(
    (u) =>
      u.id !== updatedUser.id &&
      (u.username === updatedUser.username || u.phone === updatedUser.phone)
  );

  if (duplicate) {
    if (duplicate.username === updatedUser.username) {
      throw new Error("این نام کاربری قبلاً استفاده شده است.");
    }
    if (duplicate.phone === updatedUser.phone) {
      throw new Error("این شماره تلفن قبلاً استفاده شده است.");
    }
  }

  const index = users.findIndex((u) => u.id === updatedUser.id);

  if (index !== -1) {
    users[index] = { ...users[index], ...updatedUser };
  }

  await saveUsers(users);
  await saveCurrentUser(updatedUser);
}

export async function getAllUsers() {
  return await loadUsers();
}

export async function clearAllUsers() {
  await saveUsers([]);
}

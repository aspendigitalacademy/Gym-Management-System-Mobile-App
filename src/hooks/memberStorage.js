import AsyncStorage from "@react-native-async-storage/async-storage";

export const getStoredMember = async () => {
  const savedMember = await AsyncStorage.getItem("member");

  if (!savedMember) {
    return null;
  }

  return JSON.parse(savedMember);
};

export const saveMember = async (member) => {
  await AsyncStorage.setItem(
    "member",
    JSON.stringify(member)
  );
};

export const clearMember = async () => {
  await AsyncStorage.removeItem("member");
};
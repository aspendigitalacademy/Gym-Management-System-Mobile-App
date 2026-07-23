import API from './api';
import { Alert } from 'react-native';
import { getStoredMember } from './memberStorage';

export const checkMembership = async (navigation, screenName) => {
  try {
    const member = await getStoredMember();

    if (!member) {
      Alert.alert("Error", "User not found.");
      return;
    }

    const response = await API.get(`/membership/${member.user_id}/`);

    if (
      response.data.status === "Expired" ||
      response.data.status === "Inactive" ||
      response.data.status === "No Membership"
    ) {
      Alert.alert(
        "Membership Expired",
        "Please renew your membership to access this feature."
      );
      return;
    }

    navigation.navigate(screenName);

  } catch (error) {
    Alert.alert("Error", "Unable to verify membership.");
    console.log(error);
  }
};
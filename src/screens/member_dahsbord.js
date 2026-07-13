import React, {useState, useCallback} from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Image,
  StatusBar,
  ActivityIndicator,
  Alert,
} from "react-native";
import API from "../hooks/api";
import COLORS from "../constants";
import { useFocusEffect } from "@react-navigation/native";
import { getStoredMember } from "../hooks/memberStorage";


export default function MemberDashboard({ navigation }) {
 const [member, setMember] = useState(null);
  const [membership, setMembership] = useState(null);
  const [loading, setLoading] = useState(true);
   
  const fetchDashboard = async () => {
  try {
    setLoading(true);

    const savedMember = await getStoredMember();

    console.log("Saved member:", savedMember);

    

    
    const memberResponse = await API.get(
      `/members/${savedMember.user_id}/`
    );

    setMember(memberResponse.data);

    
    try {
      const membershipResponse = await API.get(
        "/membership/view/",
        {
          params: {
            user_id: savedMember.user_id,
          },
        }
      );

      console.log(
        "Membership response:",
        membershipResponse.data
      );

      setMembership(membershipResponse.data);
    } catch (membershipError) {
      console.log(
        "Membership error:",
        membershipError.response?.status,
        membershipError.response?.data
      );

      if (membershipError.response?.status === 404) {
        // New member has no membership
        setMembership(null);
      } else {
        throw membershipError;
      }
    }
  } catch (error) {
    console.log(
      "Dashboard error:",
      error.response?.data || error.message
    );

    Alert.alert(
      "Error",
      error.response?.data?.detail ||
        error.response?.data?.message ||
        "Unable to load dashboard"
    );
  } finally {
    setLoading(false);
  }
};  useFocusEffect(
    useCallback(() => {
      fetchDashboard();
    }, [])
  );

  if (loading) {
    return (
      <View>
        <ActivityIndicator size="large" color="#ff6600" />
      </View>
    );
  }
  
  return (
    <View style={styles.screen}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={COLORS.background}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.welcome}>Welcome back,</Text>
            <Text style={styles.memberName}>{member?.name || "Member"}</Text>
          </View>

          <Image
            source={{ uri: member?.profile_image }}
            style={styles.profileImage}
          />
        </View>

        {membership ? (
  <View style={styles.membershipCard}>
    <View>
      <Text style={styles.smallLabel}>
        CURRENT MEMBERSHIP
      </Text>

      <Text style={styles.planName}>
        {membership.plan || "No Plan"} Plan
      </Text>

      <Text style={styles.remainingText}>
        {membership.remaining_days ?? 0} days remaining
      </Text>
    </View>

    <Pressable
      style={styles.viewButton}
      onPress={() => navigation.navigate("Membership")}
    >
      <Text style={styles.viewButtonText}>View</Text>
    </Pressable>
  </View>
) : (
  <View style={styles.noMembershipCard}>
    <View style={styles.noMembershipContent}>
      <Text style={styles.smallLabel}>
        MEMBERSHIP REQUIRED
      </Text>

      <Text style={styles.noMembershipTitle}>
        No Active Plan
      </Text>

      <Text style={styles.noMembershipText}>
        Choose a membership plan to access attendance and workouts.
      </Text>
    </View>

    <Pressable
      style={styles.viewButton}
      onPress={() => navigation.navigate("Membership")}
    >
      <Text style={styles.viewButtonText}>Choose Plan</Text>
    </Pressable>
  </View>
)}

        <Text style={styles.sectionTitle}>Today's Summary</Text>

        <View style={styles.summaryGrid}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryIcon}>✓</Text>
            {/* <Text style={styles.summaryValue}>{member.attendance}</Text> */}
            <Text style={styles.summaryLabel}>Attendance</Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryIcon}>24</Text>
            <Text style={styles.summaryValue}>Days</Text>
            <Text style={styles.summaryLabel}>Plan Remaining</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Quick Actions</Text>

        <View style={styles.actionGrid}>
          <Pressable
            style={styles.actionCard}
            onPress={() => navigation.navigate("Attendance")}
          >
            <Text style={styles.actionIcon}>📅</Text>
            <Text style={styles.actionTitle}>Attendance</Text>
            <Text style={styles.actionText}>
              Check in and view history
            </Text>
          </Pressable>

          <Pressable
            style={styles.actionCard}
            onPress={() => navigation.navigate("Workout")}
          >
            <Text style={styles.actionIcon}>🏋️</Text>
            <Text style={styles.actionTitle}>Workout</Text>
            <Text style={styles.actionText}>
              View today's exercises
            </Text>
          </Pressable>

          <Pressable
            style={styles.actionCard}
            onPress={() => navigation.navigate("Membership")}
          >
            <Text style={styles.actionIcon}>💳</Text>
            <Text style={styles.actionTitle}>Membership</Text>
            <Text style={styles.actionText}>
              View plan and renew
            </Text>
          </Pressable>

          <Pressable
            style={styles.actionCard}
            onPress={() => navigation.navigate("Profile")}
          >
            <Text style={styles.actionIcon}>👤</Text>
            <Text style={styles.actionTitle}>Profile</Text>
            <Text style={styles.actionText}>
              View member details
            </Text>
          </Pressable>
        </View>

        <View style={styles.todayWorkout}>
          <View>
            <Text style={styles.smallLabel}>TODAY'S FITNESS MISSION</Text>
            <Text style={styles.workoutTitle}>Chest Day</Text>
            <Text style={styles.workoutText}>
              Bench press, chest fly and push-ups
            </Text>
          </View>

          <Pressable
            style={styles.startButton}
            onPress={() => navigation.navigate("Workout")}
          >
            <Text style={styles.startButtonText}>Start</Text>
          </Pressable>
        </View>
        
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    paddingHorizontal: 18,
    paddingTop: 60,
    paddingBottom: 40,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 28,
  },

  welcome: {
    color: COLORS.muted,
    fontSize: 13,
  },

  memberName: {
    color: COLORS.white,
    fontSize: 25,
    fontWeight: "800",
    marginTop: 4,
  },

  profileImage: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 2,
    borderColor: COLORS.orange,
  },

  membershipCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(255,102,0,0.35)",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 28,
  },

  smallLabel: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.2,
  },

  planName: {
    color: COLORS.orange,
    fontSize: 25,
    fontWeight: "800",
    marginTop: 8,
  },

  remainingText: {
    color: COLORS.white,
    fontSize: 13,
    marginTop: 6,
  },

  viewButton: {
    backgroundColor: COLORS.orange,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },

  viewButtonText: {
    color: "#090909",
    fontWeight: "800",
  },

  sectionTitle: {
    color: COLORS.white,
    fontSize: 21,
    fontWeight: "800",
    marginBottom: 16,
  },

  summaryGrid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 30,
  },

  summaryCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  summaryIcon: {
    color: COLORS.orange,
    fontSize: 24,
    fontWeight: "800",
  },

  summaryValue: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "700",
    marginTop: 12,
  },

  summaryLabel: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 5,
  },

  actionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 30,
  },

  actionCard: {
    width: "48%",
    backgroundColor: COLORS.card,
    borderRadius: 17,
    padding: 17,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  actionIcon: {
    fontSize: 25,
  },

  actionTitle: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "700",
    marginTop: 12,
  },

  actionText: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 6,
  },

  todayWorkout: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 20,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.orange,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  workoutTitle: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: "800",
    marginTop: 8,
  },

  workoutText: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 6,
    maxWidth: 210,
  },

  startButton: {
    backgroundColor: COLORS.orange,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 10,
  },

  startButtonText: {
    color: "#090909",
    fontWeight: "800",
  },
  noMembershipCard: {
  backgroundColor: COLORS.card,
  borderRadius: 20,
  padding: 20,
  borderWidth: 1,
  borderColor: COLORS.orange,
  marginBottom: 28,
},

noMembershipContent: {
  marginBottom: 18,
},

noMembershipTitle: {
  color: COLORS.orange,
  fontSize: 24,
  fontWeight: "800",
  marginTop: 8,
},

noMembershipText: {
  color: COLORS.muted,
  fontSize: 13,
  lineHeight: 20,
  marginTop: 7,
},
});
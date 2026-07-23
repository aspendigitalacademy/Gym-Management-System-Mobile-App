import React, {useState, useCallback}  from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Pressable,
  Alert,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import Ionicons from "@expo/vector-icons/Ionicons";
import COLORS from "../constants";


import API from "../hooks/api";

export default function TrainerMemberDetails({
  route,
  navigation,
}) {
  const { member } = route.params;
 const [workoutDay, setWorkoutDay] = useState("");
 const [workout, setWorkouts] =useState([]);   

  const formatDate = (dateString) => {
    if (!dateString) return "--";

    const onlyDate = dateString.split("T")[0];
    const [year, month, day] = onlyDate.split("-");

    return `${day}/${month}/${year}`;
  };

const fetchActivity = async () => {
  try {
    const response = await API.get(`/member-workout/${member.user_id}/`);
    setWorkouts(response.data.activities) 
    setWorkoutDay(response.data.workout_day);
   

  } catch (error) {
    console.log(error);
    
  }
 
};

useFocusEffect(
    useCallback(()=>{
fetchActivity();
}, [])
);

return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <Pressable
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons
              name="arrow-back"
              size={23}
              color={COLORS.white}
            />
          </Pressable>

          <Text style={styles.pageTitle}>
            Member Details
          </Text>

          <View style={styles.emptySpace} />
        </View>

        <View style={styles.profileCard}>
          {member.profile_image ? (
            <Image
              source={{ uri: member.profile_image }}
              style={styles.profileImage}
            />
          ) : (
            <View style={styles.profilePlaceholder}>
              <Text style={styles.profileInitial}>
                {member.name?.charAt(0) || "M"}
              </Text>
            </View>
          )}

          <Text style={styles.memberName}>
            {member.name}
          </Text>

          <Text style={styles.memberId}>
            Member ID: {member.user_id}
          </Text>

          <View
            style={[
              styles.statusBadge,
              member.status === "Active"
                ? styles.activeBadge
                : styles.inactiveBadge,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                member.status === "Active"
                  ? styles.activeText
                  : styles.inactiveText,
              ]}
            >
              {member.status}
            </Text>
          </View>
          </View>

        <Text style={styles.sectionTitle}>
          Personal Information
        </Text>

        <View style={styles.detailsCard}>
          <DetailRow
            icon="mail-outline"
            label="Email"
            value={member.email}
          />

          <DetailRow
            icon="call-outline"
            label="Phone"
            value={member.phone}
          />

          <DetailRow
            icon="calendar-outline"
            label="Date of Birth"
            value={formatDate(member.date_of_birth)}
          />

          <DetailRow
            icon="person-outline"
            label="Gender"
            value={member.gender}
          />

          <DetailRow
            icon="time-outline"
            label="Joined Date"
            value={formatDate(member.joined_date)}
            last
          />
        </View>

        <Text style={styles.sectionTitle}>
          Member Activity Information
        </Text>

        <View style={styles.memberCard}>
          <View style={styles.memberHeader}>
            <View>
              <Text style={styles.planName}>
                Today Activity
              </Text>
         
            </View>


          </View>

          <View style={styles.grid}>
            <InfoBox
              label="Today Workout Day"
              value={workoutDay || "Rest Day"}
            />

            <InfoBox
              label="How many exasrise Today"
              value={workout?.length || 0}
            />
  
          </View>
        </View>

<Text style={styles.sectionTitle}>
          Member Attendance
        </Text>

        <View style={styles.memberCard}>
          <View style={styles.memberHeader}>
            <View>
              
              <Text style={styles.planName}>
                Monthly Report
              </Text>
            </View>

            <Text
              style={[
                styles.paymentStatus,
                member?.status === "Active"
                  ? styles.paidText
                  : styles.unpaidText,
              ]}
            >
              {member?.status || "Inactive"}
            </Text>
          </View>

          <View style={styles.grid}>
            <InfoBox
              label="Present Days"
              value={member.present_days}
            />

            <InfoBox
              label="Absent Days"
              value={member?.absent_days}
            />

            <InfoBox
              label="Attendance %"
              value={ `${member?.attendance_percentage}%`}
            />

            <InfoBox
              label="	Current Streak"
              value={
                member?.current_streak
              }
            />
            </View>
        </View>

        <View style={styles.actionContainer}>
          <Pressable
            style={styles.primaryButton}
            onPress={() =>
              navigation.navigate(
                "AdminMemberAttendance",
                {
                  member,
                }
              )
            }
          >
            <Ionicons
              name="calendar"
              size={19}
              color="#090909"
            />

            <Text style={styles.primaryButtonText}>
              Attendance
            </Text>
          </Pressable>

          <Pressable
            style={styles.secondaryButton}
            onPress={() =>
              navigation.navigate(
                "assign",
                {
                  member,
                }
              )
            }
             >
            <Ionicons
              name="fitness-outline"
              size={19}
              color={COLORS.orange}
            />

            <Text style={styles.secondaryButtonText}>
              Assign Activity
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

function DetailRow({
  icon,
  label,
  value,
  last,
}) {
  return (
    <View
      style={[
        styles.detailRow,
        last && styles.lastRow,
      ]}
    >
      <View style={styles.detailIcon}>
        <Ionicons
          name={icon}
          size={20}
          color={COLORS.orange}
        />
      </View>

      <View style={styles.detailContent}>
        <Text style={styles.detailLabel}>
          {label}
        </Text>

        <Text style={styles.detailValue}>
          {value || "--"}
        </Text>
      </View>
    </View>
  );
}

function InfoBox({ label, value }) {
  return (
    <View style={styles.infoBox}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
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
    paddingTop: 50,
    paddingBottom: 110,
  },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },

  backButton: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: COLORS.card,
    justifyContent: "center",
    alignItems: "center",
  },

  pageTitle: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: "800",
  },

  emptySpace: {
    width: 43,
  },

  profileCard: {
    backgroundColor: COLORS.card,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(255,102,0,0.4)",
    padding: 24,
    alignItems: "center",
    marginBottom: 28,
  },

  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: COLORS.orange,
  },

  profilePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(255,102,0,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },

  profileInitial: {
    color: COLORS.orange,
    fontSize: 36,
    fontWeight: "800",
  },

  memberName: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: "800",
    marginTop: 15,
  },

  memberId: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 5,
  },

  statusBadge: {
    marginTop: 13,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 18,
  },

  activeBadge: {
    backgroundColor: "rgba(53,199,89,0.14)",
  },

  inactiveBadge: {
    backgroundColor: "rgba(255,68,68,0.14)",
  },

  statusText: {
    fontSize: 11,
    fontWeight: "800",
  },

  activeText: {
    color: "#35c759",
  },

  inactiveText: {
    color: "#ff4444",
  },

  sectionTitle: {
    color: COLORS.white,
    fontSize: 19,
    fontWeight: "800",
    marginBottom: 14,
  },

  detailsCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 16,
    marginBottom: 28,
  },

  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 73,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  lastRow: {
    borderBottomWidth: 0,
  },

  detailIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "rgba(255,102,0,0.12)",
    justifyContent: "center",
    alignItems: "center",
  },

  detailContent: {
    flex: 1,
    marginLeft: 13,
  },

  detailLabel: {
    color: COLORS.muted,
    fontSize: 11,
  },

  detailValue: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "700",
    marginTop: 4,
  },

  memberCard: {
    backgroundColor: COLORS.card,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
    marginBottom: 27,
  },

  memberHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  smallLabel: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2,
  },

  planName: {
    color: COLORS.orange,
    fontSize: 25,
    fontWeight: "800",
    marginTop: 7,
  },

  paymentStatus: {
    fontSize: 12,
    fontWeight: "800",
  },

  paidText: {
    color: "#35c759",
  },

  unpaidText: {
    color: "#ff4444",
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 20,
  },

  infoBox: {
    width: "48%",
    backgroundColor: "#1c1c1c",
    borderRadius: 13,
    padding: 14,
    marginBottom: 12,
  },

  infoLabel: {
    color: COLORS.muted,
    fontSize: 11,
  },

  infoValue: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "800",
    marginTop: 6,
  },

  actionContainer: {
    flexDirection: "row",
    gap: 11,
  },

  primaryButton: {
    flex: 1,
    height: 52,
    borderRadius: 13,
    backgroundColor: COLORS.orange,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },

  primaryButtonText: {
    color: "#090909",
    fontSize: 14,
    fontWeight: "800",
  },

  secondaryButton: {
    flex: 1,
    height: 52,
    borderRadius: 13,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.orange,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },

  secondaryButtonText: {
    color: COLORS.orange,
    fontSize: 14,
    fontWeight: "800",
  },
  memberActionContainer: {
    flexDirection: "row",
    gap: 11,
    top:15,
  },
  editButton:{
   flex: 1,
    height: 52,
    borderRadius: 13,
    backgroundColor: COLORS.orange,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8, 
  },
  deleteButton:{
    flex: 1,
    height: 52,
    borderRadius: 13,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.red,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  deleteButtonText:{
     color: COLORS.red,
    fontSize: 14,
    fontWeight: "800",
  }
});
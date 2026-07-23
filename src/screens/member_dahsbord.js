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
  TouchableOpacity
} from "react-native";
import API from "../hooks/api";
import COLORS from "../constants";
import { useFocusEffect } from "@react-navigation/native";
import { getStoredMember } from "../hooks/memberStorage";
import { checkMembership } from "../hooks/membership_protactor";


export default function MemberDashboard({ navigation }) {
 const today = new Date().toISOString().split("T")[0];
   const [membership, setMembership]=useState([]);
  const [loading, setLoading] = useState(true);
  const [member, setMember] = useState(null);
  const [dayReport, setDayReport]=useState([])
  const [workoutDay, setWorkoutDay] = useState(""); 
  const [workouts, setWorkouts] = useState(""); 
  const [selectedDate, setSelectedDate] = useState(new Date());
const [attendanceReport, setAttendanceReport] = useState([]);
const [weeklyData, setWeeklyData] = useState([]);
const [totalCheckins, setTotalCheckins] = useState(0);
const [avgAttendance, setAvgAttendance] = useState(0);
const monthTitle = selectedDate?.toLocaleDateString("en-US", {
  month: "long",
  year: "numeric",
}) || "";  
const fetchDayAttendance = async (userId) => {
  try {
    const response = await API.get(`/attendance/${userId}/?day=${today}`);
   const todayRecord = Array.isArray(response.data)
      ? response.data[0]
      : response.data;

    setDayReport(todayRecord || null);
  } catch (error) {
    console.log(
      "Attendance error:",
      error.response?.data || error.message
    );

    setDayReport(null);
  }
};
const fetchMembership = async (userId) => {
  try {
    const response = await API.get(
      `/membership/${userId}/`
    );
    
    const oneMember = Array.isArray(response.data)
      ? response.data[0]
      : response.data;

    setMembership(oneMember || null);
  } catch (error) {
   console.log(
      "Membership error:",
      error.response?.data || error.message
    );

    setMembership(null);
  }
};
const fetchActivity = async (userId) => {
  try {
    const response = await API.get(`/member-workout/${userId}/`);
    setWorkouts(response.data.activities) 
    setWorkoutDay(response.data.workout_day);
   

  } catch (error) {
    console.log(error);
    
  }
 
};



 useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadMember = async () => {
        try {
          const storedMember = await getStoredMember();
          if (isActive) {
            setMember(storedMember);
          }await fetchDayAttendance(storedMember.user_id);
          await fetchMembership(storedMember.user_id);
          await fetchActivity(storedMember.user_id);
          fetchAttendanceReport()
        }
        catch (error) {
        console.log(
          "Load error:",
          error.response?.status,
          error.response?.data || error.message
        );

        if (isActive) {
          Alert.alert(
            "Error",
            error.response?.data?.message ||
              error.response?.data?.detail ||
              error.message ||
              "Unable to load details"
          );
        }
        } finally {
          if (isActive) {
            setLoading(false);
          }
        }
      };

      loadMember();

      return () => {
        isActive = false;
      };
    }, [today, selectedDate])
  );
  const fetchAttendanceReport = async () => {
  try {
    const member = await getStoredMember();

    if (!member?.user_id) {
      console.log("Member ID not found");
      return;
    }

    const response = await API.get(
      `/attendance/${member.user_id}/`
    );

    const selectedMonth = selectedDate.getMonth();
    const selectedYear = selectedDate.getFullYear();

    const selectedMonthData = response.data.filter((item) => {
      const itemDate = new Date(`${item.date}T00:00:00`);

      return (
        itemDate.getMonth() === selectedMonth &&
        itemDate.getFullYear() === selectedYear
      );
    });

    setAttendanceReport(selectedMonthData);

    const presentDays = selectedMonthData.filter(
      (item) => item.status === "Present"
    ).length;

    setTotalCheckins(presentDays);

    const today = new Date();

    const isCurrentMonth =
      selectedMonth === today.getMonth() &&
      selectedYear === today.getFullYear();

    const daysInMonth = new Date(
      selectedYear,
      selectedMonth + 1,
      0
    ).getDate();

    const totalCalculatedDays = isCurrentMonth
      ? today.getDate()
      : daysInMonth;

    const percentage =
      totalCalculatedDays > 0
        ? (presentDays / totalCalculatedDays) * 100
        : 0;

    setAvgAttendance(percentage.toFixed(1));

    const weeks = [0, 0, 0, 0, 0];

    selectedMonthData.forEach((item) => {
      if (item.status !== "Present") return;

      const day = new Date(`${item.date}T00:00:00`).getDate();

      if (day <= 7) {
        weeks[0]++;
      } else if (day <= 14) {
        weeks[1]++;
      } else if (day <= 21) {
        weeks[2]++;
      } else if (day <= 28) {
        weeks[3]++;
      } else {
        weeks[4]++;
      }
    });

    setWeeklyData([
      { label: "Week 1", value: weeks[0], total: 7 },
      { label: "Week 2", value: weeks[1], total: 7 },
      { label: "Week 3", value: weeks[2], total: 7 },
      { label: "Week 4", value: weeks[3], total: 7 },
      {
        label: "Week 5",
        value: weeks[4],
        total: Math.max(daysInMonth - 28, 0),
      },
    ]);
  } catch (error) {
    console.log(
      "Attendance report error:",
      error.response?.data || error.message
    );
  }
};
  const handlePreviousMonth = () => {
  setSelectedDate(prev => {
    const date = new Date(prev);
    date.setMonth(date.getMonth() - 1);
    return date;
  });
};
const handleNextMonth = () => {
  const today = new Date();

  setSelectedDate((prev) => {
    const next = new Date(prev);
    next.setMonth(next.getMonth() + 1);

    
    if (
      next.getFullYear() > today.getFullYear() ||
      (next.getFullYear() === today.getFullYear() &&
        next.getMonth() > today.getMonth())
    ) {
      return prev;
    }

    return next;
  });
};
    if (loading) {
    return (
      <View style={{
        flex: 1,
        backgroundColor: COLORS.background,
        justifyContent: "center",
        alignItems: "center",
      }}>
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
            <Text style={styles.summaryIcon}>{dayReport?.status ==="Present" ? "✓" : "❌"}</Text>
            <Text style={styles.summaryValue}>{dayReport?.status || "Absent"}</Text>
            <Text style={styles.summaryLabel}>Attendance</Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryIcon}>{membership.remaining_days}</Text>
            <Text style={styles.summaryValue}>Days</Text>
            <Text style={styles.summaryLabel}>Plan Remaining</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Quick Actions</Text>

        <View style={styles.actionGrid}>
          <Pressable
            style={styles.actionCard}
            onPress={() => checkMembership(navigation, "Attendance")}
          >
            <Text style={styles.actionIcon}>📅</Text>
            <Text style={styles.actionTitle}>Attendance</Text>
            <Text style={styles.actionText}>
              Check in and view history
            </Text>
          </Pressable>

          <Pressable
            style={styles.actionCard}
            onPress={() => checkMembership(navigation, "Workout")}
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
        <View style={styles.analyticsCard}>
  <Text style={styles.analyticsTitle}>
    Attendance Analytics
  </Text>

  <View style={styles.monthNavigation}>
    <TouchableOpacity
      style={styles.monthButton}
      onPress={handlePreviousMonth}
    >
      <Text style={styles.monthButtonText}>‹</Text>
    </TouchableOpacity>

    <Text style={styles.monthTitle}>{monthTitle}</Text>

    <TouchableOpacity
      style={styles.monthButton}
      onPress={handleNextMonth}
    >
      <Text style={styles.monthButtonText}>›</Text>
    </TouchableOpacity>
  </View>

  <View style={styles.weekList}>
    {weeklyData.map((week) => {
      const progress =
        week.total > 0
          ? Math.min((week.value / week.total) * 100, 100)
          : 0;

      return (
        <View key={week.label} style={styles.weekRow}>
          <Text style={styles.weekLabel}>
            {week.label}
          </Text>

          <View style={styles.weekBarBackground}>
            <View
              style={[
                styles.weekBarFill,
                { width: `${progress}%` },
              ]}
            />
          </View>

          <Text style={styles.weekValue}>
            {week.value}/{week.total}
          </Text>
        </View>
      );
    })}
  </View>

  <View style={styles.overallSection}>
    <Text style={styles.overallLabel}>
      Overall Attendance
    </Text>

    <Text style={styles.overallValue}>
      {avgAttendance}%
    </Text>

    <View style={styles.overallBarBackground}>
      <View
        style={[
          styles.overallBarFill,
          {
            width: `${Math.min(
              Number(avgAttendance),
              100
            )}%`,
          },
        ]}
      />
    </View>

    <Text style={styles.presentText}>
      Present: {totalCheckins} days
    </Text>
  </View>
</View>
        <View style={styles.todayWorkout}>
          <View>
            <Text style={styles.smallLabel}>TODAY'S FITNESS MISSION</Text>
            <Text style={styles.workoutTitle}>{workoutDay || "Rest Day"}</Text>
            {workouts.length > 0 ? (workouts.map((exercise, index) => (
            <Text key={index} style={styles.workoutText}>
              {exercise.exercise_name}
            </Text>))):(<Text style={styles.workoutText}>Take Rest</Text>)}
          </View>

          <Pressable
            style={styles.startButton}
            onPress={() => checkMembership(navigation, "Workout")}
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
    paddingBottom: 110,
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
analyticsCard: {
  backgroundColor:COLORS.card,
  borderRadius: 20,
  padding: 20,
  marginHorizontal: 16,
  marginTop: 10,
  marginBottom: 20,
  borderWidth: 1,
  borderColor: "rgba(255, 102, 0, 0.3)",
},

analyticsTitle: {
  color: COLORS.orange,
  fontSize: 20,
  fontWeight: "800",
  marginBottom: 20,
},

monthNavigation: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 24,
},

monthButton: {
  width: 42,
  height: 42,
  borderRadius: 21,
  backgroundColor: "#2A2A2A",
  justifyContent: "center",
  alignItems: "center",
},

monthButtonText: {
  color: "#FF6600",
  fontSize: 28,
  fontWeight: "700",
  lineHeight: 30,
},

monthTitle: {
  color: "#FFFFFF",
  fontSize: 17,
  fontWeight: "700",
},

weekList: {
  gap: 16,
},

weekRow: {
  flexDirection: "row",
  alignItems: "center",
},

weekLabel: {
  width: 58,
  color: "#D1D1D1",
  fontSize: 13,
  fontWeight: "600",
},

weekBarBackground: {
  flex: 1,
  height: 10,
  borderRadius: 10,
  backgroundColor: "#303030",
  overflow: "hidden",
  marginHorizontal: 10,
},

weekBarFill: {
  height: "100%",
  borderRadius: 10,
  backgroundColor: "#FF6600",
},

weekValue: {
  width: 42,
  textAlign: "right",
  color: "#FFFFFF",
  fontSize: 13,
  fontWeight: "700",
},

overallSection: {
  marginTop: 28,
  paddingTop: 20,
  borderTopWidth: 1,
  borderTopColor: "#303030",
},

overallLabel: {
  color: "#B5B5B5",
  fontSize: 14,
},

overallValue: {
  color: "#FF6600",
  fontSize: 30,
  fontWeight: "800",
  marginTop: 5,
},

overallBarBackground: {
  height: 12,
  backgroundColor: "#303030",
  borderRadius: 10,
  overflow: "hidden",
  marginTop: 12,
},

overallBarFill: {
  height: "100%",
  borderRadius: 10,
  backgroundColor: "#FF6600",
},

presentText: {
  color: "#D1D1D1",
  fontSize: 13,
  marginTop: 12,
},
});

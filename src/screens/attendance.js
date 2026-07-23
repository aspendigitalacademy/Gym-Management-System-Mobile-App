import React, {useState, useCallback, useEffect} from "react";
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
import COLORS from "../constants";
import { useFocusEffect } from "@react-navigation/native";
import { getStoredMember } from "../hooks/memberStorage";
import API from "../hooks/api";


export default function AttendanceScreen({ navigation }) {
   const [loading, setLoading] = useState(true);
  const [member, setMember] = useState(null);
const [checkInTime, setCheckInTime] = useState(null);
  const [checkOutTime, setCheckOutTime] = useState(null);
  const [attendanceReport, setAttendanceReport] = useState([]);
const [totalCheckins, setTotalCheckins] = useState(0);
const [avgAttendance, setAvgAttendance] = useState(0);
const [totalAbsent, setTotalAbsent] = useState(0);
const [dayReport, setDayReport] = useState([]);
const formatDate = (dateString) => {
  if (!dateString) return "";

  const [year, month, day] = dateString.split("-");

  return `${day}/${month}/${year}`;
};

  const fetchAttendanceReport = async (userId) => {
  try {
    const currentDate = new Date();

    const response = await API.get(
      `/attendance/${userId}/`
    );

    const currentMonthData = response.data.filter((item) => {
      const itemDate = new Date(item.date);

      return (
        itemDate.getMonth() === currentDate.getMonth() &&
        itemDate.getFullYear() === currentDate.getFullYear()
      );
    });

    setAttendanceReport(currentMonthData);

    const presentDays = currentMonthData.filter(
      (item) => item.status === "Present"
    ).length;

    const totalDays = currentDate.getDate();

    const absentDays = totalDays - presentDays;

    setTotalCheckins(presentDays);
    setTotalAbsent(absentDays);

    setAvgAttendance(
      totalDays > 0
        ? ((presentDays / totalDays) * 100).toFixed(1)
        : "0"
    );

  } catch (error) {
    console.log(error.response?.data || error.message);
  }
};
const fetchTodayAttendance = async (userId) => {
  try {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    const formattedDate = `${year}-${month}-${day}`;

    const response = await API.get(`/attendance/${userId}/`, {
      params: {
        day: formattedDate,
      },
    });

    console.log("Today attendance:", response.data);

    const record = Array.isArray(response.data)
      ? response.data[0]
      : response.data;

    if (record) {
      setDayReport(record);
      setCheckInTime(record.check_in || null);
      setCheckOutTime(record.check_out || null);
    } else {
      setDayReport(null);
      setCheckInTime(null);
      setCheckOutTime(null);
    }
  } catch (error) {
    console.log(
      "Today attendance fetch error:",
      error.response?.data || error.message
    );

    setDayReport(null);
    setCheckInTime(null);
    setCheckOutTime(null);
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
          }await fetchAttendanceReport(storedMember.user_id);
            await fetchTodayAttendance(storedMember.user_id)
        } catch (error) {
          if (isActive) {
            Alert.alert("Error", "Unable to load member details.");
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
    }, [])
  );
  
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
  
 const today = new Date().toISOString().split("T")[0];

  

  const formatTime = (date) => {
    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const handleAttendance = async () => {
  if (!member?.user_id) {
    Alert.alert("Error", "Member ID not found");
    return;
  }

  try {

    if (!checkInTime) {
      const response = await API.post("/attendance/checkin/", {
        user_id: member.user_id,
      });

      const newCheckIn = response.data.check_in;

      setCheckInTime(newCheckIn);
      setDayReport(response.data);

      Alert.alert(
        "Check-in successful"
        
      );

      return;
    }

    if (!checkOutTime) {
      const response = await API.post("/attendance/checkout/", {
        user_id: member.user_id,
      });

      const newCheckOut = response.data.check_out;

      setCheckOutTime(newCheckOut);
      setDayReport(response.data);

      Alert.alert(
        "Check-out successful"
        
      );

      return;
    }

    Alert.alert(
      "Attendance completed",
      "You have already completed today's attendance."
    );
  } catch (error) {
    console.log(
      "Attendance API error:",
      error.response?.data || error.message
    );

    Alert.alert(
      "Attendance failed",
      error.response?.data?.message ||
        error.response?.data?.detail ||
        "Unable to update attendance"
    );

    // Refresh from Django after any API error
    await fetchTodayAttendance(member.user_id);
  }
};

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
        <View style={styles.memberHeader}>
          <View>
            <Text style={styles.welcome}>Welcome back,</Text>
            <Text style={styles.memberName}>{member.name}</Text>
          </View>

          <Image
            source={{ uri: member.profile_image }}
            style={styles.profileImage}
          />
        </View>
        <View style={styles.header}>
          <Text style={styles.title}>Attendance</Text>
          <Text style={styles.subtitle}>
            Mark and review your daily gym attendance.
          </Text>
        </View>

        <View style={styles.todayCard}>
          <Text style={styles.smallLabel}>TODAY</Text>
          <Text style={styles.dateText}>{formatDate(today)}</Text>

          <View style={styles.timeRow}>
            <View style={styles.timeBox}>
              <Text style={styles.timeLabel}>Check In</Text>
              <Text style={styles.timeValue}>
                {checkInTime?.split(".")[0] || "--"}
              </Text>
            </View>

            <View style={styles.timeBox}>
              <Text style={styles.timeLabel}>Check Out</Text>
              <Text style={styles.timeValue}>
                {checkOutTime?.split(".")[0] || "--"}
              </Text>
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.attendanceButton,
              pressed && styles.buttonPressed,
              checkInTime &&
                checkOutTime &&
                styles.completedButton,
            ]}
            onPress={handleAttendance}
          >
            <Text style={styles.attendanceButtonText}>
              {!checkInTime
                ? "Mark Check In"
                : !checkOutTime
                ? "Mark Check Out"
                : "Attendance Completed"}
            </Text>
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>Monthly Summary</Text>

        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{totalCheckins}</Text>
            <Text style={styles.summaryLabel}>Present Days</Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{totalAbsent}</Text>
            <Text style={styles.summaryLabel}>Absent Days</Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{avgAttendance}%</Text>
            <Text style={styles.summaryLabel}>Attendance</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Attendance History</Text>

        {attendanceReport.map((item, index) => (
          <View style={styles.historyCard} key={index}>
            <View>
              <Text style={styles.historyDate}>{formatDate(item.date)}</Text>

              <Text style={styles.historyTime}>
                In: {item.check_in?.split(".")[0] || "--"}   Out: {item.check_out?.split(".")[0] || "--"} Total hour : {item.total_hours?.split(":").slice(0, 2).join(":") || "00:00"}
              </Text>
            </View>

            <View
              style={[
                styles.statusBadge,
                item.status === "Present"
                  ? styles.presentBadge
                  : styles.absentBadge,
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  item.status === "Present"
                    ? styles.presentText
                    : styles.absentText,
                ]}
              >
                {item.status}
              </Text>
            </View>
          </View>
        ))}
            </ScrollView>
  </View>)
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

  memberHeader: {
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

  header: {
    marginBottom: 25,
  },

  title: {
    color: COLORS.white,
    fontSize: 30,
    fontWeight: "800",
  },

  subtitle: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 7,
  },

  todayCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(255,102,0,0.35)",
    marginBottom: 30,
  },

  smallLabel: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.2,
  },

  dateText: {
    color: COLORS.orange,
    fontSize: 25,
    fontWeight: "800",
    marginTop: 8,
  },

  timeRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 22,
  },

  timeBox: {
    flex: 1,
    backgroundColor: "#1b1b1b",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  timeLabel: {
    color: COLORS.muted,
    fontSize: 12,
  },

  timeValue: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "700",
    marginTop: 8,
  },

  attendanceButton: {
    width: "100%",
    height: 54,
    backgroundColor: COLORS.orange,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },

  completedButton: {
    backgroundColor: COLORS.green,
  },

  attendanceButtonText: {
    color: "#090909",
    fontSize: 16,
    fontWeight: "800",
  },

  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },

  sectionTitle: {
    color: COLORS.white,
    fontSize: 21,
    fontWeight: "800",
    marginBottom: 15,
  },

  summaryRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 30,
  },

  summaryCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 15,
    paddingVertical: 18,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  summaryValue: {
    color: COLORS.orange,
    fontSize: 23,
    fontWeight: "800",
    textAlign: "center",
  },

  summaryLabel: {
    color: COLORS.muted,
    fontSize: 11,
    textAlign: "center",
    marginTop: 6,
  },

  historyCard: {
    backgroundColor: COLORS.card,
    borderRadius: 15,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  historyDate: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "700",
  },

  historyTime: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 7,
  },

  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },

  presentBadge: {
    backgroundColor: "rgba(53,199,89,0.15)",
  },

  absentBadge: {
    backgroundColor: "rgba(255,68,68,0.15)",
  },

  statusText: {
    fontSize: 12,
    fontWeight: "700",
  },

  presentText: {
    color: COLORS.green,
  },

  absentText: {
    color: COLORS.red,
  },
});

import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Image,
  StatusBar,
  Alert,
} from "react-native";
import COLORS from "../constants";


export default function AttendanceScreen() {
    const member = {
    name: "Jasim R",
    userId: "4545",
    plan: "Premium",
    remainingDays: 24,
    attendance: "Present",
    profileImage:
      "https://res.cloudinary.com/vdbgtmdn/image/upload/v1/media/members/image1_awbei9",
  };
  const [checkInTime, setCheckInTime] = useState(null);
  const [checkOutTime, setCheckOutTime] = useState(null);

  const today = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  const attendanceHistory = [
    {
      id: 1,
      date: "12/07/2026",
      checkIn: "08:30 AM",
      checkOut: "10:00 AM",
      status: "Present",
    },
    {
      id: 2,
      date: "11/07/2026",
      checkIn: "09:00 AM",
      checkOut: "10:15 AM",
      status: "Present",
    },
    {
      id: 3,
      date: "10/07/2026",
      checkIn: "--",
      checkOut: "--",
      status: "Absent",
    },
  ];

  const formatTime = (date) => {
    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const handleAttendance = () => {
    const currentTime = formatTime(new Date());

    if (!checkInTime) {
      setCheckInTime(currentTime);
      Alert.alert("Success", `Check-in marked at ${currentTime}`);
      return;
    }

    if (!checkOutTime) {
      setCheckOutTime(currentTime);
      Alert.alert("Success", `Check-out marked at ${currentTime}`);
      return;
    }

    Alert.alert(
      "Attendance completed",
      "You have already marked check-in and check-out for today."
    );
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
            source={{ uri: member.profileImage }}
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
          <Text style={styles.dateText}>{today}</Text>

          <View style={styles.timeRow}>
            <View style={styles.timeBox}>
              <Text style={styles.timeLabel}>Check In</Text>
              <Text style={styles.timeValue}>
                {checkInTime || "--"}
              </Text>
            </View>

            <View style={styles.timeBox}>
              <Text style={styles.timeLabel}>Check Out</Text>
              <Text style={styles.timeValue}>
                {checkOutTime || "--"}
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
            <Text style={styles.summaryValue}>22</Text>
            <Text style={styles.summaryLabel}>Present Days</Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>4</Text>
            <Text style={styles.summaryLabel}>Absent Days</Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>84%</Text>
            <Text style={styles.summaryLabel}>Attendance</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Attendance History</Text>

        {attendanceHistory.map((item) => (
          <View style={styles.historyCard} key={item.id}>
            <View>
              <Text style={styles.historyDate}>{item.date}</Text>

              <Text style={styles.historyTime}>
                In: {item.checkIn}   Out: {item.checkOut} Total hour :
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

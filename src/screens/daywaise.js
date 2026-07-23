import React, {useCallback, useState} from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Pressable,
  Alert,
  TouchableOpacity,
  
} from "react-native";

import Ionicons from "@expo/vector-icons/Ionicons";
import COLORS from "../constants";
import API from "../hooks/api";
import { useFocusEffect } from "@react-navigation/native";

export default function AdminMemberAttendance({
  route,
  navigation,
}) {
  const { member } = route.params;
const [attendanceReport, setAttendanceReport]=useState([])
  const [selectedDate, setSelectedDate] = useState(new Date());

const [weeklyData, setWeeklyData] = useState([]);
const [totalCheckins, setTotalCheckins] = useState(0);
const [avgAttendance, setAvgAttendance] = useState(0);
const monthTitle = selectedDate?.toLocaleDateString("en-US", {
  month: "long",
  year: "numeric",
}) || "";

  const formatDate = (dateString) => {
    if (!dateString) return "--";

    const onlyDate = dateString.split("T")[0];
    const [year, month, day] = onlyDate.split("-");

    return `${day}/${month}/${year}`;
  };

const fetchAttendanceWeekReport = async () => {
  try {
    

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

// const fetchAttendanceReport = async () => {
//   try {
//     const currentDate = new Date();

//     const response = await API.get(
//       `/attendance/${member.user_id}/`
//     );

//     const currentMonthData = response.data.filter((item) => {
//       const itemDate = new Date(item.date);

//       return (
//         itemDate.getMonth() === currentDate.getMonth() &&
//         itemDate.getFullYear() === currentDate.getFullYear()
//       );
//     });

//     setAttendanceReport(currentMonthData);
//   } catch (error) {
//     console.log(error.response?.data || error.message);
//   }
// };

useFocusEffect(
    useCallback(() =>{
        fetchAttendanceWeekReport();
    }, [selectedDate])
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
            Attendance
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
        
            <Text style={styles.presentTextBox}>
              Present: {totalCheckins} days
            </Text>
          </View>
        </View>
 <Text style={styles.sectionTitle}>
          Day Waise Attendance
        </Text>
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
</View>
)}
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
    marginTop: 20,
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

presentTextBox: {
  color: "#D1D1D1",
  fontSize: 13,
  marginTop: 12,
},

})
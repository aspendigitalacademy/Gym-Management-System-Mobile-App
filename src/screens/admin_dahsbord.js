import React, {
  useCallback,
  useMemo,
  useState,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Image,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as FileSystem from "expo-file-system/legacy";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import API from "../hooks/api";
import COLORS from "../constants";
import { Buffer } from "buffer";

const FILTERS = [
  "All",
  "Active",
  "Inactive",
  "Paid",
  "Expired",
];

export default function AdminMembers({ navigation }) {
   const insets = useSafeAreaInsets();
  const [members, setMembers] = useState([]);
  
  const [attendance, setAttendance] = useState([]);
  
  const [search, setSearch] = useState("");
  const [selectedFilter, setSelectedFilter] =
    useState("All");
  const [loading, setLoading] = useState(true);

 
  const fetchMembers = async () => {
  try {
    const memberRes = await API.get("/members/");
    const reportRes = await API.get("/monthly/");
    const feesRes = await API.get(`/membership/view/`);

    const mergedData = memberRes.data.map(
      (member) => {

        const report = reportRes.data.find(
          (r) => r.user_id === member.user_id
        );
        const fees=feesRes.data.find(
    (r) => r.member_name === member.name
  );

        return {
          ...member,
          status: report?.status || "Inactive",
          plan: fees?.plan || "No plans",
          feesstatus: fees?.status || "Expired",
          amount:fees?.amount || 0,
          remaining_days:fees?.remaining_days ||0,
          expiry_date:fees?.expiry_date|| "--",
          payment_date:fees?.payment_date || "--",
          method:fees?.payment_mode || "--",
          payment_id:fees?.payment_id || "--",
          present_days:report?.present_days || 0,
          absent_days:report?.absent_days || 0,
          attendance_percentage:report?.attendance_percentage || 0,
          current_streak:report?.current_streak || 0,
        };
      }
    );

    setMembers(mergedData);
    

  } catch (error) {
    console.log(error);
  } finally {
    setLoading(false);
  }
};


const fetchAttendance = async () => {
  try {
    const response = await API.get(
      "/attendance/"
    );

    setAttendance(response.data);

  } catch (error) {
    console.log(error);
  }
};

  useFocusEffect(
    useCallback(() => {
      fetchMembers();
      fetchAttendance();
    }, [])
  );
  const today = new Date()
  .toISOString()
  .split("T")[0];

const presentToday = attendance.filter(
  (item) => item.date === today
).length;

const totalActiveMembers =
  members.filter(
    (member) => member.status === "Active"
  ).length;
  const duePayments = members.filter(
  (item) =>
    item.feesstatus === "Inactive" ||
    item.feesstatus === "Expired" ||
    item.plan === "No Plan"
);
const total_collected = members.reduce(
  (total, item) => total + Number(item.amount),
  0
)
const total_admission_amount = members.reduce(
  (total, item) => total + Number(item.admission_amount),
  0
)
const stats = [
    {
      id: 1,
      title: "Total Members",
      value: members.length,
      icon: "people-outline",
    },
    {
      id: 2,
      title: "Active Plans",
      value: totalActiveMembers,
      icon: "card-outline",
    },
    {
      id: 3,
      title: "Today Present",
      value: presentToday,
      icon: "checkmark-circle-outline",
    },
    {
      id: 4,
      title: "Due payment",
      value: duePayments.length,
      icon: "alert-circle-outline",
    },
    {
      id: 5,
      title: "Total Collected",
      value: total_collected,
      icon: "cash-outline",
    },
    {
      id: 6,
      title: "Total Admission Amount",
      value: total_admission_amount,
      icon: "cash-outline",
    },

  ];

 const exportMemberFeeReport = async () => {
  try {
    const excelUrl =
      `${API.defaults.baseURL}/payment/export-member-fees/`;

    const fileName =
      `Member_Fee_Report_${Date.now()}.xlsx`;

    const mimeType =
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

    
    const temporaryUri =
      FileSystem.cacheDirectory + fileName;

    const downloadResult =
      await FileSystem.downloadAsync(
        excelUrl,
        temporaryUri
      );

    

    if (downloadResult.status !== 200) {
      throw new Error(
        `Download failed with status ${downloadResult.status}`
      );
    }

    
    if (Platform.OS === "android") {
      const permission =
        await FileSystem.StorageAccessFramework
          .requestDirectoryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Download cancelled",
          "Please select the Downloads folder to save the Excel report."
        );
        return;
      }

      
      const excelBase64 =
        await FileSystem.readAsStringAsync(
          downloadResult.uri,
          {
            encoding:
              FileSystem.EncodingType.Base64,
          }
        );

      
      const savedFileUri =
        await FileSystem.StorageAccessFramework
          .createFileAsync(
            permission.directoryUri,
            fileName,
            mimeType
          );

      
      await FileSystem.writeAsStringAsync(
        savedFileUri,
        excelBase64,
        {
          encoding:
            FileSystem.EncodingType.Base64,
        }
      );

      Alert.alert(
        "Excel downloaded",
        `${fileName} was saved successfully.`
      );

      
      return;
    }

    // iPhone: saved inside app document storage
    const iosFileUri =
      FileSystem.documentDirectory + fileName;

    await FileSystem.copyAsync({
      from: downloadResult.uri,
      to: iosFileUri,
    });

    Alert.alert(
      "Excel downloaded",
      `Report saved successfully.\n${iosFileUri}`
    );
  } catch (error) {
    console.log(
      "Excel download error:",
      error?.response?.data ||
        error?.message ||
        error
    );

    Alert.alert(
      "Download failed",
      error?.message ||
        "Unable to download the member fee report."
    );
  }
};
  const filteredMembers = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return members.filter((member) => {
      const matchesSearch =
        member.name
          ?.toLowerCase()
          .includes(searchValue) ||
        String(member.user_id)
          .toLowerCase()
          .includes(searchValue) ||
        member.phone
          ?.toLowerCase()
          .includes(searchValue);

      let matchesFilter = true;

      if (selectedFilter === "Active") {
        matchesFilter =
          member.status === "Active";
      }

      if (selectedFilter === "Inactive") {
        matchesFilter =
          member.status === "Inactive";
      }

      if (selectedFilter === "Paid") {
        matchesFilter =
          member.feesstatus === "Paid";
      }

      if (selectedFilter === "Expired") {
        matchesFilter =
          member.feesstatus === "Expired";
      }

      return matchesSearch && matchesFilter;
    });
  }, [members, search, selectedFilter]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color={COLORS.orange}
        />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <Pressable
            style={styles.backButton}
            onPress={() => navigation.navigate("Login")}
          >
            <Ionicons
              name="arrow-back"
              size={23}
              color={COLORS.white}
            />
          </Pressable>

          <Text style={styles.pageTitle}>
            MEMBER MANAGEMENT
          </Text>

          <View style={styles.emptySpace} />
        </View>
        <View style={styles.header}>
          <View>
             <Text style={styles.pageTitle}>
              Gym Members
            </Text>

            <Text style={styles.subtitle}>
              Search, filter and manage registered members.
            </Text>
          </View>

          <View style={styles.totalBox}>
            <Text style={styles.totalValue}>
              {members?.length || 0 }
            </Text>

            <Text style={styles.totalLabel}>
              Members
            </Text>
          </View>
        </View>
        <Text style={styles.sectionTitle}>
          Dashboard Overview
        </Text>

        <View style={styles.statsGrid}>
          {stats.map((item) => (
            <View key={item.id} style={styles.statCard}>
              <View style={styles.statIconBox}>
                <Ionicons
                  name={item.icon}
                  size={24}
                  color={COLORS.orange}
                />
              </View>

              <Text style={styles.statValue}>
                {item?.value || 0}
              </Text>

              <Text style={styles.statTitle}>
                {item.title}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.searchBox}>
          <Ionicons
            name="search-outline"
            size={21}
            color={COLORS.muted}
          />

          <TextInput
            style={styles.searchInput}
            placeholder="Search name, ID or phone"
            placeholderTextColor={COLORS.muted}
            value={search}
            onChangeText={setSearch}
          />

          {search !== "" && (
            <Pressable onPress={() => setSearch("")}>
              <Ionicons
                name="close-circle"
                size={21}
                color={COLORS.muted}
              />
            </Pressable>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContainer}
        >
          {FILTERS.map((filter) => {
            const selected =
              selectedFilter === filter;

            return (
              <Pressable
                key={filter}
                style={[
                  styles.filterButton,
                  selected &&
                    styles.selectedFilterButton,
                ]}
                onPress={() =>
                  setSelectedFilter(filter)
                }
              >
                <Text
                  style={[
                    styles.filterText,
                    selected &&
                      styles.selectedFilterText,
                  ]}
                >
                  {filter}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.resultHeader}>
          <Text style={styles.resultTitle}>
            {selectedFilter} Members
          </Text>

          <Text style={styles.resultCount}>
            {filteredMembers.length} results
          </Text>
        </View>

        {filteredMembers.length > 0 ? (
          filteredMembers.map((member) => (
            <MemberCard
              key={member.user_id}
              member={member}
              onPress={() =>
                navigation.navigate(
                  "AdminMemberDetails",
                  {
                    member,
                  }
                )
              }
            />
          ))
        ) : (
          <View style={styles.emptyCard}>
            <Ionicons
              name="people-outline"
              size={44}
              color={COLORS.orange}
            />

            <Text style={styles.emptyTitle}>
              No Members Found
            </Text>

            <Text style={styles.emptyText}>
              No members match your current search or
              filter.
            </Text>
          </View>
        )}
      </ScrollView>
      <View style={[
    styles.bottomButtonContainer,
    {
      paddingBottom: Math.max(insets.bottom, 12),
    },
  ]}>
        <Pressable
          style={({ pressed }) => [
            styles.addWorkoutButton,
            pressed && styles.buttonPressed,
          ]}
          onPress={() => navigation.navigate("register")}
        >
          <Ionicons
            name="add-circle-outline"
            size={23}
            color="#090909"
          />

          <Text style={styles.addWorkoutText}>
            Add Member
          </Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [
            styles.addWorkoutButton,
            pressed && styles.buttonPressed,
          ]}
          onPress={exportMemberFeeReport}
        >
          <Text style={styles.addWorkoutText}>
            Genarate Fee Report
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function MemberCard({ member, onPress }) {
  const isActive =
    member.status === "Active";

  const isPaid =
    member.feesstatus === "Paid";

  return (
    <Pressable
      style={({ pressed }) => [
        styles.memberCard,
        pressed && styles.pressedCard,
      ]}
      onPress={onPress}
    >
      {member.profile_image ? (
        <Image
          source={{ uri: member.profile_image }}
          style={styles.profileImage}
        />
      ) : (
        <View style={styles.profilePlaceholder}>
          <Text style={styles.profileInitial}>
            {member.name?.charAt(0)?.toUpperCase() ||
              "M"}
          </Text>
        </View>
      )}

      <View style={styles.memberInfo}>
        <Text style={styles.memberName}>
          {member.name}
        </Text>

        <Text style={styles.memberId}>
          Member ID: {member.user_id}
        </Text>

        <View style={styles.memberMeta}>
          <View
            style={[
              styles.badge,
              isActive
                ? styles.activeBadge
                : styles.inactiveBadge,
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                isActive
                  ? styles.activeText
                  : styles.inactiveText,
              ]}
            >
              {member.status}
            </Text>
          </View>

          <View
            style={[
              styles.badge,
              isPaid
                ? styles.paidBadge
                : styles.unpaidBadge,
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                isPaid
                  ? styles.paidText
                  : styles.unpaidText,
              ]}
            >
              {member.feesstatus}
            </Text>
          </View>
        </View>

        <Text style={styles.planText}>
          Plan: {member.plan}
        </Text>
      </View>

      <Ionicons
        name="chevron-forward"
        size={23}
        color={COLORS.orange}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    paddingHorizontal: 18,
    paddingTop: 58,
    paddingBottom: 110,
  },

  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    alignItems: "center",
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 25,
  },

  smallHeading: {
    color: COLORS.orange,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.4,
  },

  pageTitle: {
    color: COLORS.white,
    fontSize: 28,
    fontWeight: "800",
    marginTop: 6,
  },

  subtitle: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 6,
    maxWidth: 250,
  },

  totalBox: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
    minWidth: 72,
    padding: 12,
    alignItems: "center",
  },

  totalValue: {
    color: COLORS.orange,
    fontSize: 22,
    fontWeight: "800",
  },

  totalLabel: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 3,
  },

  searchBox: {
    height: 54,
    backgroundColor: COLORS.card,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
  },

  searchInput: {
    flex: 1,
    color: COLORS.white,
    fontSize: 14,
    paddingHorizontal: 11,
  },

  filterContainer: {
    gap: 10,
    paddingBottom: 22,
  },

  filterButton: {
    paddingHorizontal: 17,
    paddingVertical: 10,
    borderRadius: 22,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  selectedFilterButton: {
    backgroundColor: COLORS.orange,
    borderColor: COLORS.orange,
  },

  filterText: {
    color: COLORS.muted,
    fontSize: 13,
    fontWeight: "700",
  },

  selectedFilterText: {
    color: "#090909",
  },

  resultHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },

  resultTitle: {
    color: COLORS.white,
    fontSize: 19,
    fontWeight: "800",
  },

  resultCount: {
    color: COLORS.muted,
    fontSize: 12,
  },

  memberCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 13,
  },

  pressedCard: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },

  profileImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: COLORS.orange,
  },

  profilePlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255,102,0,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },

  profileInitial: {
    color: COLORS.orange,
    fontSize: 24,
    fontWeight: "800",
  },

  memberInfo: {
    flex: 1,
    marginLeft: 13,
  },

  memberName: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: "800",
  },

  memberId: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 4,
  },

  memberMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
    marginTop: 10,
  },

  badge: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 15,
  },

  badgeText: {
    fontSize: 10,
    fontWeight: "800",
  },

  activeBadge: {
    backgroundColor: "rgba(53,199,89,0.14)",
  },

  activeText: {
    color: "#35c759",
  },

  inactiveBadge: {
    backgroundColor: "rgba(255,68,68,0.14)",
  },

  inactiveText: {
    color: "#ff4444",
  },

  paidBadge: {
    backgroundColor: "rgba(255,102,0,0.15)",
  },

  paidText: {
    color: COLORS.orange,
  },

  unpaidBadge: {
    backgroundColor: "rgba(150,150,150,0.14)",
  },

  unpaidText: {
    color: COLORS.muted,
  },

  planText: {
    color: COLORS.white,
    fontSize: 12,
    marginTop: 8,
  },

  emptyCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 30,
    alignItems: "center",
  },

  emptyTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "800",
    marginTop: 13,
  },

  emptyText: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 7,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 30,
  },

  statCard: {
    width: "48%",
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 17,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  statIconBox: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "rgba(255,102,0,0.12)",
    justifyContent: "center",
    alignItems: "center",
  },

  statValue: {
    color: COLORS.white,
    fontSize: 23,
    fontWeight: "800",
    marginTop: 15,
  },

  statTitle: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 5,
  },
   sectionTitle: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 15,
  },
  bottomButtonContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection:"row",
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 20,
    gap: 15,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  addWorkoutButton: {
    width: "50%",
    height: 56,
    borderRadius: 15,
    backgroundColor: COLORS.orange,

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },

  addWorkoutText: {
    color: "#090909",
    fontSize: 16,
    fontWeight: "800",
  },

  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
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
});
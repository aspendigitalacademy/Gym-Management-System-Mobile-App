import React from "react";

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

import Ionicons from "@expo/vector-icons/Ionicons";
import COLORS from "../constants";

import * as FileSystem from "expo-file-system/legacy";
import API from "../hooks/api";

export default function AdminMemberDetails({
  route,
  navigation,
}) {
  const { member } = route.params;



  const formatDate = (dateString) => {
    if (!dateString) return "--";

    const onlyDate = dateString.split("T")[0];
    const [year, month, day] = onlyDate.split("-");

    return `${day}/${month}/${year}`;
  };

const getPlanBadge = (plan) => {
  switch (plan) {
    case "LifeLong":
      return {
        text: "LIFETIME MEMBER",
        color: "#7B1FA2",
      };

    case "1 Year":
      return {
        text: "ELITE MEMBER",
        color: "#FF8C00",
      };

    case "6 Months":
      return {
        text: "PREMIUM MEMBER",
        color: "#1976D2",
      };

    case "3 Months":
      return {
        text: "STANDARD MEMBER",
        color: "#2E7D32",
      };

    case "1 Month":
      return {
        text: "BASIC MEMBER",
        color: "#616161",
      };

    default:
      return {
        text: "No Admission Plan",
        color: "#9E9E9E",
      };
  }
};
const badge = getPlanBadge(member.plan_type);

  const generateMemberPaymentPDF = async (userId) => {
  try {
    if (!userId) {
      Alert.alert("Error", "Member ID not found");
      return;
    }

    const pdfUrl =
      `${API.defaults.baseURL}/payment-report/${userId}/`;

    const safeName = member.name
      .replace(/[^a-zA-Z0-9-_]/g, "_");

    const fileName = `${safeName}-FeeReport.pdf`;

    // First download into the app cache
    const temporaryUri =
      FileSystem.cacheDirectory + fileName;

    const downloadResult =
      await FileSystem.downloadAsync(
        pdfUrl,
        temporaryUri
      );

    console.log("Download result:", downloadResult);

    if (downloadResult.status !== 200) {
      throw new Error(
        `Download failed with status ${downloadResult.status}`
      );
    }

    // Android: ask the user to select Downloads folder
    if (Platform.OS === "android") {
      const permission =
        await FileSystem.StorageAccessFramework
          .requestDirectoryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission cancelled",
          "Please select the Downloads folder to save the PDF."
        );
        return;
      }

      const pdfBase64 =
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
            "application/pdf"
          );

      await FileSystem.writeAsStringAsync(
        savedFileUri,
        pdfBase64,
        {
          encoding:
            FileSystem.EncodingType.Base64,
        }
      );

      Alert.alert(
        "PDF downloaded",
        `${fileName} was saved successfully.`
      );

      console.log("Saved PDF URI:", savedFileUri);
      return;
    }

    Alert.alert(
      "PDF generated",
      `PDF saved at:\n${downloadResult.uri}`
    );
  } catch (error) {
    console.log(
      "PDF download error:",
      error?.response?.data ||
        error?.message ||
        error
    );

    Alert.alert(
      "Download failed",
      error?.message ||
        "Unable to download the payment PDF."
    );
  }
};

const deleteMember = (userId) => {
  Alert.alert(
    "Delete Member",
    `Are you sure you want to delete ${member.name}?`,
    [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await API.delete(`/members/${userId}/`);

            

            Alert.alert(
  "Success",
  "Member deleted successfully.",
  [
    {
      text: "OK",
      onPress: () => navigation.goBack(),
    },
  ]
);
          } catch (error) {
            console.log(
              "Delete member error:",
              error.response?.data || error.message
            );

            Alert.alert(
              "Delete Failed",
              error.response?.data?.message ||
                error.response?.data?.detail ||
                "Unable to delete member details."
            );
          }
        },
      },
    ]
  );
};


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
                styles.planBadge,
                { backgroundColor: badge.color }
              ]}
            >
              <Text style={styles.planBadgeText}>
                {badge.text}
              </Text>
          
          </View>
          <View style={styles.memberActionContainer}>
          <Pressable
            style={styles.editButton}
            onPress={() =>
              navigation.navigate(
                "Edit",
                {
                  member,
                }
              )
            }
          >
            <Ionicons
              name="create-outline"
              size={19}
              color="#090909"
            />

            <Text style={styles.primaryButtonText}>
              Edit
            </Text>
          </Pressable>

          <Pressable
            style={styles.deleteButton}
            onPress={() =>
    deleteMember(member.id)
  }
          >
            <Ionicons
              name="trash-outline"
              size={19}
              color={COLORS.red}
            />

            <Text style={styles.deleteButtonText}>
              Delete
            </Text>
          </Pressable>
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
            icon="cash-outline"
            label="Admission Amount"
            value={member?.admission_amount || "Not paid"}
          />
          <DetailRow
            icon="card-outline"
            label="Document Type"
            value={member?.document_type || "--"}
          />

          <DetailRow
            icon="time-outline"
            label="Joined Date"
            value={formatDate(member.joined_date)}
            last
          />
        </View>

        <Text style={styles.sectionTitle}>
          Member Information
        </Text>

        <View style={styles.memberCard}>
          <View style={styles.memberHeader}>
            <View>
              <Text style={styles.smallLabel}>
                CURRENT PLAN
              </Text>

              <Text style={styles.planName}>
                {member?.plan || "No Plan"}
              </Text>
            </View>

            <Text
              style={[
                styles.paymentStatus,
                member?.feesstatus === "Paid"
                  ? styles.paidText
                  : styles.unpaidText,
              ]}
            >
              {member?.feesstatus || "Unpaid"}
            </Text>
          </View>

          <View style={styles.grid}>
            <InfoBox
              label="Amount"
              value={`₹${member?.amount ?? 0}`}
            />

            <InfoBox
              label="Payment Id"
              value={member?.payment_id}
            />

            <InfoBox
              label="Start Date"
              value={formatDate(
                member?.payment_date
              )}
            />

            <InfoBox
              label="Expiry Date"
              value={formatDate(
                member?.expiry_date
              )}
            />
            <InfoBox
              label="Method"
              value={member?.method || "--"}
            />
            <InfoBox
              label="Remaining"
              value={`${member?.remaining_days ?? 0} Days`}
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
    generateMemberPaymentPDF(member.user_id)
  }
          >
            <Ionicons
              name="document-text-outline"
              size={19}
              color={COLORS.orange}
            />

            <Text style={styles.secondaryButtonText}>
              Payments Report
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
  },
  planBadge: {
  
  marginTop: 6,
  paddingHorizontal: 14,
  paddingVertical: 6,
  borderRadius: 20,
  
},

planBadgeText: {
  color: "#fff",
  fontSize: 12,
  fontWeight: "700",
  letterSpacing: 1,
},


});
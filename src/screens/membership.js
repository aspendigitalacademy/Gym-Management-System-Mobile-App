import React, { useState } from "react"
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


export default function MembershipScreen() {
   const member = {
    name: "Jasim R",
    userId: "4545",
    plan: "Premium",
    remainingDays: 24,
    attendance: "Present",
    profileImage:
      "https://res.cloudinary.com/vdbgtmdn/image/upload/v1/media/members/image1_awbei9",
  };
  const membershipPlans = [
  {
    id: 1,
    name: "Basic",
    price: 1300,
    validity: "1 Month",
    features: [
      "Gym access",
      "Basic workout plan",
      "Attendance tracking",
    ],
  },
  {
    id: 2,
    name: "Premium",
    price: 4500,
    validity: "6 Months",
    features: [
      "Full gym access",
      "Trainer guidance",
      "Custom workout plan",
      "Attendance tracking",
    ],
  },
  {
    id: 3,
    name: "Elite",
    price: 7500,
    validity: "12 Months",
    features: [
      "Unlimited gym access",
      "Personal trainer support",
      "Advanced workout plan",
      "Priority support",
    ],
  },
];
const [memberMembership] = useState({
    member_name: "Jasim R",
    plan: "Premium",
    amount: 4500,
    status: "Active",
    start_date: "01-07-2026",
    expiry_date: "01-01-2027",
    remaining_days: 4,
  });

  const canRenew =
    memberMembership.status === "Expired" ||
    memberMembership.status === "Inactive" ||
    memberMembership.remaining_days <= 5;

  const handleSelectPlan = (plan) => {
    if (!canRenew) {
      Alert.alert(
        "Renewal not available",
        "Your current plan is active. Renewal is allowed only when 5 or fewer days remain."
      );
      return;
    }

    Alert.alert(
      "Confirm Membership",
      `${plan.name} Plan\n₹${plan.price}\n${plan.validity}`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Continue",
          onPress: () => {
            console.log("Selected plan:", plan);
          },
        },
      ]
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
          <Text style={styles.pageTitle}>Membership</Text>

          <Text style={styles.subtitle}>
            View your current membership and available plans.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>My Membership</Text>

        <View style={styles.currentMembership}>
          <View style={styles.membershipTop}>
            <View>
              <Text style={styles.smallLabel}>CURRENT PLAN</Text>

              <Text style={styles.currentPlan}>
                {memberMembership.plan}
              </Text>
            </View>

            <View
              style={[
                styles.statusBadge,
                memberMembership.status === "Active"
                  ? styles.activeBadge
                  : styles.expiredBadge,
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  memberMembership.status === "Active"
                    ? styles.activeText
                    : styles.expiredText,
                ]}
              >
                {memberMembership.status}
              </Text>
            </View>
          </View>

          <View style={styles.detailsGrid}>
            <DetailItem
              title="Member"
              value={memberMembership.member_name}
            />

            <DetailItem
              title="Amount"
              value={`₹${memberMembership.amount}`}
            />

            <DetailItem
              title="Start Date"
              value={memberMembership.start_date}
            />

            <DetailItem
              title="Expiry Date"
              value={memberMembership.expiry_date}
            />
          </View>

          <View style={styles.remainingBox}>
            <Text style={styles.remainingLabel}>
              Remaining Days
            </Text>

            <Text style={styles.remainingValue}>
              {memberMembership.remaining_days}
            </Text>
          </View>

          {!canRenew && (
            <Text style={styles.warningText}>
              Renewal is allowed only when 5 or fewer days remain.
            </Text>
          )}
        </View>

        <Text style={styles.sectionTitle}>Available Plans</Text>

        {membershipPlans.map((plan) => (
          <View
            key={plan.id}
            style={[
              styles.planCard,
              plan.name === memberMembership.plan &&
                styles.currentPlanCard,
            ]}
          >
            <View style={styles.planHeader}>
              <View>
                <Text style={styles.planName}>
                  {plan.name}
                </Text>

                <Text style={styles.validity}>
                  {plan.validity}
                </Text>
              </View>

              <Text style={styles.price}>
                ₹{plan.price}
              </Text>
            </View>

            <View style={styles.featureList}>
              {plan.features.map((feature) => (
                <View
                  style={styles.featureRow}
                  key={feature}
                >
                  <Text style={styles.checkIcon}>✓</Text>
                  <Text style={styles.featureText}>
                    {feature}
                  </Text>
                </View>
              ))}
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.planButton,
                !canRenew && styles.disabledButton,
                pressed && canRenew && styles.pressedButton,
              ]}
              onPress={() => handleSelectPlan(plan)}
            >
              <Text
                style={[
                  styles.planButtonText,
                  !canRenew && styles.disabledButtonText,
                ]}
              >
                {plan.name === memberMembership.plan
                  ? canRenew
                    ? "Renew Current Plan"
                    : "Current Plan"
                  : canRenew
                  ? `Choose ${plan.name}`
                  : "Renewal Locked"}
              </Text>
            </Pressable>
          </View>
        ))}
            </ScrollView>
  </View>)
}
function DetailItem({ title, value }) {
  return (
    <View style={styles.detailItem}>
      <Text style={styles.detailTitle}>{title}</Text>
      <Text style={styles.detailValue}>{value}</Text>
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
    paddingBottom: 50,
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
  }, header: {
    marginBottom: 28,
  },

  pageTitle: {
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

  sectionTitle: {
    color: COLORS.white,
    fontSize: 21,
    fontWeight: "800",
    marginBottom: 15,
  },

  currentMembership: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(255,102,0,0.45)",
    marginBottom: 30,
  },

  membershipTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  smallLabel: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.2,
  },

  currentPlan: {
    color: COLORS.orange,
    fontSize: 28,
    fontWeight: "800",
    marginTop: 7,
  },

  statusBadge: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 20,
  },

  activeBadge: {
    backgroundColor: "rgba(53,199,89,0.15)",
  },

  expiredBadge: {
    backgroundColor: "rgba(255,68,68,0.15)",
  },

  statusText: {
    fontSize: 12,
    fontWeight: "700",
  },

  activeText: {
    color: COLORS.green,
  },

  expiredText: {
    color: COLORS.red,
  },

  detailsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 22,
  },

  detailItem: {
    width: "50%",
    marginBottom: 18,
  },

  detailTitle: {
    color: COLORS.muted,
    fontSize: 12,
  },

  detailValue: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "700",
    marginTop: 5,
  },

  remainingBox: {
    backgroundColor: "#1c1c1c",
    borderRadius: 14,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  remainingLabel: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "600",
  },

  remainingValue: {
    color: COLORS.orange,
    fontSize: 25,
    fontWeight: "800",
  },

  warningText: {
    color: COLORS.orange,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 14,
  },

  planCard: {
    backgroundColor: COLORS.card,
    borderRadius: 19,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 18,
  },

  currentPlanCard: {
    borderColor: COLORS.orange,
  },

  planHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  planName: {
    color: COLORS.white,
    fontSize: 23,
    fontWeight: "800",
  },

  validity: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 5,
  },

  price: {
    color: COLORS.orange,
    fontSize: 24,
    fontWeight: "800",
  },

  featureList: {
    marginTop: 20,
    marginBottom: 18,
  },

  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 11,
  },

  checkIcon: {
    color: COLORS.orange,
    fontSize: 16,
    fontWeight: "800",
    marginRight: 10,
  },

  featureText: {
    color: COLORS.muted,
    fontSize: 14,
  },

  planButton: {
    width: "100%",
    height: 50,
    borderRadius: 12,
    backgroundColor: COLORS.orange,
    justifyContent: "center",
    alignItems: "center",
  },

  planButtonText: {
    color: "#090909",
    fontSize: 15,
    fontWeight: "800",
  },

  disabledButton: {
    backgroundColor: "#2b2b2b",
  },

  disabledButtonText: {
    color: COLORS.muted,
  },

  pressedButton: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
});



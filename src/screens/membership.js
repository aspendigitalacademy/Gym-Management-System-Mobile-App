import React, {useState, useCallback} from "react";
import RazorpayCheckout from "react-native-razorpay";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Image,
  StatusBar,
  Alert,
  ActivityIndicator,
  
} from "react-native";
import COLORS from "../constants";
import { useFocusEffect } from "@react-navigation/native";
import { getStoredMember } from "../hooks/memberStorage";
import API from "../hooks/api";

export default function MembershipScreen() {
   const [loading, setLoading] = useState(true);
  const [member, setMember] = useState(null);
  const [membership, setMembership]=useState(null);
  const membershipPlans = [
  {
    id: 1,
    name: "Basic",
    price: 1300,
    validity: 1,
    features: [
      "Gym access",
      "Free Paraking Access",
      "Locker Facility",
      "Cardio Access",
    ],
  },
  {
    id: 2,
    name: "Premium",
    price: 4500,
    validity: 6,
    features: [
      "Personal Trainer Support",
      "Locker Facility",
      "Diet Plan",
      "Monthly Fitness Assessment",
      "Yoga Classes",
    ],
  },
  {
    id: 3,
    name: "Elite",
    price: 7500,
    validity: 12,
    features: [
      "Customized Workout Plan",
      "Customized Diet Plan",
      "Unlimited Yoga Sessions",
      "Priority Trainer Support",
      "Body Composition Analysis",
      " Premium Member Benefits",
    ],
  },
];

const formatDate = (dateString) => {
  if (!dateString) return "";

  const [year, month, day] = dateString.split("-");

  return `${day}/${month}/${year}`;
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
const handlePayment = async (planName, amount, validity) => {
  try {
    if (!member?.user_id) {
      Alert.alert("Error", "Member details not found");
      return;
    }

    if (
      membership?.status === "Paid" &&
      Number(membership?.remaining_days) > 5
    ) {
      Alert.alert(
        "Renewal not available",
        `You already have an active ${membership.plan} plan. Renewal is allowed only when 5 or fewer days remain.`
      );
      return;
    }

    const orderRes = await API.post("/payment/create-order/", {
      user_id: member.user_id,
      plan: planName,
      amount,
      validity,
    });

    const options = {
      key: orderRes.data.key,
      amount: orderRes.data.amount,
      currency: orderRes.data.currency || "INR",
      order_id: orderRes.data.order_id,
      name: "Infinity Wellness Hub",
      description: `${planName} Membership`,

      prefill: {
        name: member.name,
        email: member.email,
        contact: member.phone,
      },

      theme: {
        color: "#ff6600",
      },
    };

    const paymentData = await RazorpayCheckout.open(options);

    await API.post("/payment/save/", {
      user_id: member.user_id,
      plan: planName,
      amount,
      validity,
      razorpay_payment_id: paymentData.razorpay_payment_id,
      razorpay_order_id: paymentData.razorpay_order_id,
      razorpay_signature: paymentData.razorpay_signature,
    });

    Alert.alert(
      "Payment successful",
      `${planName} plan activated successfully`
    );

    await fetchMembership(member.user_id);
  } catch (error) {
    console.log(
      "Payment error:",
      error.response?.data || error
    );

    Alert.alert(
      "Payment failed",
      error.response?.data?.error ||
        error.description ||
        error.message ||
        "Unable to complete payment"
    );
  }
};
const canRenew =
  !membership ||
  membership.status !== "Paid" ||
  membership.remaining_days <= 5;

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadMember = async () => {
        try {
          const storedMember = await getStoredMember();
          if (isActive) {
            setMember(storedMember);
          }await fetchMembership(storedMember.user_id)
          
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
                {membership?.plan || "No Active Plan"}
              </Text>
            </View>

            <View
              style={[
                styles.statusBadge,
                membership.status === "Paid"
                  ? styles.activeBadge
                  : styles.expiredBadge,
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  membership.status === "Paid"
                    ? styles.activeText
                    : styles.expiredText,
                ]}
              >
                {membership?.status || "Inactive"}
              </Text>
            </View>
          </View>

          <View style={styles.detailsGrid}>
            <DetailItem
              title="Member"
              value={member.name}
            />

            <DetailItem
              title="Amount"
              value={`₹${membership?.amount ?? 0 }`}
            />

            <DetailItem
              title="Start Date"
              value={formatDate(membership?.start_date || "-")}
            />

            <DetailItem
              title="Expiry Date"
              value={formatDate(membership?.expiry_date || "-") }
            />
          </View>

          <View style={styles.remainingBox}>
            <Text style={styles.remainingLabel}>
              Remaining Days
            </Text>

            <Text style={styles.remainingValue}>
              {membership?.remaining_days || 0}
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
              plan.name === membership.plan &&
                styles.currentPlanCard,
            ]}
          >
            <View style={styles.planHeader}>
              <View>
                <Text style={styles.planName}>
                  {plan.name}
                </Text>

                <Text style={styles.validity}>
                  {plan.validity} Month Plan</Text>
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
              onPress={() =>
  handlePayment(
    plan.name,
    plan.price,
    plan.validity
  )
}
            >
              <Text
                style={[
                  styles.planButtonText,
                  !canRenew && styles.disabledButtonText,
                ]}
              >
                {plan.name === membership.plan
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



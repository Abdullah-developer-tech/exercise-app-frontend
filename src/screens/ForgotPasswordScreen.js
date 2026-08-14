import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import api from "../services/api";
import colors from "../theme/colors";

export default function ForgotPasswordScreen({ navigation }) {
  const [step, setStep] = useState(1); // 1 = Email, 2 = OTP, 3 = New Password
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Step 1: Send OTP to Email
  const handleSendOtp = async () => {
    if (!email) {
      Alert.alert("Error", "Please enter your registered email address");
      return;
    }
    setLoading(true);
    try {
      await api.post("/auth/forgot-password", { email });
      Alert.alert("Code Sent", "A 6-digit verification code has been sent to your email.");
      setStep(2);
    } catch (error) {
      Alert.alert("Error", error.response?.data?.message || "Failed to send code");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async () => {
    if (!otp || otp.length < 6) {
      Alert.alert("Error", "Please enter the complete 6-digit code");
      return;
    }
    setLoading(true);
    try {
      await api.post("/auth/verify-otp", { email, otp });
      setStep(3);
    } catch (error) {
      Alert.alert("Invalid Code", error.response?.data?.message || "Invalid or expired OTP");
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Save New Password
  const handleResetPassword = async () => {
    if (!newPassword || newPassword.length < 6) {
      Alert.alert("Weak Password", "Password must be at least 6 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert("Mismatch", "Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await api.post("/auth/reset-password", { email, otp, newPassword });
      Alert.alert("Success", "Password updated successfully! Please login with your new password.", [
        { text: "OK", onPress: () => navigation.navigate("Login") },
      ]);
    } catch (error) {
      Alert.alert("Error", error.response?.data?.message || "Could not update password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={24} color={colors.primary} />
      </TouchableOpacity>

      <Text style={styles.title}>
        {step === 1 && "Reset Password"}
        {step === 2 && "Enter OTP Code"}
        {step === 3 && "New Password"}
      </Text>
      <Text style={styles.subtitle}>
        {step === 1 && "Enter your email to receive a 6-digit verification code."}
        {step === 2 && `Enter the 6-digit code sent to ${email}`}
        {step === 3 && "Create a new strong password for your account."}
      </Text>

      {/* STEP 1: EMAIL */}
      {step === 1 && (
        <>
          <TextInput
            style={styles.input}
            placeholder="Registered Email"
            placeholderTextColor={colors.subtext}
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          <TouchableOpacity style={styles.button} onPress={handleSendOtp} disabled={loading}>
            {loading ? <ActivityIndicator color="#000" /> : <Text style={styles.buttonText}>SEND CODE</Text>}
          </TouchableOpacity>
        </>
      )}

      {/* STEP 2: OTP */}
      {step === 2 && (
        <>
          <TextInput
            style={[styles.input, styles.otpInput]}
            placeholder="000000"
            placeholderTextColor={colors.subtext}
            keyboardType="number-pad"
            maxLength={6}
            value={otp}
            onChangeText={setOtp}
          />
          <TouchableOpacity style={styles.button} onPress={handleVerifyOtp} disabled={loading}>
            {loading ? <ActivityIndicator color="#000" /> : <Text style={styles.buttonText}>VERIFY CODE</Text>}
          </TouchableOpacity>
        </>
      )}

      {/* STEP 3: NEW PASSWORD */}
      {step === 3 && (
        <>
          <TextInput
            style={styles.input}
            placeholder="New Password"
            placeholderTextColor={colors.subtext}
            secureTextEntry
            value={newPassword}
            onChangeText={setNewPassword}
          />
          <TextInput
            style={styles.input}
            placeholder="Confirm Password"
            placeholderTextColor={colors.subtext}
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
          <TouchableOpacity style={styles.button} onPress={handleResetPassword} disabled={loading}>
            {loading ? <ActivityIndicator color="#000" /> : <Text style={styles.buttonText}>UPDATE PASSWORD</Text>}
          </TouchableOpacity>
        </>
      )}

      <TouchableOpacity onPress={() => navigation.navigate("Login")}>
        <Text style={styles.link}>Remember your password? Login</Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: colors.background },
  backBtn: { position: "absolute", top: 50, left: 20, padding: 8 },
  title: { fontSize: 26, fontWeight: "900", color: colors.text, marginBottom: 6 },
  subtitle: { fontSize: 13, color: colors.subtext, marginBottom: 26, lineHeight: 18 },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    fontSize: 16,
    color: colors.text,
  },
  otpInput: {
    fontSize: 26,
    fontWeight: "900",
    textAlign: "center",
    letterSpacing: 8,
    color: colors.primary,
  },
  button: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: { color: "#000", fontSize: 15, fontWeight: "800", letterSpacing: 0.8 },
  link: { color: colors.primary, textAlign: "center", marginTop: 24, fontSize: 14, fontWeight: "600" },
});
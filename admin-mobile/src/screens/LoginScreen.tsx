import React, { useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Eye, EyeOff, Lock, ShieldCheck, User } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  loginAdminApi,
  setStoredToken,
  type AdminProfile,
} from "../services/api";
import { THEME } from "../theme";
import { PrimaryButton } from "../components/UI";

const LOGO = require("../../assets/singapore-mess-logo.png");

export function LoginScreen({
  onLoginSuccess,
}: {
  onLoginSuccess: (admin: AdminProfile) => void;
}) {
  const [username, setUsername] = useState("singapore-admin");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    if (!username.trim() || !password) {
      setError("Enter both admin username and password.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await loginAdminApi(username.trim(), password);
      await setStoredToken(res.token);
      onLoginSuccess(res.admin);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not sign in. Check Wi-Fi and backend server URL."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* Soft Peach Top Hero Card */}
          <View style={styles.heroPill}>
            <ShieldCheck size={14} color={THEME.orangeDark} />
            <Text style={styles.heroPillText}>SINGAPORE MESS · ADMIN APP</Text>
          </View>

          <View style={styles.card}>
            <View style={styles.logoWrap}>
              <Image source={LOGO} style={styles.logo} resizeMode="cover" />
            </View>

            <Text style={styles.title}>Welcome Back</Text>
            <Text style={styles.subtitle}>
              Authentic Tamil Nadu Non-Veg Cuisine · Anna Nagar, Madurai
            </Text>

            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>ADMIN USERNAME</Text>
              <View style={styles.inputWrap}>
                <User size={16} color={THEME.inkMuted} />
                <TextInput
                  value={username}
                  onChangeText={setUsername}
                  autoCapitalize="none"
                  autoCorrect={false}
                  placeholder="singapore-admin"
                  placeholderTextColor={THEME.inkLight}
                  style={styles.input}
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>PASSWORD</Text>
              <View style={styles.inputWrap}>
                <Lock size={16} color={THEME.inkMuted} />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  placeholder="Enter admin password"
                  placeholderTextColor={THEME.inkLight}
                  style={styles.input}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword((v) => !v)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  {showPassword ? (
                    <EyeOff size={18} color={THEME.inkMuted} />
                  ) : (
                    <Eye size={18} color={THEME.inkMuted} />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            <PrimaryButton
              title={loading ? "Signing In..." : "Sign In to Admin →"}
              onPress={handleLogin}
              loading={loading}
              style={{ marginTop: 10 }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: THEME.bg },
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 20,
  },
  heroPill: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: THEME.peachTint,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    marginBottom: 14,
  },
  heroPillText: {
    fontSize: 11,
    fontWeight: "800",
    color: THEME.orangeDark,
    letterSpacing: 1,
  },
  card: {
    backgroundColor: THEME.card,
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: THEME.border,
    shadowColor: "#111827",
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  logoWrap: {
    width: 78,
    height: 78,
    borderRadius: 39,
    alignSelf: "center",
    backgroundColor: THEME.peachStart,
    borderWidth: 2,
    borderColor: "#FAD9C1",
    overflow: "hidden",
    marginBottom: 14,
  },
  logo: { width: "100%", height: "100%" },
  title: {
    fontSize: 24,
    fontWeight: "900",
    color: THEME.ink,
    textAlign: "center",
  },
  subtitle: {
    marginTop: 4,
    marginBottom: 18,
    fontSize: 12.5,
    color: THEME.inkMuted,
    textAlign: "center",
  },
  errorBox: {
    backgroundColor: THEME.redBg,
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  errorText: {
    color: THEME.redText,
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
  fieldGroup: { marginBottom: 13 },
  label: {
    fontSize: 10.5,
    fontWeight: "800",
    color: THEME.inkMuted,
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: THEME.inputBg,
    borderRadius: 14,
    paddingHorizontal: 13,
    paddingVertical: 11,
    gap: 10,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: THEME.ink,
    fontWeight: "600",
  },
  serverToggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 16,
    paddingVertical: 6,
  },
  serverToggleText: {
    fontSize: 12,
    fontWeight: "700",
    color: THEME.orange,
  },
  serverBox: {
    marginTop: 10,
    backgroundColor: THEME.peachStart,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "#FAD9C1",
  },
  serverInput: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: THEME.border,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 12.5,
    color: THEME.ink,
    fontWeight: "600",
  },
  serverHint: {
    marginTop: 6,
    fontSize: 10.5,
    color: THEME.inkMuted,
  },
});

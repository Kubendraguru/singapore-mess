import React from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type ViewStyle,
} from "react-native";
import { THEME } from "../theme";

export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function PeachCard({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
}) {
  return <View style={[styles.peachCard, style]}>{children}</View>;
}

export function Badge({
  label,
  tone = "orange",
}: {
  label: string;
  tone?: "orange" | "green" | "amber" | "red" | "sky" | "neutral";
}) {
  const palette = {
    orange: { bg: THEME.peachTint, text: THEME.orangeDark },
    green: { bg: THEME.greenBg, text: THEME.greenText },
    amber: { bg: THEME.amberBg, text: THEME.amberText },
    red: { bg: THEME.redBg, text: THEME.redText },
    sky: { bg: THEME.skyBg, text: THEME.skyText },
    neutral: { bg: THEME.inputBg, text: THEME.inkMuted },
  }[tone];

  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      <Text style={[styles.badgeText, { color: palette.text }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export function PrimaryButton({
  title,
  onPress,
  loading,
  disabled,
  icon,
  style,
}: {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.primaryBtn,
        (disabled || loading) && { opacity: 0.55 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color="#FFFFFF" size="small" />
      ) : (
        <>
          {icon}
          <Text style={styles.primaryBtnText}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

export function OutlineButton({
  title,
  onPress,
  icon,
  danger,
  style,
}: {
  title: string;
  onPress: () => void;
  icon?: React.ReactNode;
  danger?: boolean;
  style?: ViewStyle;
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[
        styles.outlineBtn,
        danger && { borderColor: "#FECACA", backgroundColor: THEME.redBg },
        style,
      ]}
    >
      {icon}
      <Text
        style={[
          styles.outlineBtnText,
          danger && { color: THEME.redText },
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

export function EmptyState({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <View style={styles.emptyBox}>
      <Text style={styles.emptyTitle}>{title}</Text>
      {subtitle ? <Text style={styles.emptySub}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: THEME.card,
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: THEME.border,
    shadowColor: "#111827",
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  peachCard: {
    backgroundColor: THEME.peachStart,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#FAD9C1",
    shadowColor: "#F97316",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: "flex-start",
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
  },
  primaryBtn: {
    backgroundColor: THEME.orange,
    borderRadius: 999,
    paddingVertical: 13,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: THEME.orange,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
  outlineBtn: {
    backgroundColor: THEME.card,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: THEME.border,
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  outlineBtnText: {
    color: THEME.ink,
    fontSize: 12,
    fontWeight: "700",
  },
  emptyBox: {
    paddingVertical: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: THEME.ink,
  },
  emptySub: {
    marginTop: 4,
    fontSize: 12,
    color: THEME.inkMuted,
    textAlign: "center",
  },
});

import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Line, Rect, Text as SvgText } from "react-native-svg";
import { formatINR, THEME } from "../theme";

export function DualBarChartCard({
  title,
  subtitle,
  data,
}: {
  title: string;
  subtitle?: string;
  data: Array<{ label: string; sales: number; expenses: number }>;
}) {
  const slice = data.slice(-6);
  const maxVal = Math.max(
    100,
    ...slice.flatMap((d) => [Number(d.sales || 0), Number(d.expenses || 0)])
  );

  const width = 320;
  const height = 148;
  const chartBottom = 118;
  const chartTop = 14;
  const usableH = chartBottom - chartTop;
  const groupW = slice.length > 0 ? (width - 16) / slice.length : 50;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.sub}>{subtitle}</Text> : null}
        </View>
        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: THEME.orange }]} />
            <Text style={styles.legendText}>Sales</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: "#94A3B8" }]} />
            <Text style={styles.legendText}>Exp</Text>
          </View>
        </View>
      </View>

      {slice.length === 0 ? (
        <Text style={styles.empty}>No chart data yet</Text>
      ) : (
        <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
          <Line
            x1={8}
            y1={chartBottom}
            x2={width - 8}
            y2={chartBottom}
            stroke={THEME.border}
            strokeWidth={1}
          />
          {slice.map((item, idx) => {
            const xBase = 8 + idx * groupW + groupW / 2;
            const sH = Math.max(4, (Number(item.sales || 0) / maxVal) * usableH);
            const eH = Math.max(4, (Number(item.expenses || 0) / maxVal) * usableH);
            return (
              <React.Fragment key={`${item.label}-${idx}`}>
                <Rect
                  x={xBase - 13}
                  y={chartBottom - sH}
                  width={11}
                  height={sH}
                  rx={4}
                  fill={THEME.orange}
                />
                <Rect
                  x={xBase + 2}
                  y={chartBottom - eH}
                  width={11}
                  height={eH}
                  rx={4}
                  fill="#CBD5E1"
                />
                <SvgText
                  x={xBase}
                  y={136}
                  fontSize={9.5}
                  fontWeight="600"
                  fill={THEME.inkMuted}
                  textAnchor="middle"
                >
                  {String(item.label).slice(0, 6)}
                </SvgText>
              </React.Fragment>
            );
          })}
        </Svg>
      )}
    </View>
  );
}

export function HorizontalBreakdownCard({
  title,
  items,
  tone = "orange",
}: {
  title: string;
  items: Array<{ label: string; value: number }>;
  tone?: "orange" | "slate";
}) {
  const top = items.slice(0, 5);
  const max = Math.max(1, ...top.map((i) => i.value));

  return (
    <View style={styles.card}>
      <Text style={[styles.title, { marginBottom: 10 }]}>{title}</Text>
      {top.length === 0 ? (
        <Text style={styles.empty}>No records in this period</Text>
      ) : (
        top.map((it) => {
          const pct = Math.max(6, Math.round((it.value / max) * 100));
          return (
            <View key={it.label} style={{ marginBottom: 10 }}>
              <View style={styles.barLabelRow}>
                <Text style={styles.barName} numberOfLines={1}>
                  {it.label}
                </Text>
                <Text style={styles.barVal}>{formatINR(it.value)}</Text>
              </View>
              <View style={styles.track}>
                <View
                  style={[
                    styles.fill,
                    {
                      width: `${pct}%`,
                      backgroundColor:
                        tone === "orange" ? THEME.orange : "#64748B",
                    },
                  ]}
                />
              </View>
            </View>
          );
        })
      )}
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
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 6,
  },
  title: {
    fontSize: 14,
    fontWeight: "800",
    color: THEME.ink,
  },
  sub: {
    fontSize: 11,
    color: THEME.inkMuted,
    marginTop: 2,
  },
  legendRow: {
    flexDirection: "row",
    gap: 10,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 10.5,
    fontWeight: "600",
    color: THEME.inkMuted,
  },
  empty: {
    paddingVertical: 18,
    textAlign: "center",
    color: THEME.inkMuted,
    fontSize: 12,
  },
  barLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  barName: {
    fontSize: 12,
    fontWeight: "600",
    color: THEME.ink,
    flex: 1,
    paddingRight: 8,
  },
  barVal: {
    fontSize: 12,
    fontWeight: "800",
    color: THEME.ink,
  },
  track: {
    height: 8,
    borderRadius: 99,
    backgroundColor: THEME.inputBg,
    overflow: "hidden",
  },
  fill: {
    height: 8,
    borderRadius: 99,
  },
});

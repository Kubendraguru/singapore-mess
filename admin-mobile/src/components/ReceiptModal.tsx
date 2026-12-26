import React, { useState } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Printer, Share2, X } from "lucide-react-native";
import type { ApiOrder } from "../services/api";
import { formatDateTimeIST, formatINR, THEME } from "../theme";
import { OutlineButton, PrimaryButton } from "./UI";

function buildReceiptHtml(order: ApiOrder): string {
  const seatLine =
    order.seatLabel ||
    (order.seatCodes && order.seatCodes.length > 0
      ? `Table ${order.seatCodes.join(", ")}`
      : "");

  const rows = order.items
    .map(
      (it) => `
      <tr>
        <td style="padding:5px 0;">${it.name}${
        it.seatCode ? ` <strong>[${it.seatCode}]</strong>` : ""
      }</td>
        <td style="text-align:center;">${it.quantity}</td>
        <td style="text-align:right;">₹${it.unitPrice}</td>
        <td style="text-align:right;font-weight:700;">₹${it.itemTotal}</td>
      </tr>`
    )
    .join("");

  return `
  <html>
    <body style="font-family:-apple-system,Helvetica,Arial,sans-serif;padding:18px;max-width:340px;margin:0 auto;color:#111;">
      <div style="text-align:center;border-bottom:1px dashed #666;padding-bottom:10px;">
        <h2 style="margin:0;font-size:18px;letter-spacing:1px;">SINGAPORE MESS</h2>
        <div style="font-size:11px;font-weight:600;margin-top:2px;">Authentic Tamil Nadu Non-Veg Cuisine</div>
        <div style="font-size:10px;color:#555;margin-top:2px;">Vaigai Colony, 80 Feet Road, Anna Nagar, Madurai</div>
      </div>
      <div style="font-size:11px;border-bottom:1px dashed #666;padding:10px 0;line-height:1.55;">
        <div><strong>Bill No:</strong> ${order.orderNumber}</div>
        <div><strong>Date (IST):</strong> ${formatDateTimeIST(order.createdAt)}</div>
        <div><strong>Type:</strong> ${order.orderType}${
    order.orderSource === "Customer Online" ? " (Online)" : ""
  }</div>
        ${seatLine ? `<div><strong>Table / Seat:</strong> ${seatLine}</div>` : ""}
        ${order.customerName ? `<div><strong>Customer:</strong> ${order.customerName}</div>` : ""}
        ${order.customerPhone ? `<div><strong>Phone:</strong> ${order.customerPhone}</div>` : ""}
        ${order.deliveryAddress ? `<div><strong>Address:</strong> ${order.deliveryAddress}</div>` : ""}
      </div>
      <table style="width:100%;font-size:11px;border-collapse:collapse;border-bottom:1px dashed #666;margin:8px 0;">
        <thead>
          <tr style="border-bottom:1px solid #999;text-align:left;">
            <th style="padding:4px 0;">Item</th>
            <th style="text-align:center;">Qty</th>
            <th style="text-align:right;">Rate</th>
            <th style="text-align:right;">Amt</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      <div style="display:flex;justify-content:space-between;font-size:15px;font-weight:800;padding:6px 0;">
        <span>GRAND TOTAL</span>
        <span>${formatINR(order.grandTotal)}</span>
      </div>
      <div style="font-size:11px;border-bottom:1px dashed #666;padding-bottom:8px;">
        <strong>Payment:</strong> ${order.paymentMethod} (${order.paymentStatus})
      </div>
      <div style="text-align:center;font-size:10px;padding-top:10px;color:#444;">
        <strong>Thank you for dining with Singapore Mess!</strong><br/>
        Contact: 9842107474 / 9894371914
      </div>
    </body>
  </html>`;
}

export function ReceiptModal({
  order,
  onClose,
}: {
  order: ApiOrder | null;
  onClose: () => void;
}) {
  const [busy, setBusy] = useState(false);

  if (!order) return null;

  const seatLine =
    order.seatLabel ||
    (order.seatCodes && order.seatCodes.length > 0
      ? `Table ${order.seatCodes.join(", ")}`
      : "");

  const handlePrint = async () => {
    setBusy(true);
    try {
      await Print.printAsync({ html: buildReceiptHtml(order) });
    } catch (err) {
      Alert.alert(
        "Print Error",
        err instanceof Error ? err.message : "Could not open iOS Print sheet"
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSharePdf = async () => {
    setBusy(true);
    try {
      const { uri } = await Print.printToFileAsync({
        html: buildReceiptHtml(order),
      });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          mimeType: "application/pdf",
          UTI: "com.adobe.pdf",
          dialogTitle: `Share Bill ${order.orderNumber}`,
        });
      } else {
        const textSummary = [
          `SINGAPORE MESS · Bill ${order.orderNumber}`,
          seatLine ? `Table / Seat: ${seatLine}` : null,
          ...order.items.map(
            (i) =>
              `${i.quantity}x ${i.name}${i.seatCode ? ` [${i.seatCode}]` : ""} - ${formatINR(i.itemTotal)}`
          ),
          `Grand Total: ${formatINR(order.grandTotal)} (${order.paymentMethod} - ${order.paymentStatus})`,
        ]
          .filter(Boolean)
          .join("\n");
        await Share.share({ message: textSummary });
      }
    } catch (err) {
      Alert.alert(
        "Share Error",
        err instanceof Error ? err.message : "Could not share bill"
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>Bill · {order.orderNumber}</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={18} color={THEME.ink} />
            </TouchableOpacity>
          </View>

          <ScrollView style={{ maxHeight: 460 }} showsVerticalScrollIndicator={false}>
            <View style={styles.paper}>
              <View style={styles.paperCenter}>
                <Text style={styles.brand}>SINGAPORE MESS</Text>
                <Text style={styles.brandSub}>
                  Authentic Tamil Nadu Non-Veg Cuisine
                </Text>
                <Text style={styles.addr}>
                  Vaigai Colony, 80 Feet Road, Anna Nagar, Madurai
                </Text>
              </View>

              <View style={styles.dashed} />

              <View style={styles.metaList}>
                <MetaRow label="Bill No" value={order.orderNumber} bold />
                <MetaRow label="Date (IST)" value={formatDateTimeIST(order.createdAt)} />
                <MetaRow
                  label="Order Type"
                  value={`${order.orderType}${
                    order.orderSource === "Customer Online" ? " (Online)" : ""
                  }`}
                />
                {seatLine ? (
                  <MetaRow label="Table / Seat" value={seatLine} bold />
                ) : null}
                {order.customerName ? (
                  <MetaRow label="Customer" value={order.customerName} />
                ) : null}
                {order.customerPhone ? (
                  <MetaRow label="Phone" value={order.customerPhone} />
                ) : null}
                {order.deliveryAddress ? (
                  <MetaRow label="Address" value={order.deliveryAddress} />
                ) : null}
              </View>

              <View style={styles.dashed} />

              <View style={styles.tableHeader}>
                <Text style={[styles.th, { flex: 2.3 }]}>Item</Text>
                <Text style={[styles.th, { flex: 0.6, textAlign: "center" }]}>Qty</Text>
                <Text style={[styles.th, { flex: 0.9, textAlign: "right" }]}>Rate</Text>
                <Text style={[styles.th, { flex: 1, textAlign: "right" }]}>Amt</Text>
              </View>

              {order.items.map((item, i) => (
                <View key={i} style={styles.tr}>
                  <Text style={[styles.td, { flex: 2.3 }]}>
                    {item.name}
                    {item.seatCode ? ` [${item.seatCode}]` : ""}
                  </Text>
                  <Text style={[styles.td, { flex: 0.6, textAlign: "center" }]}>
                    {item.quantity}
                  </Text>
                  <Text style={[styles.td, { flex: 0.9, textAlign: "right" }]}>
                    ₹{item.unitPrice}
                  </Text>
                  <Text
                    style={[
                      styles.td,
                      { flex: 1, textAlign: "right", fontWeight: "700" },
                    ]}
                  >
                    ₹{item.itemTotal}
                  </Text>
                </View>
              ))}

              <View style={styles.dashed} />

              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>GRAND TOTAL</Text>
                <Text style={styles.totalAmt}>{formatINR(order.grandTotal)}</Text>
              </View>
              <Text style={styles.payMeta}>
                Payment: {order.paymentMethod} ({order.paymentStatus})
              </Text>
            </View>
          </ScrollView>

          <View style={styles.actions}>
            <OutlineButton
              title="Share PDF / WhatsApp"
              onPress={handleSharePdf}
              icon={<Share2 size={15} color={THEME.ink} />}
              style={{ flex: 1 }}
            />
            <PrimaryButton
              title="AirPrint Bill"
              loading={busy}
              onPress={handlePrint}
              icon={<Printer size={15} color="#FFFFFF" />}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

function MetaRow({
  label,
  value,
  bold,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <View style={styles.metaRow}>
      <Text style={[styles.metaKey, bold && { fontWeight: "800" }]}>{label}:</Text>
      <Text style={[styles.metaVal, bold && { fontWeight: "800" }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(17,24,39,0.5)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: THEME.card,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    padding: 18,
    paddingBottom: 28,
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sheetTitle: { fontSize: 17, fontWeight: "900", color: THEME.ink },
  closeBtn: {
    padding: 6,
    borderRadius: 99,
    backgroundColor: THEME.inputBg,
  },
  paper: {
    backgroundColor: "#FFFCF7",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 16,
  },
  paperCenter: { alignItems: "center" },
  brand: { fontSize: 16, fontWeight: "900", letterSpacing: 1, color: "#111827" },
  brandSub: { fontSize: 11, fontWeight: "700", color: "#374151", marginTop: 2 },
  addr: { fontSize: 10, color: "#6B7280", marginTop: 2, textAlign: "center" },
  dashed: {
    borderBottomWidth: 1,
    borderStyle: "dashed",
    borderColor: "#D1D5DB",
    marginVertical: 10,
  },
  metaList: { gap: 4 },
  metaRow: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  metaKey: { fontSize: 11.5, color: "#4B5563" },
  metaVal: { fontSize: 11.5, color: "#111827", flexShrink: 1, textAlign: "right" },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: "#D1D5DB",
    paddingBottom: 4,
    marginBottom: 4,
  },
  th: { fontSize: 11, fontWeight: "800", color: "#111827" },
  tr: { flexDirection: "row", paddingVertical: 4 },
  td: { fontSize: 11.5, color: "#1F2937" },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: { fontSize: 13.5, fontWeight: "900", color: "#111827" },
  totalAmt: { fontSize: 16, fontWeight: "900", color: THEME.orangeDark },
  payMeta: { fontSize: 11, color: "#4B5563", marginTop: 4 },
  actions: { flexDirection: "row", gap: 10, marginTop: 14 },
});

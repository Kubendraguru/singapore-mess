/**
 * Formats an online delivery order into a WhatsApp message and generates
 * a direct `https://wa.me/<adminPhone>?text=...` link so the customer sends
 * their booked details straight to the admin's WhatsApp.
 * Optionally dispatches a silent server-side alert if CallMeBot or Meta Cloud
 * credentials are configured in `.env`.
 */

export function normalizeWhatsAppDigits(rawPhone, defaultCountryCode = "91") {
  const digits = String(rawPhone || "").replace(/\D/g, "");
  if (!digits) return "917338790574";
  if (digits.length === 10) return `${defaultCountryCode}${digits}`;
  return digits;
}

export function getAdminWhatsAppNumber() {
  return normalizeWhatsAppDigits(process.env.ADMIN_WHATSAPP_NUMBER || "7338790574");
}

export function formatOrderWhatsAppMessage(order) {
  const itemLines = (order.items || [])
    .map(
      (item) =>
        `• ${item.quantity}x ${item.name} - Rs.${Math.round(Number(item.itemTotal || item.unitPrice * item.quantity))}`
    )
    .join("\n");

  const lines = [
    "*NEW ONLINE ORDER - SINGAPORE MESS*",
    `Order No: ${order.orderNumber}`,
    `Date: ${order.istDate} (IST)`,
    "",
    "*Items Ordered:*",
    itemLines,
    "",
    `*Grand Total:* Rs.${Math.round(Number(order.grandTotal || 0))}`,
    `*Payment:* ${order.paymentMethod} (${order.paymentStatus})`,
    "",
    "*Customer Details:*",
    `Name: ${order.customerName}`,
    `Phone: ${order.customerPhone}`,
    `Delivery Address: ${order.deliveryAddress}`,
  ];

  if (order.notes && String(order.notes).trim()) {
    lines.push(`Notes: ${String(order.notes).trim()}`);
  }

  return lines.join("\n");
}

export function buildCustomerToAdminWhatsAppUrl(order, adminPhone = getAdminWhatsAppNumber()) {
  const normalizedPhone = normalizeWhatsAppDigits(adminPhone);
  const messageText = formatOrderWhatsAppMessage(order);
  return {
    adminPhone: normalizedPhone,
    messageText,
    whatsappUrl: `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(messageText)}`,
  };
}

export async function dispatchAutomatedAdminWhatsApp(order) {
  const { adminPhone, messageText, whatsappUrl } = buildCustomerToAdminWhatsAppUrl(order);

  // Optional automated silent server-to-WhatsApp dispatch if credentials exist
  const callMeBotKey = String(process.env.CALLMEBOT_API_KEY || "").trim();
  const cloudToken = String(process.env.WHATSAPP_CLOUD_TOKEN || "").trim();
  const cloudPhoneId = String(process.env.WHATSAPP_PHONE_NUMBER_ID || "").trim();

  if (cloudToken && cloudPhoneId) {
    try {
      const resp = await fetch(
        `https://graph.facebook.com/v20.0/${cloudPhoneId}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${cloudToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: adminPhone,
            type: "text",
            text: { body: messageText },
          }),
        }
      );
      if (resp.ok) {
        return {
          adminPhone,
          messageText,
          whatsappUrl,
          automatedSent: true,
          provider: "meta-cloud",
        };
      }
    } catch {
      // Non-blocking fallback to customer click-to-chat URL
    }
  }

  if (callMeBotKey) {
    try {
      const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(
        `+${adminPhone}`
      )}&text=${encodeURIComponent(messageText)}&apikey=${encodeURIComponent(callMeBotKey)}`;
      const resp = await fetch(url);
      if (resp.ok) {
        return {
          adminPhone,
          messageText,
          whatsappUrl,
          automatedSent: true,
          provider: "callmebot",
        };
      }
    } catch {
      // Non-blocking fallback to customer click-to-chat URL
    }
  }

  return {
    adminPhone,
    messageText,
    whatsappUrl,
    automatedSent: false,
    provider: null,
  };
}

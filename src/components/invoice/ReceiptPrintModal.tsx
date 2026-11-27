import React, { useMemo } from 'react';
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Icon } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import * as Haptics from 'expo-haptics';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { InvoiceBrand } from '@/contexts/currency';
import { InvoiceData } from '@/utils/invoiceTemplates';

interface ReceiptPrintModalProps {
  visible: boolean;
  onClose: () => void;
  invoice: InvoiceData;
  currencySymbol?: string;
  brand?: InvoiceBrand;
}

export default function ReceiptPrintModal({
  visible,
  onClose,
  invoice,
  currencySymbol = '$',
  brand,
}: ReceiptPrintModalProps) {
  const insets = useSafeAreaInsets();

  const htmlContent = useMemo(() => {
    return generateReceiptAnimationHtml(invoice, currencySymbol, brand);
  }, [invoice, currencySymbol, brand]);

  const printableHtml = useMemo(() => {
    return generatePrintableReceiptHtml(invoice, currencySymbol, brand);
  }, [invoice, currencySymbol, brand]);

  const handleNativePrint = async () => {
    try {
      if (Platform.OS !== 'web') {
        Haptics.selectionAsync();
      }
      if (Platform.OS === 'web') {
        window.print();
        return;
      }
      await Print.printAsync({
        html: printableHtml,
      });
    } catch (e: any) {
      if (!e?.message?.includes('cancelled') && !e?.message?.includes('canceled')) {
        Alert.alert('Print Error', e?.message || 'Could not detect printer.');
      }
    }
  };

  const handleSavePdfFile = async () => {
    try {
      if (Platform.OS !== 'web') {
        Haptics.selectionAsync();
      }
      const { uri } = await Print.printToFileAsync({
        html: printableHtml,
      });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          UTI: '.pdf',
          mimeType: 'application/pdf',
          dialogTitle: `Save Receipt ${invoice.invoiceNumber || ''}`,
        });
      } else {
        Alert.alert('Receipt Generated', 'PDF generated successfully.');
      }
    } catch (e: any) {
      Alert.alert('Save Error', e?.message || 'Could not save receipt.');
    }
  };

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'close') {
        onClose();
      } else if (data.type === 'actual_print') {
        handleNativePrint();
      } else if (data.type === 'save_file') {
        handleSavePdfFile();
      } else if (data.type === 'haptic' && Platform.OS !== 'web') {
        if (data.style === 'heavy') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        } else if (data.style === 'medium') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        } else {
          Haptics.selectionAsync();
        }
      }
    } catch {
      // Ignore JSON parse errors
    }
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Header Bar with Quick Action Buttons */}
        <View style={styles.topHeader}>
          <View style={styles.headerLeft}>
            <Icon source="printer-pos" size={24} color="#2b2219" />
            <Text style={styles.headerTitle}>Thermal Receipt Printer</Text>
          </View>
          <View style={styles.headerRight}>
            <Pressable
              onPress={handleNativePrint}
              hitSlop={8}
              style={({ pressed }) => [
                styles.headerActionButton,
                pressed && { opacity: 0.7, transform: [{ scale: 0.95 }] },
              ]}
              accessibilityLabel="Open Printer Dialog"
            >
              <Icon source="printer" size={20} color="#2b2219" />
            </Pressable>
            <Pressable
              onPress={handleSavePdfFile}
              hitSlop={8}
              style={({ pressed }) => [
                styles.headerActionButton,
                pressed && { opacity: 0.7, transform: [{ scale: 0.95 }] },
              ]}
              accessibilityLabel="Save / Share Receipt PDF"
            >
              <Icon source="share-variant-outline" size={20} color="#2b2219" />
            </Pressable>
            <Pressable
              onPress={onClose}
              hitSlop={12}
              style={({ pressed }) => [
                styles.closeButton,
                pressed && { opacity: 0.7, transform: [{ scale: 0.95 }] },
              ]}
              accessibilityLabel="Close"
            >
              <Icon source="close" size={22} color="#2b2219" />
            </Pressable>
          </View>
        </View>

        {/* Animation Stage via WebView / iframe */}
        <View style={styles.webViewContainer}>
          {Platform.OS === 'web' ? (
            <iframe
              srcDoc={htmlContent}
              style={{
                width: '100%',
                height: '100%',
                border: 'none',
                backgroundColor: '#ffffff',
              }}
              title="Receipt Print Animation"
            />
          ) : (
            <WebView
              originWhitelist={['*']}
              source={{ html: htmlContent }}
              style={styles.webView}
              javaScriptEnabled={true}
              domStorageEnabled={true}
              allowsInlineMediaPlayback={true}
              mediaPlaybackRequiresUserAction={false}
              onMessage={handleMessage}
              scrollEnabled={true}
              bounces={false}
              overScrollMode="never"
            />
          )}
        </View>
      </View>
    </Modal>
  );
}

function formatDateDisplay(dateStr?: string): string {
  if (!dateStr) return 'RECENT TRANSACTION';
  try {
    const d = new Date(dateStr);
    const day = d.getDate();
    const month = d.toLocaleString('en-US', { month: 'short' }).toUpperCase();
    const year = d.getFullYear();
    return `${day} ${month} ${year}`;
  } catch {
    return dateStr.toUpperCase();
  }
}

function generatePrintableReceiptHtml(
  invoice: InvoiceData,
  sym: string,
  brand?: InvoiceBrand
): string {
  const businessName = brand?.businessName || invoice.businessName || 'SUBTRACK';
  const tagline = brand?.tagline || invoice.businessTagline || 'OFFICIAL RECEIPT';
  const dateFormatted = formatDateDisplay(invoice.date);
  const invNumber = invoice.invoiceNumber || `INV-${(invoice.id || '').slice(0, 8).toUpperCase()}`;
  const barcodeNumber = `TXN-${(invoice.id || '8849204192').replace(/[^a-zA-Z0-9]/g, '').slice(0, 10).toUpperCase()}`;

  const items = (invoice.items && invoice.items.length > 0)
    ? invoice.items.map(item => `
      <tr>
        <td style="padding: 6px 0; font-size: 13px; color: #222;">
          <strong>${item.qty > 1 ? `${item.qty}x ` : ''}${item.name}</strong>
          ${item.description ? `<br/><span style="font-size: 11px; color: #666;">${item.description}</span>` : ''}
        </td>
        <td style="padding: 6px 0; text-align: right; font-size: 13px; font-weight: 600; color: #111;">
          ${sym}${(Number(item.price) * (Number(item.qty) || 1)).toFixed(2)}
        </td>
      </tr>
    `).join('')
    : `
      <tr>
        <td style="padding: 6px 0; font-size: 13px;">Services</td>
        <td style="padding: 6px 0; text-align: right; font-size: 13px; font-weight: 600;">${sym}${Number(invoice.total || 0).toFixed(2)}</td>
      </tr>
    `;

  const subtotal = invoice.subtotal !== undefined ? Number(invoice.subtotal) : Number(invoice.total);
  const taxRate = typeof invoice.taxRate === 'number' ? invoice.taxRate : 0;
  const taxAmount = typeof invoice.taxAmount === 'number' ? invoice.taxAmount : (subtotal * (taxRate / 100));
  const discountAmount = typeof invoice.discountAmount === 'number' ? invoice.discountAmount : 0;
  const grandTotal = typeof invoice.total === 'number' ? invoice.total : (subtotal + taxAmount - discountAmount);
  const clientName = invoice.clientName ? `<div style="font-size: 12px; color: #555; margin-top: 4px;">BILL TO: <strong>${invoice.clientName}</strong></div>` : '';

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Receipt ${invNumber}</title>
  <style>
    @page {
      margin: 8mm;
      size: auto;
    }
    body {
      font-family: 'Courier New', Courier, monospace, -apple-system, sans-serif;
      color: #111;
      background: #fff;
      margin: 0 auto;
      max-width: 360px;
      padding: 16px;
    }
    .text-center { text-align: center; }
    .text-right { text-align: right; }
    .bold { font-weight: bold; }
    .divider { border-top: 1px dashed #444; margin: 12px 0; }
    .double-divider { border-top: 2px dashed #111; margin: 14px 0; }
    table { width: 100%; border-collapse: collapse; }
  </style>
</head>
<body>
  <div class="text-center">
    <h2 style="margin: 0; font-size: 18px; letter-spacing: 1px;">${businessName}</h2>
    <div style="font-size: 12px; color: #555; margin-top: 2px;">${tagline}</div>
    <div style="font-size: 12px; margin-top: 6px; font-weight: bold;">${invNumber}</div>
    <div style="font-size: 11px; color: #666; margin-top: 2px;">${dateFormatted} | ${(invoice.status || 'PAID').toUpperCase()}</div>
    ${clientName}
  </div>

  <div class="divider"></div>

  <table>
    <tbody>
      ${items}
    </tbody>
  </table>

  <div class="divider"></div>

  <table>
    <tbody>
      <tr>
        <td style="font-size: 12px; color: #555;">Subtotal</td>
        <td class="text-right" style="font-size: 12px;">${sym}${subtotal.toFixed(2)}</td>
      </tr>
      ${discountAmount > 0 ? `
      <tr>
        <td style="font-size: 12px; color: #059669;">Discount</td>
        <td class="text-right" style="font-size: 12px; color: #059669;">-${sym}${discountAmount.toFixed(2)}</td>
      </tr>` : ''}
      ${taxAmount > 0 ? `
      <tr>
        <td style="font-size: 12px; color: #555;">Tax (${taxRate}%)</td>
        <td class="text-right" style="font-size: 12px;">${sym}${taxAmount.toFixed(2)}</td>
      </tr>` : ''}
      <tr>
        <td style="padding-top: 8px; font-size: 15px; font-weight: bold;">TOTAL</td>
        <td class="text-right" style="padding-top: 8px; font-size: 16px; font-weight: bold;">${sym}${grandTotal.toFixed(2)}</td>
      </tr>
    </tbody>
  </table>

  <div class="double-divider"></div>

  <div class="text-center" style="font-size: 11px; color: #444;">
    <div>THANK YOU FOR YOUR BUSINESS!</div>
    <div style="margin-top: 8px; letter-spacing: 2px; font-size: 10px;">${barcodeNumber}</div>
  </div>
</body>
</html>`;
}

function generateReceiptAnimationHtml(
  invoice: InvoiceData,
  sym: string,
  brand?: InvoiceBrand
): string {
  const businessName = brand?.businessName || invoice.businessName || 'SUBTRACK';
  const tagline = brand?.tagline || invoice.businessTagline || 'OFFICIAL INVOICE RECEIPT';
  const dateFormatted = formatDateDisplay(invoice.date);
  const statusFormatted = (invoice.status || 'PAID').toUpperCase();
  const metaLine = `${dateFormatted} | ${statusFormatted}`;
  const invNumber = invoice.invoiceNumber || `INV-${(invoice.id || '').slice(0, 8).toUpperCase()}`;
  const barcodeNumber = `TXN-${(invoice.id || '8849204192').replace(/[^a-zA-Z0-9]/g, '').slice(0, 10).toUpperCase()}`;

  const items = (invoice.items && invoice.items.length > 0)
    ? invoice.items.map(item => ({
        name: `${item.qty > 1 ? `${item.qty}X ` : ''}${item.name}`,
        price: Number(item.price) * (Number(item.qty) || 1),
      }))
    : [
        { name: '1X Services', price: Number(invoice.total) || 0 },
      ];

  const subtotal = invoice.subtotal !== undefined ? Number(invoice.subtotal) : Number(invoice.total);
  const taxRate = typeof invoice.taxRate === 'number' ? invoice.taxRate : 0;
  const taxAmount = typeof invoice.taxAmount === 'number' ? invoice.taxAmount : (subtotal * (taxRate / 100));
  const discountAmount = typeof invoice.discountAmount === 'number' ? invoice.discountAmount : 0;
  const grandTotal = typeof invoice.total === 'number' ? invoice.total : (subtotal + taxAmount - discountAmount);
  const amountPaid = typeof invoice.amountPaid === 'number' ? invoice.amountPaid : 0;
  const balanceDue = typeof invoice.balanceDue === 'number' ? invoice.balanceDue : 0;
  const clientName = invoice.clientName || '';
  const logoUri = brand?.logoUri || invoice.logoUri || '';

  const receiptDataJson = JSON.stringify({
    company: businessName.toUpperCase(),
    header: tagline.toUpperCase(),
    clientName,
    meta: metaLine,
    invNumber,
    barcodeNumber,
    currencySymbol: sym,
    taxRate,
    taxAmount,
    discountAmount,
    subtotal,
    grandTotal,
    amountPaid,
    balanceDue,
    logoUri,
    items,
  });

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>Receipt Printer</title>
  
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">

  <style>
    :root {
      --bg-primary: #ffffff;
      --text-dark: #1a1a1a;
      --text-muted: #777777;
      --paper-bg: #fafaf8;
      --paper-ink: #222222;
      --paper-subtle: #666666;
      --paper-border: #e0e0e0;
      --font-ui: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      --font-mono: 'JetBrains Mono', 'Courier New', monospace;
      --shadow-paper: 
        0 1px 2px rgba(0, 0, 0, 0.06),
        0 4px 12px rgba(0, 0, 0, 0.06),
        0 16px 40px rgba(0, 0, 0, 0.08),
        0 32px 70px -10px rgba(0, 0, 0, 0.10);
      --shadow-slot: inset 0 6px 12px rgba(25, 12, 2, 0.95), inset 0 -1px 2px rgba(255, 255, 255, 0.2);
    }

    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-tap-highlight-color: transparent;
    }

    html, body {
      width: 100%;
      min-height: 100%;
      background: #ffffff !important;
      font-family: var(--font-ui);
      color: var(--text-dark);
      overflow-x: hidden;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }

    .app-viewport {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-start;
      padding: 1.8rem 1rem 5rem 1rem;
      background: #ffffff !important;
      position: relative;
    }

    /* Printer Stage & Metallic 3D Dispenser */
    .printer-stage {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-start;
      width: 100%;
      max-width: 480px;
      position: relative;
      margin-top: 0.25rem;
    }

    .machine-unit {
      width: 360px;
      max-width: 95vw;
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      z-index: 30;
      cursor: pointer;
    }

    .machine-hood-top {
      width: 100%;
      height: 44px;
      border-radius: 16px 16px 4px 4px;
      background: linear-gradient(180deg, 
        #ffffff 0%, 
        #fbf4e8 15%, 
        #e9cf9f 45%, 
        #d19e54 75%, 
        #b37f35 100%
      );
      box-shadow: 
        0 -2px 6px rgba(255, 255, 255, 0.9),
        0 10px 20px rgba(179, 127, 53, 0.28),
        inset 0 2px 2px rgba(255, 255, 255, 0.9),
        inset 0 -2px 4px rgba(105, 68, 16, 0.45);
      position: relative;
      overflow: hidden;
      z-index: 25;
    }

    .hood-highlight {
      position: absolute;
      top: 3px;
      left: 5%;
      width: 90%;
      height: 6px;
      background: linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.95) 50%, rgba(255,255,255,0) 100%);
      border-radius: 999px;
      filter: blur(1px);
    }

    .machine-slot-slit {
      width: 90%;
      height: 12px;
      margin-top: -6px;
      background: #0f0a03;
      border-radius: 2px;
      box-shadow: var(--shadow-slot);
      position: relative;
      z-index: 5;
    }

    .cutter-blade-flash {
      position: absolute;
      top: 40px;
      left: 50%;
      transform: translateX(-50%);
      width: 90%;
      height: 3px;
      background: linear-gradient(90deg, rgba(255,255,255,0) 0%, #ffffff 50%, rgba(255,255,255,0) 100%);
      box-shadow: 0 0 10px #ffffff;
      z-index: 35;
      opacity: 0;
      pointer-events: none;
    }

    .cutter-blade-flash.active {
      animation: cutterBladeFlash 0.35s ease-out forwards;
    }

    @keyframes cutterBladeFlash {
      0% { opacity: 0; transform: translateX(-50%) scaleX(0.1); }
      50% { opacity: 1; transform: translateX(-50%) scaleX(1); }
      100% { opacity: 0; transform: translateX(-50%) scaleX(1); }
    }

    .machine-hood-bottom {
      width: 100%;
      height: 14px;
      margin-top: -4px;
      border-radius: 0 0 14px 14px;
      background: linear-gradient(180deg, #9e6d2b 0%, #d8b478 40%, #fff7ea 100%);
      box-shadow: 0 8px 18px rgba(0, 0, 0, 0.05);
      position: relative;
      z-index: 10;
    }

    .hood-shadow {
      width: 100%;
      height: 100%;
      background: linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0) 100%);
    }

    /* Paper Viewport & Drop Shadows */
    .paper-viewport {
      position: absolute;
      top: 40px;
      left: 50%;
      transform: translateX(-50%);
      width: 340px;
      max-width: 90vw;
      clip-path: inset(0px -50px -1200px -50px);
      z-index: 8;
      padding-bottom: 20px;
      perspective: 1200px;
      perspective-origin: 50% 0%;
      filter: drop-shadow(0 18px 36px rgba(20, 15, 5, 0.16)) drop-shadow(0 4px 12px rgba(20, 15, 5, 0.08));
    }

    /* Receipt Paper Component */
    .receipt-paper-wrapper {
      width: 310px;
      max-width: 86vw;
      margin: 0 auto;
      background-color: var(--paper-bg);
      position: relative;
      transform-origin: top center;
      transform-style: preserve-3d;
      transition: transform 2.5s cubic-bezier(0.16, 1, 0.3, 1);
      will-change: transform, opacity;
      user-select: none;
      cursor: pointer;
      clip-path: polygon(
        0% 0%, 100% 0%,
        100% calc(100% - 8px),
        98.33% 100%, 96.67% calc(100% - 8px),
        95.00% 100%, 93.33% calc(100% - 8px),
        91.67% 100%, 90.00% calc(100% - 8px),
        88.33% 100%, 86.67% calc(100% - 8px),
        85.00% 100%, 83.33% calc(100% - 8px),
        81.67% 100%, 80.00% calc(100% - 8px),
        78.33% 100%, 76.67% calc(100% - 8px),
        75.00% 100%, 73.33% calc(100% - 8px),
        71.67% 100%, 70.00% calc(100% - 8px),
        68.33% 100%, 66.67% calc(100% - 8px),
        65.00% 100%, 63.33% calc(100% - 8px),
        61.67% 100%, 60.00% calc(100% - 8px),
        58.33% 100%, 56.67% calc(100% - 8px),
        55.00% 100%, 53.33% calc(100% - 8px),
        51.67% 100%, 50.00% calc(100% - 8px),
        48.33% 100%, 46.67% calc(100% - 8px),
        45.00% 100%, 43.33% calc(100% - 8px),
        41.67% 100%, 40.00% calc(100% - 8px),
        38.33% 100%, 36.67% calc(100% - 8px),
        35.00% 100%, 33.33% calc(100% - 8px),
        31.67% 100%, 30.00% calc(100% - 8px),
        28.33% 100%, 26.67% calc(100% - 8px),
        25.00% 100%, 23.33% calc(100% - 8px),
        21.67% 100%, 20.00% calc(100% - 8px),
        18.33% 100%, 16.67% calc(100% - 8px),
        15.00% 100%, 13.33% calc(100% - 8px),
        11.67% 100%, 10.00% calc(100% - 8px),
        8.33% 100%, 6.67% calc(100% - 8px),
        5.00% 100%, 3.33% calc(100% - 8px),
        1.67% 100%, 0% calc(100% - 8px)
      );
    }

    .receipt-paper-wrapper:hover {
      filter: brightness(0.99);
    }

    .receipt-paper-wrapper::before {
      content: '';
      position: absolute;
      inset: 0;
      background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
      opacity: 0.025;
      pointer-events: none;
      z-index: 1;
    }

    .receipt-paper-wrapper::after {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.45) 0%,
        rgba(255, 255, 255, 0.15) 35%,
        rgba(0, 0, 0, 0.02) 75%,
        rgba(0, 0, 0, 0.05) 100%
      );
      pointer-events: none;
      z-index: 3;
    }

    .receipt-paper-wrapper.retracted {
      transform: translateY(-93%) rotateX(-16deg) translateZ(-25px);
    }

    .receipt-paper-wrapper.printed {
      transform: translateY(0%) rotateX(0deg) translateZ(0px);
    }

    .receipt-paper-wrapper.printing-smooth {
      animation: printSmooth3D 2.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    @keyframes printSmooth3D {
      0% {
        transform: translateY(-93%) rotateX(-18deg) translateZ(-30px) scale(0.97);
        opacity: 0.4;
      }
      20% {
        transform: translateY(-70%) rotateX(-12deg) translateZ(20px) scale(0.985);
        opacity: 0.85;
      }
      45% {
        transform: translateY(-40%) rotateX(-6deg) translateZ(26px) scale(0.995);
        opacity: 1;
      }
      75% {
        transform: translateY(-12%) rotateX(-2deg) translateZ(10px) scale(1);
      }
      90% {
        transform: translateY(1%) rotateX(0.8deg) translateZ(2px) scale(1);
      }
      100% {
        transform: translateY(0%) rotateX(0deg) translateZ(0px) scale(1);
        opacity: 1;
      }
    }

    .receipt-paper-wrapper.tearing {
      animation: paperTearAway 0.55s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
      pointer-events: none;
      transform-origin: top right;
    }

    @keyframes paperTearAway {
      0% {
        transform: translateY(0) translateX(0) rotate(0deg);
        opacity: 1;
      }
      20% {
        transform: translateY(6px) translateX(18px) rotate(-3deg);
        opacity: 1;
      }
      50% {
        transform: translateY(14px) translateX(55px) rotate(-8deg) scale(0.98);
        opacity: 0.8;
      }
      100% {
        transform: translateY(22px) translateX(110px) rotate(-14deg) scale(0.94);
        opacity: 0;
      }
    }

    /* Thermal Receipt Content */
    .receipt-content {
      padding: 1.3rem 1.15rem 1.6rem 1.15rem;
      font-family: var(--font-mono);
      color: var(--paper-ink);
      position: relative;
      z-index: 2;
    }

    .receipt-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      margin-bottom: 1rem;
    }

    .header-brand-info {
      display: flex;
      flex-direction: column;
      gap: 0.15rem;
      width: 72%;
    }

    .brand-company-name {
      font-size: 0.82rem;
      font-weight: 800;
      letter-spacing: 0.04em;
      color: #0b4f8a;
      font-family: var(--font-mono);
    }

    .payment-title {
      font-size: 0.65rem;
      font-weight: 600;
      letter-spacing: 0.04em;
      color: #555555;
      line-height: 1.25;
      font-family: var(--font-mono);
    }

    .client-title {
      font-size: 0.62rem;
      font-weight: 500;
      color: #777777;
      margin-top: 0.1rem;
    }

    .logo-badge {
      width: 44px;
      height: 44px;
      border-radius: 8px;
      overflow: hidden;
      background: #ffffff;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2px;
    }

    .brand-logo-img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }

    .receipt-amount-section {
      margin-bottom: 1rem;
    }

    .receipt-amount {
      font-size: 1.6rem;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: #111111;
      line-height: 1.1;
      margin-bottom: 0.25rem;
      font-family: var(--font-mono);
    }

    .receipt-meta {
      font-size: 0.60rem;
      font-weight: 500;
      color: #888888;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      font-family: var(--font-mono);
    }

    .receipt-divider {
      width: 100%;
      height: 0;
      border-bottom: 1px dashed #cccccc;
      margin: 0.75rem 0;
    }

    .receipt-items-list {
      display: flex;
      flex-direction: column;
      gap: 0.55rem;
    }

    .receipt-item-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.74rem;
      font-weight: 500;
      font-family: var(--font-mono);
    }

    .receipt-item-row .item-name {
      color: #333333;
      max-width: 68%;
      word-break: break-word;
    }

    .receipt-item-row .item-price {
      font-weight: 600;
      color: #222222;
    }

    .receipt-totals-section {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      font-size: 0.74rem;
      font-family: var(--font-mono);
    }

    .total-row {
      display: flex;
      justify-content: space-between;
      color: #777777;
      font-weight: 500;
    }

    .receipt-grand-total {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 0.5rem;
      padding-top: 0.5rem;
      border-top: 1px solid #cccccc;
      font-weight: 700;
      font-size: 0.80rem;
      color: #111111;
    }

    .receipt-footer {
      text-align: center;
      margin-top: 0.75rem;
      padding-top: 0.4rem;
      font-family: var(--font-mono);
    }

    .footer-msg {
      font-size: 0.65rem;
      font-weight: 600;
      letter-spacing: 0.1em;
      color: #555555;
      margin-bottom: 0.6rem;
    }

    .barcode-graphic {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.15rem;
      opacity: 0.75;
    }

    .barcode-lines {
      width: 75%;
      height: 26px;
      background: repeating-linear-gradient(
        90deg,
        #222 0px,
        #222 1.5px,
        transparent 1.5px,
        transparent 3px,
        #222 3px,
        #222 4px,
        transparent 4px,
        transparent 5.5px,
        #222 5.5px,
        #222 8px,
        transparent 8px,
        transparent 9.5px
      );
    }

    .barcode-num {
      font-size: 0.50rem;
      font-weight: 400;
      letter-spacing: 0.14em;
      color: #888888;
    }

    .serrated-edge {
      width: 100%;
      height: 10px;
    }

    /* Centered Action Status & Dynamic Layout Spacing */
    .stage-info {
      margin-top: 3.5rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      z-index: 40;
      transition: margin-top 0.6s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .printer-stage.has-printed .stage-info {
      margin-top: 28rem;
    }

    .status-heading {
      font-size: 1.45rem;
      font-weight: 700;
      color: #2b2219;
      letter-spacing: -0.02em;
      margin-bottom: 0.25rem;
      font-family: var(--font-ui);
    }

    .status-subtext {
      font-size: 0.86rem;
      color: #827566;
      margin-bottom: 1.3rem;
      font-family: var(--font-ui);
    }

    .centered-action-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 0.65rem;
    }

    /* Print to Real Printer Button */
    .print-action-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.55rem;
      padding: 0.78rem 1.6rem;
      border-radius: 12px;
      border: 1px solid #2b2219;
      background: #2b2219;
      box-shadow: 0 6px 18px rgba(43, 34, 25, 0.2), 0 2px 4px rgba(0, 0, 0, 0.05);
      font-family: var(--font-ui);
      font-size: 0.92rem;
      font-weight: 700;
      color: #ffffff;
      cursor: pointer;
      transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .print-action-btn:hover {
      background: #44372a;
      transform: translateY(-2px);
      box-shadow: 0 10px 24px rgba(43, 34, 25, 0.28);
    }

    .secondary-action-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      padding: 0.75rem 1.15rem;
      border-radius: 12px;
      border: 1px solid #d9ccb8;
      background: #ffffff;
      font-family: var(--font-ui);
      font-size: 0.85rem;
      font-weight: 600;
      color: #4a3d31;
      cursor: pointer;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.03);
      transition: all 0.22s ease;
    }

    .secondary-action-btn:hover {
      background: #f7f2ea;
      border-color: #c4b094;
      transform: translateY(-2px);
    }

    .tear-action-btn {
      border: 1px dashed #cfbeaa;
      background: rgba(250, 245, 235, 0.8);
      color: #735a45;
    }

    .tear-action-btn:hover {
      background: #ecc588;
      color: #2b2118;
      border-color: transparent;
    }

    .hidden {
      display: none !important;
    }
  </style>
</head>
<body>

  <div class="app-viewport">

    <!-- Main Stage -->
    <main class="printer-stage">
      
      <!-- Unified Metallic Gold 3D Dispenser Machine -->
      <div class="machine-unit" id="machineHoodUnit" title="Tap to print">
        
        <!-- Top 3D Metallic Hood Bar -->
        <div class="machine-hood-top">
          <div class="hood-highlight"></div>
        </div>

        <!-- Dark Slit Mouth where receipt feeds out -->
        <div class="machine-slot-slit"></div>

        <!-- Cutter Blade Flash Effect -->
        <div class="cutter-blade-flash" id="cutterBladeFlash"></div>

        <!-- Bottom Machine Lip Base -->
        <div class="machine-hood-bottom">
          <div class="hood-shadow"></div>
        </div>

        <!-- Paper Viewport Container (Clips paper above slit line) -->
        <div class="paper-viewport" id="paperViewport">
          
          <!-- Animated Paper Component -->
          <div class="receipt-paper-wrapper retracted" id="receiptPaper" title="Tap receipt to print">
            
            <div class="receipt-content">
              <!-- Receipt Header & Brand Logo Stamp -->
              <div class="receipt-header">
                <div class="header-brand-info">
                  <div class="brand-company-name" id="dispCompanyName">SUBTRACK</div>
                  <div class="payment-title" id="dispHeaderTitle">OFFICIAL INVOICE RECEIPT</div>
                  <div class="client-title" id="dispClientName"></div>
                </div>
                <div class="logo-badge" id="logoBadge">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#0b4f8a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
                    <polyline points="2 17 12 22 22 17"></polyline>
                    <polyline points="2 12 12 17 22 12"></polyline>
                  </svg>
                </div>
              </div>

              <!-- Big Total Display -->
              <div class="receipt-amount-section">
                <div class="receipt-amount" id="dispTotalAmount">$0.00</div>
                <div class="receipt-meta" id="dispMeta">RECENT TRANSACTION | PAID</div>
              </div>

              <div class="receipt-divider"></div>

              <!-- Items Breakdown -->
              <div class="receipt-items-list" id="dispItemsList">
                <!-- Injected via JS -->
              </div>

              <div class="receipt-divider"></div>

              <!-- Subtotal & Grand Total -->
              <div class="receipt-totals-section">
                <div class="total-row" id="rowSubtotal">
                  <span>Subtotal</span>
                  <span id="dispSubtotal">$0.00</span>
                </div>
                <div class="total-row" id="rowDiscount" style="display:none; color:#059669;">
                  <span>Discount</span>
                  <span id="dispDiscount">-$0.00</span>
                </div>
                <div class="total-row" id="rowTax" style="display:none;">
                  <span>Tax (<span id="dispTaxRate">0</span>%)</span>
                  <span id="dispTax">$0.00</span>
                </div>
                
                <div class="receipt-grand-total">
                  <span>TOTAL</span>
                  <span id="dispGrandTotal">$0.00</span>
                </div>

                <div class="total-row" id="rowPaid" style="display:none; color:#059669; font-weight:600; margin-top:4px;">
                  <span>Amount Paid</span>
                  <span id="dispPaid">$0.00</span>
                </div>
                <div class="total-row" id="rowBalance" style="display:none; color:#d97706; font-weight:700;">
                  <span>Balance Due</span>
                  <span id="dispBalance">$0.00</span>
                </div>
              </div>

              <!-- Footer Greeting & Barcode -->
              <div class="receipt-footer">
                <div class="footer-msg">THANK YOU FOR YOUR BUSINESS!</div>
                <div class="barcode-graphic">
                  <div class="barcode-lines"></div>
                  <div class="barcode-num" id="dispBarcodeNum">TXN-8849204192</div>
                </div>
              </div>

            </div>

            <!-- Shift Cutter Edge -->
            <div class="serrated-edge"></div>

          </div>

        </div>

      </div>

      <!-- Action Status & Centered Controls Below Machine -->
      <section class="stage-info" id="stageInfo">
        <h1 class="status-heading" id="statusTitle">Invoice Receipt</h1>
        <p class="status-subtext" id="statusSub">Printing receipt...</p>

        <!-- Action Buttons -->
        <div class="centered-action-bar">
          <!-- Real Print Button (Invokes system printer dialog / printer detection) -->
          <button class="print-action-btn" id="btnActualPrint">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="6 9 6 2 18 2 18 9"></polyline>
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
              <rect x="6" y="14" width="12" height="8"></rect>
            </svg>
            <span id="btnPrintText">Print to Printer</span>
          </button>

          <!-- Save / Share PDF File -->
          <button class="secondary-action-btn" id="btnSaveFile">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            <span>Save PDF</span>
          </button>

          <!-- Re-roll animation -->
          <button class="secondary-action-btn" id="btnRerollAnimation" title="Replay print animation">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="1 4 1 10 7 10"></polyline>
              <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>
            </svg>
            <span>Replay</span>
          </button>

          <!-- Tear / Rip receipt -->
          <button class="secondary-action-btn tear-action-btn hidden" id="btnTearReceipt">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="16" y1="13" x2="8" y2="13"></line>
              <line x1="16" y1="17" x2="8" y2="17"></line>
              <polyline points="10 9 9 9 8 9"></polyline>
            </svg>
            <span>Tear</span>
          </button>
        </div>
      </section>

    </main>

  </div>

  <script>
    // Real Invoice Data Injected Directly
    const receiptData = ${receiptDataJson};

    let isPrinting = false;
    let isPrinted = false;
    let soundEnabled = true;

    // DOM Elements
    const printerStage = document.querySelector('.printer-stage');
    const machineHoodUnit = document.getElementById('machineHoodUnit');
    const receiptPaper = document.getElementById('receiptPaper');
    const cutterBladeFlash = document.getElementById('cutterBladeFlash');
    const btnActualPrint = document.getElementById('btnActualPrint');
    const btnSaveFile = document.getElementById('btnSaveFile');
    const btnRerollAnimation = document.getElementById('btnRerollAnimation');
    const btnTearReceipt = document.getElementById('btnTearReceipt');
    const statusTitle = document.getElementById('statusTitle');
    const statusSub = document.getElementById('statusSub');

    // Display Elements
    const dispCompanyName = document.getElementById('dispCompanyName');
    const dispHeaderTitle = document.getElementById('dispHeaderTitle');
    const dispClientName = document.getElementById('dispClientName');
    const dispTotalAmount = document.getElementById('dispTotalAmount');
    const dispMeta = document.getElementById('dispMeta');
    const dispItemsList = document.getElementById('dispItemsList');
    const dispSubtotal = document.getElementById('dispSubtotal');
    const rowDiscount = document.getElementById('rowDiscount');
    const dispDiscount = document.getElementById('dispDiscount');
    const rowTax = document.getElementById('rowTax');
    const dispTax = document.getElementById('dispTax');
    const dispTaxRate = document.getElementById('dispTaxRate');
    const dispGrandTotal = document.getElementById('dispGrandTotal');
    const rowPaid = document.getElementById('rowPaid');
    const dispPaid = document.getElementById('dispPaid');
    const rowBalance = document.getElementById('rowBalance');
    const dispBalance = document.getElementById('dispBalance');
    const dispBarcodeNum = document.getElementById('dispBarcodeNum');
    const logoBadge = document.getElementById('logoBadge');

    // Web Audio Synthesizer
    let audioCtx = null;

    function initAudio() {
      if (!audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) audioCtx = new AudioContext();
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
    }

    function sendNativeMessage(msgObj) {
      if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
        window.ReactNativeWebView.postMessage(JSON.stringify(msgObj));
      }
    }

    function playPrinterSound(motionDurationMs) {
      if (!soundEnabled) return;
      initAudio();
      if (!audioCtx) return;

      const now = audioCtx.currentTime;
      const duration = motionDurationMs / 1000;

      const bufferSize = Math.floor(audioCtx.sampleRate * duration);
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const output = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = audioCtx.createBufferSource();
      whiteNoise.buffer = buffer;

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(650, now);
      filter.Q.setValueAtTime(3.5, now);

      const gainNode = audioCtx.createGain();
      const peakGain = 0.05;
      gainNode.gain.setValueAtTime(0.001, now);
      gainNode.gain.linearRampToValueAtTime(peakGain, now + 0.08);
      gainNode.gain.setValueAtTime(peakGain, now + duration - 0.12);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      whiteNoise.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      whiteNoise.start(now);
      whiteNoise.stop(now + duration);
    }

    function playTearSound() {
      if (!soundEnabled) return;
      initAudio();
      if (!audioCtx) return;

      const now = audioCtx.currentTime;
      const duration = 0.35;
      const bufferSize = Math.floor(audioCtx.sampleRate * duration);
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const output = buffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.06));
      }

      const noise = audioCtx.createBufferSource();
      noise.buffer = buffer;

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(1400, now);

      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);

      noise.start(now);
      noise.stop(now + duration);
    }

    function triggerRolloutAnimation() {
      if (isPrinting) return;

      receiptPaper.classList.remove('tearing', 'retracted', 'printed', 'printing-smooth');
      cutterBladeFlash.classList.remove('active');

      void receiptPaper.offsetWidth;

      isPrinting = true;
      printerStage.classList.add('has-printed');
      statusTitle.textContent = "Printing...";
      statusSub.textContent = "Dispensing official receipt...";

      const animDuration = 2500;
      playPrinterSound(animDuration);
      sendNativeMessage({ type: 'haptic', style: 'medium' });

      receiptPaper.classList.add('printing-smooth');

      setTimeout(() => {
        receiptPaper.classList.remove('printing-smooth');
        receiptPaper.classList.add('printed');
        
        isPrinting = false;
        isPrinted = true;
        
        btnTearReceipt.classList.remove('hidden');
        
        statusTitle.textContent = "Receipt Ready";
        statusSub.textContent = "Tap receipt or choose an action below:";
        sendNativeMessage({ type: 'haptic', style: 'selection' });
      }, animDuration);
    }

    function triggerTear() {
      if (!isPrinted || isPrinting) return;

      playTearSound();
      sendNativeMessage({ type: 'haptic', style: 'heavy' });
      cutterBladeFlash.classList.add('active');
      receiptPaper.classList.add('tearing');
      btnTearReceipt.classList.add('hidden');
      
      statusTitle.textContent = "Receipt Cut & Torn";
      statusSub.textContent = "Ready to print a fresh copy anytime.";

      setTimeout(() => {
        receiptPaper.classList.remove('tearing', 'printed');
        receiptPaper.classList.add('retracted');
        cutterBladeFlash.classList.remove('active');
        printerStage.classList.remove('has-printed');
        isPrinted = false;
        statusTitle.textContent = "Invoice Receipt";
        statusSub.textContent = "Ready to dispense receipt";
      }, 550);
    }

    // Connect Actual Native Printer Action
    btnActualPrint.addEventListener('click', () => {
      initAudio();
      sendNativeMessage({ type: 'actual_print' });
    });

    // Connect Actual Save PDF File Action
    btnSaveFile.addEventListener('click', () => {
      sendNativeMessage({ type: 'save_file' });
    });

    // Replay Rollout Animation
    btnRerollAnimation.addEventListener('click', () => {
      initAudio();
      if (isPrinted) {
        receiptPaper.classList.remove('printed');
        receiptPaper.classList.add('retracted');
        printerStage.classList.remove('has-printed');
        isPrinted = false;
        setTimeout(() => {
          triggerRolloutAnimation();
        }, 300);
      } else {
        triggerRolloutAnimation();
      }
    });

    // Tapping on the receipt paper itself or machine hood triggers actual printer / save dialog!
    receiptPaper.addEventListener('click', () => {
      if (isPrinted && !isPrinting) {
        sendNativeMessage({ type: 'actual_print' });
      }
    });

    machineHoodUnit.addEventListener('click', (e) => {
      if (e.target.closest('#receiptPaper')) return;
      if (isPrinted && !isPrinting) {
        sendNativeMessage({ type: 'actual_print' });
      }
    });

    btnTearReceipt.addEventListener('click', triggerTear);

    function formatCur(amount) {
      return (receiptData.currencySymbol || '$') + Number(amount).toFixed(2);
    }

    function renderReceiptData() {
      dispCompanyName.textContent = receiptData.company || "SUBTRACK";
      dispHeaderTitle.textContent = receiptData.header || "OFFICIAL INVOICE RECEIPT";
      if (receiptData.clientName) {
        dispClientName.textContent = "BILL TO: " + receiptData.clientName;
      } else {
        dispClientName.textContent = "";
      }
      dispMeta.textContent = receiptData.meta || "PAID";
      dispBarcodeNum.textContent = receiptData.barcodeNumber || "TXN-8849204192";

      if (receiptData.logoUri) {
        logoBadge.innerHTML = '<img src="' + receiptData.logoUri + '" class="brand-logo-img" alt="Logo" />';
      }

      dispItemsList.innerHTML = '';
      receiptData.items.forEach(item => {
        const row = document.createElement('div');
        row.className = 'receipt-item-row';
        row.innerHTML = 
          '<span class="item-name">' + item.name + '</span>' +
          '<span class="item-price">' + formatCur(item.price) + '</span>';
        dispItemsList.appendChild(row);
      });

      dispSubtotal.textContent = formatCur(receiptData.subtotal);

      if (receiptData.discountAmount > 0) {
        rowDiscount.style.display = 'flex';
        dispDiscount.textContent = '-' + formatCur(receiptData.discountAmount);
      } else {
        rowDiscount.style.display = 'none';
      }

      if (receiptData.taxAmount > 0 || receiptData.taxRate > 0) {
        rowTax.style.display = 'flex';
        dispTaxRate.textContent = receiptData.taxRate;
        dispTax.textContent = formatCur(receiptData.taxAmount);
      } else {
        rowTax.style.display = 'none';
      }

      dispGrandTotal.textContent = formatCur(receiptData.grandTotal);
      dispTotalAmount.textContent = formatCur(receiptData.grandTotal);

      if (receiptData.amountPaid > 0 && receiptData.amountPaid < receiptData.grandTotal) {
        rowPaid.style.display = 'flex';
        dispPaid.textContent = formatCur(receiptData.amountPaid);
      } else {
        rowPaid.style.display = 'none';
      }

      if (receiptData.balanceDue > 0.01) {
        rowBalance.style.display = 'flex';
        dispBalance.textContent = formatCur(receiptData.balanceDue);
      } else {
        rowBalance.style.display = 'none';
      }
    }

    document.addEventListener('DOMContentLoaded', () => {
      renderReceiptData();
      setTimeout(() => {
        triggerRolloutAnimation();
      }, 400);
    });
  </script>
</body>
</html>`;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0e9dd',
    backgroundColor: '#ffffff',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2b2219',
    letterSpacing: -0.2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerActionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f6f1e8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f6f1e8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  webViewContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  webView: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
});

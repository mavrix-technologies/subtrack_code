import { tokens } from '@/constants/design-tokens';
import { useCurrency } from '@/contexts/currency';
import { useTheme } from '@/contexts/theme';
import { Invoice, InvoiceStatus, getDueDaysLabel, useInvoiceStore } from '@/store/useInvoiceStore';
import { formatShortDate } from '@/utils/dates';
import { useAppData } from '@/contexts/app-data';
import { processOfflineQueue } from '@/services/offlineQueueService';
import { router } from 'expo-router';
import React, { useMemo, useState, useEffect } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Icon } from 'react-native-paper';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';

const CHART_H = 160;

const STATUS_FILTERS = ['All', 'Unpaid', 'Paid', 'Overdue', 'Draft'] as const;
type FilterKey = typeof STATUS_FILTERS[number];

function useStatusCfg(palette: any) {
  // react-doctor-disable-next-line react-doctor/react-compiler-no-manual-memoization
  return useMemo<Record<InvoiceStatus, { label: string; color: string; icon: string }>>(() => ({
    draft:     { label: 'Draft',     color: palette.muted,   icon: 'file-outline' },
    unpaid:    { label: 'Unpaid',    color: palette.warning, icon: 'clock-outline' },
    paid:      { label: 'Paid',      color: palette.success, icon: 'check-circle-outline' },
    overdue:   { label: 'Overdue',   color: palette.danger,  icon: 'alert-circle-outline' },
    cancelled: { label: 'Cancelled', color: palette.muted,   icon: 'cancel' },
  }), [palette]);
}
function RevenueChart({ invoices, palette, activeIdx, onSelect }: {
  invoices: Invoice[]; palette: any; activeIdx: number; onSelect: (i: number) => void;
}) {
  const { width: chartWidth } = useWindowDimensions();
  // react-doctor-disable-next-line react-doctor/react-compiler-no-manual-memoization
  const buckets = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
      const label = d.toLocaleDateString(undefined, { month: 'short' });
      const total = invoices
        .filter(inv => { const id = new Date(inv.date); return id.getFullYear() === d.getFullYear() && id.getMonth() === d.getMonth(); })
        .reduce((s, inv) => s + inv.total, 0);
      return { label, total };
    });
  }, [invoices]);

  const PILL_H = 44;
  const graphH = CHART_H - PILL_H;
  const pad = { t: 10, b: 10 };
  const h = graphH - pad.t - pad.b;
  const maxVal = Math.max(...buckets.map(b => b.total), 1);
  const n = buckets.length;
  // Inset the line so first/last points don't clip at screen edge
  const inset = 24;
  const chartInnerW = chartWidth - inset * 2;

  const pts = buckets.map((b, i) => ({
    x: inset + (i / (n - 1)) * chartInnerW,
    y: pad.t + h - (b.total / maxVal) * h,
    total: b.total,
    label: b.label,
  }));

  const linePath = pts.reduce((acc, pt, i) => {
    if (i === 0) return `M${pt.x},${pt.y}`;
    const prev = pts[i - 1];
    const cpx = (prev.x + pt.x) / 2;
    return acc + ` C${cpx},${prev.y} ${cpx},${pt.y} ${pt.x},${pt.y}`;
  }, '');

  // Area closes to full width so gradient fills edge-to-edge
  const areaPath = linePath + ` L${chartWidth},${graphH} L0,${graphH} Z`;
  const activePt = pts[activeIdx] ?? pts[n - 1];
  const pillW = 40;
  const pillH = 30;
  // Pills evenly spaced across full width
  const pillSpacing = chartWidth / n;

  return (
    <Svg width={chartWidth} height={CHART_H}>
      <Defs>
        <LinearGradient id="g" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor={palette.primary} stopOpacity="0.28" />
          <Stop offset="100%" stopColor={palette.primary} stopOpacity="0.02" />
        </LinearGradient>
      </Defs>
      <Path d={areaPath} fill="url(#g)" />
      <Path d={linePath} fill="none" stroke={palette.primary} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* Active point marker */}
      <Circle cx={activePt.x} cy={activePt.y} r={6} fill={palette.surface} stroke={palette.primary} strokeWidth={2.5} />
      <Circle cx={activePt.x} cy={activePt.y} r={3} fill={palette.primary} />
      {/* Pill selectors — Rect + SvgText both handle press */}
      {pts.map((pt, i) => {
        const cx = pillSpacing * i + pillSpacing / 2;
        const isActive = i === activeIdx;
        const pillY = graphH + 7;
        return (
          <React.Fragment key={`revenue-${pt.label}`}>
            <Rect
              x={cx - pillW / 2} y={pillY}
              width={pillW} height={pillH} rx={pillH / 2}
              fill={isActive ? palette.text : palette.line}
              onPress={() => onSelect(i)}
            />
            <SvgText
              x={cx} y={pillY + pillH / 2 + 4}
              textAnchor="middle"
              fontSize="11" fontWeight="700"
              fill={isActive ? palette.surface : palette.muted}
              onPress={() => onSelect(i)}
            >
              {pt.label}
            </SvgText>
          </React.Fragment>
        );
      })}
    </Svg>
  );
}
function StatusBadge({ status }: { status: InvoiceStatus }) {
  const { palette } = useTheme();
  const cfg = useStatusCfg(palette)[status];
  const highlightRim = palette.clayBorder || (palette.isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.85)');

  return (
    <View style={[bS.wrap, { backgroundColor: palette.surface, borderColor: highlightRim }]}>
      <Icon source={cfg.icon} size={13} color={cfg.color} />
      <Text style={[bS.text, { color: cfg.color }]}>{cfg.label}</Text>
    </View>
  );
}
const bS = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: tokens.radius.full,
    borderWidth: tokens.border.width,
    ...tokens.shadows.claySubtle,
  },
  text: { fontSize: 11, fontWeight: '800' },
});

function InvoiceCard({ invoice }: { invoice: Invoice }) {
  const { palette } = useTheme();
  const highlightRim = palette.clayBorder || (palette.isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.85)');
  const { formatAmount } = useCurrency();
  const due = getDueDaysLabel(invoice.dueDate);
  const balanceDue = invoice.balanceDue ?? invoice.total;
  const amountPaid = invoice.amountPaid ?? 0;
  const paidPct = invoice.total > 0 ? Math.min(1, amountPaid / invoice.total) : 0;
  return (
    <Pressable
      style={({ pressed }) => [
        cS.card,
        { backgroundColor: palette.surface, borderColor: highlightRim },
        pressed && { opacity: 0.94, transform: [{ scale: 0.98 }] },
      ]}
      onPress={() => router.push(`/invoice/${invoice.id}`)}
    >
      <View style={cS.top}>
        <View style={[cS.iconBox, { backgroundColor: palette.surface, borderColor: highlightRim }]}>
          <Icon source={invoice.source === 'expense' ? 'receipt-text-outline' : 'file-document-outline'} size={22} color={palette.primary} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={[cS.client, { color: palette.text }]} numberOfLines={1}>{invoice.clientName}</Text>
          <Text style={[cS.meta, { color: palette.muted }]} numberOfLines={1}>
            {invoice.invoiceNumber ? invoice.invoiceNumber + '  ·  ' : ''}
            {formatShortDate(invoice.date)}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 6, flexShrink: 0, marginLeft: 8 }}>
          <Text style={[cS.amount, { color: palette.text }]} numberOfLines={1}>{formatAmount(invoice.total)}</Text>
          <StatusBadge status={invoice.status} />
        </View>
      </View>
      {amountPaid > 0 && paidPct < 1 && (
        <View style={[cS.progressWrap, { borderTopColor: palette.line }]}>
          <View style={[cS.progressBg, { backgroundColor: palette.background, borderWidth: 1, borderColor: highlightRim }]}>
            <View style={[cS.progressFill, { backgroundColor: palette.primary, width: `${paidPct * 100}%` as any }]} />
          </View>
          <Text style={[cS.progressLabel, { color: palette.muted }]}>{formatAmount(amountPaid)} paid · {formatAmount(balanceDue)} remaining</Text>
        </View>
      )}
      {due.label ? (
        <View style={[cS.dueRow, { borderTopColor: palette.line }]}>
          <Icon source="calendar-clock" size={13} color={due.overdue ? palette.danger : due.urgent ? palette.warning : palette.muted} />
          <Text style={[cS.dueText, { color: due.overdue ? palette.danger : due.urgent ? palette.warning : palette.muted }]}>{due.label}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}
const cS = StyleSheet.create({
  card: {
    borderRadius: tokens.layout.cardRadius,
    borderWidth: tokens.border.width,
    marginBottom: 12,
    overflow: 'hidden',
    ...tokens.shadows.claySubtle,
  },
  top:           { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 },
  iconBox:       { width: 44, height: 44, borderRadius: tokens.layout.squircleRadius, borderWidth: tokens.border.width, alignItems: 'center', justifyContent: 'center', ...tokens.shadows.claySubtle },
  client:        { fontSize: 15, fontWeight: '800', marginBottom: 2 },
  meta:          { fontSize: 12, fontWeight: '600' },
  amount:        { fontSize: 16, fontWeight: '900' },
  progressWrap:  { borderTopWidth: tokens.border.width, paddingHorizontal: 14, paddingVertical: 10, gap: 6 },
  progressBg:    { height: 6, borderRadius: 3, overflow: 'hidden' },
  progressFill:  { height: 6, borderRadius: 3 },
  progressLabel: { fontSize: 11, fontWeight: '700' },
  dueRow:        { flexDirection: 'row', alignItems: 'center', gap: 6, borderTopWidth: tokens.border.width, paddingHorizontal: 14, paddingVertical: 8 },
  dueText:       { fontSize: 12, fontWeight: '700' },
});
export default function InvoicesScreen() {
  const { palette } = useTheme();
  // react-doctor-disable-next-line react-doctor/react-compiler-no-manual-memoization
  const S = useMemo(() => createStyles(palette), [palette]);
  const { invoices, isLoading } = useInvoiceStore();
  const { formatAmount } = useCurrency();
  const { user } = useAppData();
  const [filter, setFilter] = useState<FilterKey>('All');
  const [chartActiveIdx, setChartActiveIdx] = useState(5);

  useEffect(() => {
    if (user?.uid) {
      processOfflineQueue(user.uid).catch((err) => {
        console.warn('Deferred offline sync queue processing failed:', err);
      });
    }
  }, [user]);

  // react-doctor-disable-next-line react-doctor/react-compiler-no-manual-memoization
  const stats = useMemo(() => ({
    outstanding: invoices.filter(i => i.status === 'unpaid' || i.status === 'overdue').reduce((s, i) => s + (i.balanceDue ?? i.total), 0),
    collected:   invoices.filter(i => i.status === 'paid').reduce((s, i) => s + i.total, 0),
    total:       invoices.reduce((s, i) => s + i.total, 0),
    overdue:     invoices.filter(i => i.status === 'overdue').length,
    draft:       invoices.filter(i => i.status === 'draft').length,
  }), [invoices]);

  // react-doctor-disable-next-line react-doctor/react-compiler-no-manual-memoization
  const filtered = useMemo(() => {
    if (filter === 'All') return invoices;
    return invoices.filter(i => i.status === filter.toLowerCase() as InvoiceStatus);
  }, [invoices, filter]);

  // react-doctor-disable-next-line react-doctor/react-compiler-no-manual-memoization
  const filterCounts = useMemo(() => {
    const c: Record<string, number> = { All: invoices.length };
    STATUS_FILTERS.slice(1).forEach(f => { c[f] = invoices.filter(i => i.status === f.toLowerCase()).length; });
    return c;
  }, [invoices]);

  return (
    <View style={S.root}>
      <ScrollView showsVerticalScrollIndicator={false} stickyHeaderIndices={[1]}>

        {/* Hero — big amount + chart + stats, all one surface */}
        <View style={S.hero}>
          <View style={S.heroAmountRow}>
            <Text style={[S.heroAmount, { color: palette.text }]}>{formatAmount(stats.total)}</Text>
            <Text style={[S.heroAmountLabel, { color: palette.muted }]}>Total invoiced</Text>
          </View>

          <RevenueChart invoices={invoices} palette={palette} activeIdx={chartActiveIdx} onSelect={setChartActiveIdx} />

          {/* 2x2 stat cards */}
          <View style={S.statGrid}>
            {[
              { label: 'Outstanding', value: formatAmount(stats.outstanding), icon: 'clock-alert-outline' },
              { label: 'Collected',   value: formatAmount(stats.collected),   icon: 'check-circle-outline' },
              { label: 'Overdue',     value: String(stats.overdue),           icon: 'alert-circle-outline' },
              { label: 'Draft',       value: String(stats.draft),             icon: 'file-outline' },
            ].reduce<React.ReactElement[][]>((rows, item, i) => {
              if (i % 2 === 0) rows.push([]);
              rows[rows.length - 1].push(
                <View key={item.label} style={S.statCard}>
                  <View style={S.statCardTop}>
                    <Icon source={item.icon} size={16} color={palette.primary} />
                    <Text style={[S.statCardLabel, { color: palette.muted }]}>{item.label}</Text>
                  </View>
                  <View style={S.statCardBottom}>
                    <Text style={[S.statCardValue, { color: palette.text }]}>{item.value}</Text>
                  </View>
                </View>
              );
              return rows;
            }, []).map((row) => (
              <View key={`stats-row-${row.map((child) => child.key).join('-')}`} style={S.statRow}>{row}</View>
            ))}
          </View>
        </View>

        {/* Sticky filter pills */}
        <View style={[S.filterBar, { backgroundColor: palette.background }]}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={S.filterScroll}>
            {STATUS_FILTERS.map(f => {
              const active = filter === f;
              const count = filterCounts[f] ?? 0;
              return (
                <Pressable
                  key={f}
                  onPress={() => setFilter(f)}
                  style={({ pressed }) => [
                    S.filterTab,
                    active
                      ? { backgroundColor: palette.primary, borderColor: 'rgba(255, 255, 255, 0.5)', ...tokens.shadows.clayButtonPrimary }
                      : { backgroundColor: palette.surface, borderColor: palette.clayBorder || (palette.isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.85)') },
                    pressed && { opacity: 0.9, transform: [{ scale: 0.96 }] },
                  ]}
                >
                  <Text style={[S.filterTabText, { color: active ? '#FFFFFF' : palette.text }]}>{f}</Text>
                  {count > 0 && (
                    <View style={[S.filterBadge, { backgroundColor: active ? 'rgba(255, 255, 255, 0.25)' : palette.background }]}>
                      <Text style={[S.filterBadgeText, { color: active ? '#FFFFFF' : palette.muted }]}>{count}</Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* List */}
        <View style={S.listWrap}>
          {isLoading ? (
            <View style={S.center}><ActivityIndicator color={palette.primary} /></View>
          ) : filtered.length === 0 ? (
            <View style={S.empty}>
              <View style={S.emptyIconBox}>
                <Icon source="file-document-outline" size={36} color={palette.primary} />
              </View>
              <Text style={[S.emptyTitle, { color: palette.text }]}>No invoices</Text>
              <Text style={[S.emptySub, { color: palette.muted }]}>
                {filter === 'All' ? 'Create your first invoice or generate one from a split expense.' : `No ${filter.toLowerCase()} invoices yet.`}
              </Text>
              {filter === 'All' && (
                <Pressable
                  style={({ pressed }) => [
                    S.emptyBtn,
                    pressed && { opacity: 0.92, transform: [{ scale: 0.96 }, { translateY: 1 }] },
                  ]}
                  onPress={() => router.push('/invoice/create')}
                >
                  <Icon source="plus" size={18} color="#FFFFFF" />
                  <Text style={S.emptyBtnText}>Create Invoice</Text>
                </Pressable>
              )}
            </View>
          ) : (
            filtered.map(inv => <InvoiceCard key={inv.id} invoice={inv} />)
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function createStyles(palette: any) {
  const highlightRim = palette.clayBorder || (palette.isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.85)');

  return StyleSheet.create({
    root:            { flex: 1, backgroundColor: palette.background },

    // ── Unified hero block ──────────────────────────────────────────────
    hero:            { backgroundColor: palette.surface, paddingBottom: 6, borderBottomWidth: 2, borderBottomColor: palette.border },

    // Big amount beneath the title
    heroAmountRow:   { paddingHorizontal: tokens.layout.screenPadding, paddingTop: 14, paddingBottom: 8 },
    heroAmount:      { fontSize: 38, fontWeight: '900', letterSpacing: -0.5 },
    heroAmountLabel: { fontSize: 13, fontWeight: '600', marginTop: 2 },

    addBtn:          { width: 40, height: 40, borderRadius: tokens.layout.squircleRadius, justifyContent: 'center', alignItems: 'center' },
    statGrid:        { paddingHorizontal: tokens.layout.screenPadding, paddingTop: 6, paddingBottom: tokens.spacing.lg, gap: 10 },
    statRow:         { flexDirection: 'row', gap: 10 },
    statCard:        { flex: 1, borderRadius: tokens.layout.cardRadius, borderWidth: tokens.border.width, borderColor: highlightRim, backgroundColor: palette.surface, paddingHorizontal: 16, paddingVertical: 14, gap: 8, ...tokens.shadows.claySubtle },
    statCardTop:     { flexDirection: 'row', alignItems: 'center', gap: 6 },
    statCardLabel:   { fontSize: 12, fontWeight: '800', textTransform: 'uppercase' },
    statCardBottom:  { flexDirection: 'row', alignItems: 'center', gap: 8 },
    statDot:         { width: 8, height: 8, borderRadius: 4 },
    statCardValue:   { fontSize: 19, fontWeight: '900', letterSpacing: -0.2 },
    filterBar:       { paddingVertical: 10 },
    filterScroll:    { paddingHorizontal: tokens.layout.screenPadding, gap: 8 },
    filterTab:       { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 8, borderRadius: tokens.radius.full, borderWidth: tokens.border.width, ...tokens.shadows.claySubtle },
    filterTabText:   { fontSize: 13, fontWeight: '800' },
    filterBadge:     { minWidth: 20, height: 20, borderRadius: 10, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 6 },
    filterBadgeText: { fontSize: 10, fontWeight: '900' },
    filterDivider:   { height: 0 },
    listWrap:        { paddingHorizontal: tokens.layout.screenPadding, paddingTop: 8, paddingBottom: 120 },
    center:          { paddingTop: 60, alignItems: 'center' },
    empty:           { alignItems: 'center', paddingTop: 60, gap: 10 },
    emptyIconBox:    { width: 68, height: 68, borderRadius: tokens.layout.squircleRadius, backgroundColor: palette.surface, borderWidth: tokens.border.width, borderColor: highlightRim, alignItems: 'center', justifyContent: 'center', marginBottom: 8, ...tokens.shadows.claySubtle },
    emptyTitle:      { fontSize: 18, fontWeight: '800' },
    emptySub:        { fontSize: 14, textAlign: 'center', lineHeight: 20, paddingHorizontal: 20 },
    emptyBtn:        { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12, paddingHorizontal: 22, paddingVertical: 12, borderRadius: tokens.radius.button, borderWidth: tokens.border.width, borderColor: 'rgba(255, 255, 255, 0.5)', backgroundColor: palette.primary, ...tokens.shadows.clayButtonPrimary },
    emptyBtnText:    { fontSize: 14, fontWeight: '800', color: '#FFFFFF' },
  });
}

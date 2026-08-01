import { Brand, Radius, Shadow, Spacing, Typography } from '@/constants/brand';
import { MICROWAVE_SERVICES, SERVICE_DETAIL_MAP, ServiceDetailData, ServiceItem } from '@/constants/serviceDetail';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  Image, Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Polyline, Rect } from 'react-native-svg';
// ─── Icons ────────────────────────────────────────────────────────────────────
function IconBack() {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none"
      stroke={Brand.textPrimary} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M19 12H5M12 5l-7 7 7 7" />
    </Svg>
  );
}
function IconCheck({ color = Brand.white }: { color?: string }) {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
      <Polyline points="20 6 9 17 4 12" />
    </Svg>
  );
}
function IconClock({ color = Brand.textMuted }: { color?: string }) {
  return (
    <Svg width={13} height={13} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Circle cx={12} cy={12} r={9} />
      <Path d="M12 7v5l3 3" />
    </Svg>
  );
}
function IconStar({ filled = true }: { filled?: boolean }) {
  return (
    <Svg width={13} height={13} viewBox="0 0 24 24"
      fill={filled ? '#FFC107' : 'none'} stroke="#FFC107" strokeWidth={1.5}>
      <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </Svg>
  );
}
function IconShield() {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none"
      stroke={Brand.primary} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <Polyline points="9 12 11 14 15 10" />
    </Svg>
  );
}
function IconOnTime() {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none"
      stroke={Brand.primary} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <Circle cx={12} cy={12} r={9} />
      <Polyline points="9 12 11 14 15 10" />
    </Svg>
  );
}
function IconWarranty() {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none"
      stroke={Brand.primary} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <Rect x={3} y={11} width={18} height={11} rx={2} />
      <Path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </Svg>
  );
}
function IconClose() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none"
      stroke={Brand.textSecondary} strokeWidth={2.2} strokeLinecap="round">
      <Path d="M18 6L6 18M6 6l12 12" />
    </Svg>
  );
}
function IconArrowRight() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none"
      stroke={Brand.white} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M5 12h14M12 5l7 7-7 7" />
    </Svg>
  );
}

// ─── Star Row ─────────────────────────────────────────────────────────────────
function StarRow({ rating, count }: { rating: string; count: string }) {
  const r = parseFloat(rating);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <IconStar key={i} filled={i <= Math.round(r)} />
      ))}
      <Text style={styles.ratingText}>{rating}</Text>
      {count ? <Text style={styles.reviewCountText}>({count})</Text> : null}
    </View>
  );
}

// ─── Reviews data ─────────────────────────────────────────────────────────────
const MODAL_REVIEWS = [
  {
    id: 'r1', name: 'Rahul Sharma', avatar: 'RS', avatarColor: '#1565C0',
    rating: 5, date: '2 days ago',
    text: 'Excellent service! Technician arrived on time, very professional and got everything fixed quickly.',
  },
  {
    id: 'r2', name: 'Priya Verma', avatar: 'PV', avatarColor: '#00695C',
    rating: 5, date: '1 week ago',
    text: 'Transparent pricing, genuine parts used. Very satisfied with the result. Highly recommend Mubryx!',
  },
  {
    id: 'r3', name: 'Anil Kapoor', avatar: 'AK', avatarColor: '#6A1B9A',
    rating: 4, date: '5 days ago',
    text: 'Good experience overall. The technician was knowledgeable and completed the work neatly.',
  },
];

// ─── Service Detail Modal ─────────────────────────────────────────────────────
function ServiceDetailModal({
  item, visible, onClose, onAdd, isAdded,
}: {
  item: ServiceItem | null;
  visible: boolean;
  onClose: () => void;
  onAdd: (item: ServiceItem) => void;
  isAdded: boolean;
}) {
  if (!item) return null;
  return (
    <Modal visible={visible} animationType="slide" transparent statusBarTranslucent onRequestClose={onClose}>
      <View style={ms.overlay}>
        <View style={ms.sheet}>
          {/* ── Image ── */}
          <View style={ms.imgWrap}>
            <Image source={item.image} style={ms.img} resizeMode="cover" />
            <Pressable style={ms.closeBtn} onPress={onClose} hitSlop={10}>
              <View style={ms.closeBtnInner}><IconClose /></View>
            </Pressable>
          </View>

          {/* ── Scrollable content ── */}
          <ScrollView style={ms.scroll} contentContainerStyle={ms.scrollContent} showsVerticalScrollIndicator={false}>
            {/* Title row */}
            <View style={ms.titleRow}>
              <Text style={ms.title}>{item.name}</Text>
              <Text style={ms.price}>₹{item.price.toLocaleString('en-IN')}</Text>
            </View>

            {/* Rating + duration */}
            <View style={ms.metaRow}>
              <StarRow rating={item.rating} count={`${item.reviewCount} reviews`} />
              <View style={ms.durBadge}>
                <IconClock />
                <Text style={ms.durText}>{item.duration}</Text>
              </View>
            </View>

            {/* Description */}
            <Text style={ms.desc}>{item.description}</Text>

            {/* Highlight */}
            <View style={ms.highlightBadge}>
              <IconCheck color={Brand.success} />
              <Text style={ms.highlightText}>{item.successHighlight}</Text>
            </View>

            <View style={ms.includesBox}>
              <Text style={ms.includesTitle}>Service benefits</Text>
              <View style={ms.includeRow}>
                <IconCheck color={Brand.primary} />
                <Text style={ms.includeText}>{item.successHighlight}</Text>
              </View>
            </View>

            <View style={ms.warrantyBadge}>
              <IconClock color={Brand.success} />
              <Text style={ms.warrantyText}>30-Day warranty on service</Text>
            </View>

            {/* Reviews */}
            <Text style={ms.reviewsTitle}>Customer Reviews</Text>
            {MODAL_REVIEWS.map((rev) => (
              <View key={rev.id} style={ms.reviewCard}>
                <View style={ms.reviewHeader}>
                  <View style={[ms.avatar, { backgroundColor: rev.avatarColor }]}>
                    <Text style={ms.avatarText}>{rev.avatar}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={ms.reviewName}>{rev.name}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <StarRow rating={String(rev.rating)} count="" />
                      <Text style={ms.reviewDate}>{rev.date}</Text>
                    </View>
                  </View>
                </View>
                <Text style={ms.reviewText}>{rev.text}</Text>
              </View>
            ))}

            <View style={{ height: 100 }} />
          </ScrollView>

          {/* ── Fixed ADD button ── */}
          <View style={ms.addBar}>
            <Pressable
              style={({ pressed }) => [ms.addBtn, isAdded && ms.addBtnAdded, pressed && { opacity: 0.85 }]}
              onPress={() => { onAdd(item); onClose(); }}
            >
              <Text style={ms.addBtnText}>{isAdded ? '✓  ADDED' : 'ADD'}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// ─── Service Card ─────────────────────────────────────────────────────────────
function ServiceCard({
  item, selected, onToggle, onViewDetails,
}: {
  item: ServiceItem;
  selected: boolean;
  onToggle: () => void;
  onViewDetails: () => void;
}) {
  return (
    <View style={[styles.card, selected && styles.cardSelected]}>
      <View style={styles.cardInner}>
        <Image source={item.image} style={styles.cardImg} resizeMode="cover" />

        <View style={styles.cardInfo}>
          <Text style={styles.cardName}>{item.name}</Text>
          <Text style={styles.cardDesc} numberOfLines={1}>{item.description}</Text>
          <StarRow rating={item.rating} count={item.reviewCount} />
          <View style={styles.highlightRow}>
            <IconCheck color={Brand.success} />
            <Text style={styles.highlightRowText}>{item.successHighlight}</Text>
          </View>
          <Pressable onPress={onViewDetails} hitSlop={8}>
            <Text style={styles.viewDetailsBtn}>View Details  ›</Text>
          </Pressable>
        </View>

        <View style={styles.cardRight}>
          <View style={styles.durRow}>
            <IconClock />
            <Text style={styles.durText}>{item.duration}</Text>
          </View>
          <Text style={styles.cardPrice}>₹{item.price.toLocaleString('en-IN')}</Text>
          <Pressable
            style={[styles.checkbox, selected && styles.checkboxOn]}
            onPress={onToggle}
            hitSlop={10}
          >
            {selected && <IconCheck color={Brand.white} />}
          </Pressable>
        </View>
      </View>
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function ServiceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();

  const page = useMemo<ServiceDetailData>(() => {
    if (!id) return MICROWAVE_SERVICES;
    return SERVICE_DETAIL_MAP[id] ?? MICROWAVE_SERVICES;
  }, [id]);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [modalItem, setModalItem] = useState<ServiceItem | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const toggleService = useCallback((itemId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(itemId) ? next.delete(itemId) : next.add(itemId);
      return next;
    });
  }, []);

  const openModal = useCallback((item: ServiceItem) => {
    setModalItem(item);
    setModalVisible(true);
  }, []);

  const closeModal = useCallback(() => setModalVisible(false), []);

  const handleModalAdd = useCallback((item: ServiceItem) => {
    setSelectedIds((prev) => { const n = new Set(prev); n.add(item.id); return n; });
  }, []);

  const totalAmount = useMemo(
    () => page.services.filter((s) => selectedIds.has(s.id)).reduce((sum, s) => sum + s.price, 0),
    [selectedIds, page.services],
  );

  const selectedCount = selectedIds.size;

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor={Brand.white} />

      {/* Back header */}
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()} hitSlop={8}>
          <IconBack />
        </Pressable>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Hero */}
        <View style={styles.hero}>
          <View style={styles.heroText}>
            <Text style={styles.heroTitle}>{page.title}</Text>
            <Text style={styles.heroSubtitle}>{page.category}</Text>
          </View>
          <View style={styles.heroImgWrap}>
            <Image source={page.image} style={styles.heroImg} resizeMode="cover" />
          </View>
        </View>

        {/* Trust badges */}
        <View style={styles.badges}>
          <View style={styles.badge}><IconShield /><Text style={styles.badgeLabel}>Verified</Text><Text style={styles.badgeSub}>Professionals</Text></View>
          <View style={styles.badgeDivider} />
          <View style={styles.badge}><IconOnTime /><Text style={styles.badgeLabel}>On-time</Text><Text style={styles.badgeSub}>Service</Text></View>
          <View style={styles.badgeDivider} />
          <View style={styles.badge}><IconWarranty /><Text style={styles.badgeLabel}>30 Days</Text><Text style={styles.badgeSub}>Warranty</Text></View>
        </View>

        {/* Section header */}
        <View style={styles.sectionHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.sectionTitle}>Select {page.title}</Text>
            <Text style={styles.sectionSub}>Choose one or more services{'\n'}based on your requirement.</Text>
          </View>
          {selectedCount > 0 && (
            <View style={styles.selBadge}>
              <IconCheck color={Brand.white} />
              <Text style={styles.selBadgeText}>{selectedCount} service{selectedCount > 1 ? 's' : ''} selected</Text>
            </View>
          )}
        </View>

        {/* Cards */}
        <View style={styles.cardsList}>
          {page.services.map((item) => (
            <ServiceCard
              key={item.id}
              item={item}
              selected={selectedIds.has(item.id)}
              onToggle={() => toggleService(item.id)}
              onViewDetails={() => openModal(item)}
            />
          ))}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Fixed Continue bar */}
      <View style={[styles.continueBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View style={styles.continueLeft}>
          <Text style={styles.continueSmall}>
            {selectedCount > 0 ? `${selectedCount} service${selectedCount > 1 ? 's' : ''} selected` : 'No service selected'}
          </Text>
          <Text style={styles.continueLabel}>Continue</Text>
        </View>
        {selectedCount > 0 && (
          <Text style={styles.continueAmount}>₹{totalAmount.toLocaleString('en-IN')}</Text>
        )}
        <Pressable
          style={({ pressed }) => [styles.continueArrow, pressed && { opacity: 0.75 }, selectedCount === 0 && styles.continueArrowDim]}
          onPress={() => { /* navigate to booking */ }}
          disabled={selectedCount === 0}
        >
          <IconArrowRight />
        </Pressable>
      </View>

      {/* Detail Modal */}
      <ServiceDetailModal
        item={modalItem}
        visible={modalVisible}
        onClose={closeModal}
        onAdd={handleModalAdd}
        isAdded={modalItem ? selectedIds.has(modalItem.id) : false}
      />
    </View>
  );
}

// ─── Main Styles ──────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Brand.white },

  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.screen, paddingVertical: Spacing.sm,
    backgroundColor: Brand.white,
  },
  backBtn: {
    width: 38, height: 38, borderRadius: 8,
    borderWidth: 1, borderColor: Brand.borderLight,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: Brand.white,
    ...Shadow.sm,
  },

  scroll: { flex: 1 },
  scrollContent: { backgroundColor: Brand.white },

  hero: {
    flexDirection: 'row', alignItems: 'flex-start',
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.xs, paddingBottom: Spacing.base,
    gap: Spacing.md,
  },
  heroText: { flex: 1, gap: 6 },
  heroTitle: { ...Typography.h1, color: Brand.textPrimary },
  heroSubtitle: { ...Typography.small, color: Brand.textSecondary, lineHeight: 20 },
  heroImgWrap: {
    width: 90, height: 72, borderRadius: Radius.md,
    overflow: 'hidden', backgroundColor: Brand.surface,
    ...Shadow.card,
  },
  heroImg: { width: '100%', height: '100%' },

  badges: {
    flexDirection: 'row',
    marginHorizontal: Spacing.screen, marginBottom: Spacing.base,
    borderRadius: Radius.md, borderWidth: 1, borderColor: Brand.borderLight,
    backgroundColor: Brand.white, paddingVertical: Spacing.md,
    ...Shadow.sm,
  },
  badge: { flex: 1, alignItems: 'center', gap: 3 },
  badgeLabel: { ...Typography.smallMedium, color: Brand.textPrimary, fontWeight: '700', marginTop: 2 },
  badgeSub: { ...Typography.caption, color: Brand.textMuted },
  badgeDivider: { width: 1, backgroundColor: Brand.borderLight, marginVertical: 4 },

  sectionHeader: {
    flexDirection: 'row', alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.screen, marginBottom: Spacing.md,
    gap: Spacing.md,
  },
  sectionTitle: { ...Typography.h3, color: Brand.textPrimary },
  sectionSub: { ...Typography.small, color: Brand.textSecondary, marginTop: 4, lineHeight: 19 },
  selBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: Brand.textPrimary,
    paddingHorizontal: Spacing.md, paddingVertical: 8,
    borderRadius: Radius.full, flexShrink: 1,
  },
  selBadgeText: { ...Typography.caption, color: Brand.white, fontWeight: '700' },

  cardsList: { paddingHorizontal: Spacing.screen, gap: Spacing.md },
  card: {
    borderRadius: Radius.lg, borderWidth: 1.5,
    borderColor: Brand.borderLight, backgroundColor: Brand.white,
    ...Shadow.card,
  },
  cardSelected: { borderColor: Brand.primary, borderWidth: 2 },
  cardInner: { flexDirection: 'row', padding: Spacing.md, gap: Spacing.md },
  cardImg: { width: 72, height: 80, borderRadius: Radius.sm, backgroundColor: Brand.surface },
  cardInfo: { flex: 1, gap: 4 },
  cardName: { ...Typography.h4, color: Brand.textPrimary },
  cardDesc: { ...Typography.small, color: Brand.textSecondary },
  ratingText: { ...Typography.smallMedium, color: Brand.textPrimary, fontWeight: '700' },
  reviewCountText: { ...Typography.caption, color: Brand.textMuted },
  highlightRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  highlightRowText: { ...Typography.smallMedium, color: Brand.success, fontWeight: '600' },
  viewDetailsBtn: { ...Typography.smallMedium, color: Brand.primary, fontWeight: '600', marginTop: 2 },
  cardRight: { alignItems: 'flex-end', gap: 6, minWidth: 70 },
  durRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  durText: { ...Typography.caption, color: Brand.textMuted },
  cardPrice: { ...Typography.h4, color: Brand.textPrimary, fontWeight: '700' },
  checkbox: {
    width: 26, height: 26, borderRadius: 6,
    borderWidth: 2, borderColor: Brand.borderLight,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: Brand.white,
  },
  checkboxOn: { backgroundColor: Brand.primary, borderColor: Brand.primary },

  continueBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Brand.textPrimary,
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.base,
    gap: Spacing.md,
  },
  continueLeft: { flex: 1 },
  continueSmall: { ...Typography.caption, color: '#90A4AE' },
  continueLabel: { ...Typography.h3, color: Brand.white, fontWeight: '700' },
  continueAmount: { ...Typography.h3, color: Brand.white, fontWeight: '700' },
  continueArrow: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center', justifyContent: 'center',
  },
  continueArrowDim: { opacity: 0.4 },
});

// ─── Modal Styles ─────────────────────────────────────────────────────────────
const ms = StyleSheet.create({
  overlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Brand.white,
    borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl,
    maxHeight: '93%', overflow: 'hidden',
  },
  imgWrap: { height: 210, backgroundColor: Brand.surface },
  img: { width: '100%', height: '100%' },
  closeBtn: { position: 'absolute', top: Spacing.md, right: Spacing.md },
  closeBtnInner: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Brand.white,
    alignItems: 'center', justifyContent: 'center',
    ...Shadow.md,
  },
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.screen, paddingBottom: 20 },

  titleRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'flex-start', marginBottom: Spacing.sm,
  },
  title: { ...Typography.h2, color: Brand.textPrimary, flex: 1, marginRight: Spacing.sm },
  price: { ...Typography.h2, color: Brand.textPrimary, fontWeight: '700' },

  metaRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: Spacing.md,
    flexWrap: 'wrap', gap: Spacing.sm,
  },
  durBadge: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  durText: { ...Typography.small, color: Brand.textMuted },

  desc: { ...Typography.body, color: Brand.textSecondary, marginBottom: Spacing.md },

  highlightBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: Brand.successSoft,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md, paddingVertical: 8,
    alignSelf: 'flex-start', marginBottom: Spacing.base,
  },
  highlightText: { ...Typography.smallMedium, color: Brand.success, fontWeight: '600' },

  includesBox: {
    borderWidth: 1, borderColor: Brand.borderLight,
    borderRadius: Radius.md, padding: Spacing.base,
    marginBottom: Spacing.md, gap: Spacing.sm,
  },
  includesTitle: { ...Typography.h4, color: Brand.textPrimary, marginBottom: 4 },
  includeRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  includeText: { ...Typography.body, color: Brand.textSecondary, flex: 1 },

  warrantyBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Brand.successSoft,
    borderRadius: Radius.sm, padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  warrantyText: { ...Typography.smallMedium, color: Brand.success, fontWeight: '600' },

  reviewsTitle: { ...Typography.h3, color: Brand.textPrimary, marginBottom: Spacing.md },
  reviewCard: {
    borderWidth: 1, borderColor: Brand.borderLight,
    borderRadius: Radius.md, padding: Spacing.md,
    marginBottom: Spacing.md, gap: Spacing.sm,
  },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  avatar: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: 14, fontWeight: '700', color: Brand.white },
  reviewName: { ...Typography.smallMedium, color: Brand.textPrimary, fontWeight: '700' },
  reviewDate: { ...Typography.caption, color: Brand.textMuted },
  reviewText: { ...Typography.small, color: Brand.textSecondary, lineHeight: 20 },

  addBar: {
    backgroundColor: Brand.textPrimary,
    paddingVertical: Spacing.base, paddingHorizontal: Spacing.screen,
  },
  addBtn: {
    backgroundColor: Brand.success,
    borderRadius: Radius.md, paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  addBtnAdded: { backgroundColor: Brand.primary },
  addBtnText: { ...Typography.h4, color: Brand.white, fontWeight: '700', letterSpacing: 1.5 },
});

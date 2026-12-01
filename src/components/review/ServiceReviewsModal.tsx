import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useInfiniteQuery } from '@tanstack/react-query';
import Svg, { Circle, Path, Polyline } from 'react-native-svg';
import { Brand, Radius, Spacing, Typography } from '@/constants/brand';
import { getCategoryAssetSource } from '@/utils/categoryImages';
import { getFaqsForService, type FAQItem } from '@/constants/serviceFaqs';
import { fetchServiceReviews } from '@/screens/Reviews/services/reviewService';
import type { ServiceReviewModel } from '@/types/review';

const { height: SCREEN_H } = Dimensions.get('window');

function StarFull({ size = 14 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="#FFC107" stroke="#FFC107" strokeWidth="1">
      <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </Svg>
  );
}

function StarEmpty({ size = 14 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" strokeWidth="1.5">
      <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </Svg>
  );
}

function CloseIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none"
      stroke="#111827" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M18 6L6 18M6 6l12 12" />
    </Svg>
  );
}

function ShieldCheckIcon() {
  return (
    <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
      <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Polyline points="9 12 11 14 15 10" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

interface ServiceReviewsModalProps {
  visible: boolean;
  serviceId: string;
  serviceTitle: string;
  rating?: number;
  reviewCount?: number;
  service?: any;
  onClose: () => void;
}

export const ServiceReviewsModal = memo(function ServiceReviewsModal({
  visible,
  serviceId,
  serviceTitle,
  rating = 5.0,
  reviewCount = 0,
  service,
  onClose,
}: ServiceReviewsModalProps) {
  const insets = useSafeAreaInsets();

  const slideAnim = useRef(new Animated.Value(SCREEN_H)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const animateIn = useCallback(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        damping: 28,
        stiffness: 300,
        mass: 0.8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  const animateOut = useCallback((cb?: () => void) => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: SCREEN_H,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start(() => {
      cb?.();
    });
  }, [fadeAnim, slideAnim]);

  useEffect(() => {
    if (visible) {
      animateIn();
    } else {
      slideAnim.setValue(SCREEN_H);
      fadeAnim.setValue(0);
    }
  }, [visible, animateIn, slideAnim, fadeAnim]);

  const handleDismiss = useCallback(() => {
    animateOut(onClose);
  }, [animateOut, onClose]);

  // High-performance paginated infinite query with React Query
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useInfiniteQuery({
    queryKey: ['serviceReviewsInfinite', serviceId],
    queryFn: ({ pageParam = 1 }) => fetchServiceReviews(serviceId, pageParam, 10),
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.page + 1 : undefined),
    enabled: visible && !!serviceId,
    initialPageParam: 1,
    staleTime: 60 * 1000,
  });

  const allReviews = useMemo(() => {
    if (!data?.pages) return [];
    return data.pages.flatMap((page) => page.reviews);
  }, [data]);

  const totalReviewsCount = useMemo(() => {
    if (data?.pages?.[0]?.total) return data.pages[0].total;
    return reviewCount || allReviews.length;
  }, [data, reviewCount, allReviews.length]);

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const [expandedFaqIdx, setExpandedFaqIdx] = useState<number | null>(0);

  // Extracted Database Service Fields
  const bannerSource = useMemo(() => {
    return getCategoryAssetSource(
      service?.image,
      (service as any)?.subCategorySlug || (service as any)?.slug,
      service?.title || service?.name
    );
  }, [service]);

  const displayPrice = service?.price ?? service?.basePrice ?? service?.discountPrice ?? 549;
  const originalPrice = service?.originalPrice ?? service?.price ?? undefined;
  const discountPct = originalPrice && originalPrice > displayPrice
    ? Math.round((1 - displayPrice / originalPrice) * 100)
    : null;

  const description = service?.description ?? 'Professional verified service by Mubryx certified technicians.';
  const categoryName = service?.categoryName ?? service?.category ?? 'Home Service';
  const highlight = service?.successHighlight ?? '30-Day Revisit Guarantee Included';

  const faqs = useMemo(() => {
    return getFaqsForService(
      service?.slug || (service as any)?.subCategorySlug,
      serviceTitle || service?.name,
      categoryName
    );
  }, [service, serviceTitle, categoryName]);

  const ListHeaderComponent = useMemo(() => (
    <View style={styles.headerContentWrap}>
      {/* Big Hero Banner Image */}
      <View style={styles.heroBannerWrap}>
        <ExpoImage
          source={bannerSource}
          style={styles.heroBanner}
          contentFit="cover"
          priority="high"
          cachePolicy="memory-disk"
          transition={0}
        />
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryBadgeText}>{categoryName}</Text>
        </View>
        <Pressable
          style={styles.closeFloatingBtn}
          onPress={handleDismiss}
          accessibilityRole="button"
          accessibilityLabel="Close">
          <CloseIcon />
        </Pressable>
      </View>

      {/* Main Service Details from Database */}
      <View style={styles.serviceMetaCard}>
        <View style={styles.titleRow}>
          <Text style={styles.serviceTitle}>{serviceTitle || service?.name || 'Service Details'}</Text>
        </View>

        <View style={styles.priceAndRatingRow}>
          <View style={styles.priceBlock}>
            <Text style={styles.displayPrice}>₹{displayPrice}</Text>
            {originalPrice && discountPct !== null && (
              <>
                <Text style={styles.originalPrice}>₹{originalPrice}</Text>
                <View style={styles.offerBadge}>
                  <Text style={styles.offerBadgeText}>{discountPct}% OFF</Text>
                </View>
              </>
            )}
          </View>

          {totalReviewsCount > 0 && (
            <View style={styles.ratingBadge}>
              <StarFull size={14} />
              <Text style={styles.ratingValueText}>{Number(rating).toFixed(1)}</Text>
            </View>
          )}
        </View>

        <View style={styles.infoPillsRow}>
          <View style={[styles.pill, styles.successPill]}>
            <ShieldCheckIcon />
            <Text style={styles.successPillText}>{highlight}</Text>
          </View>
        </View>

        <Text style={styles.dbDescription}>{description}</Text>
      </View>

      {/* Frequently Asked Questions Section */}
      {faqs && faqs.length > 0 && (
        <View style={styles.faqSection}>
          <View style={styles.faqHeaderRow}>
            <Text style={styles.faqSectionTitle}>Frequently Asked Questions</Text>
            <View style={styles.faqBadge}>
              <Text style={styles.faqBadgeText}>{faqs.length} FAQs</Text>
            </View>
          </View>
          {faqs.map((faq, idx) => {
            const isExpanded = expandedFaqIdx === idx;
            return (
              <View key={idx} style={styles.faqItem}>
                <Pressable
                  style={styles.faqQuestionBtn}
                  onPress={() => setExpandedFaqIdx(isExpanded ? null : idx)}
                  accessibilityRole="button"
                  accessibilityLabel={faq.q}>
                  <Text style={styles.faqQuestionText}>{faq.q}</Text>
                  <Text style={styles.faqArrow}>{isExpanded ? '▲' : '▼'}</Text>
                </Pressable>
                {isExpanded && (
                  <View style={styles.faqAnswerWrap}>
                    <Text style={styles.faqAnswerText}>{faq.a}</Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      )}

      {/* Section Divider */}
      <View style={styles.reviewsSectionHeader}>
        <Text style={styles.reviewsSectionTitle}>Customer Reviews & Ratings</Text>
        {totalReviewsCount > 0 && (
          <Text style={styles.reviewsCountSub}>
            ({totalReviewsCount} Verified {totalReviewsCount === 1 ? 'Review' : 'Reviews'})
          </Text>
        )}
      </View>
    </View>
  ), [bannerSource, categoryName, serviceTitle, service?.name, displayPrice, originalPrice, discountPct, rating, highlight, description, faqs, expandedFaqIdx, totalReviewsCount, handleDismiss]);

  const renderReviewItem = useCallback(({ item }: { item: ServiceReviewModel }) => (
    <View style={styles.reviewCard}>
      <View style={styles.cardHeader}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarInitial}>
            {(item.user?.fullName || 'C').charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={styles.userMeta}>
          <Text style={styles.userName}>{item.user?.fullName || 'Verified Customer'}</Text>
          <View style={styles.verifiedRow}>
            <ShieldCheckIcon />
            <Text style={styles.verifiedTag}>Verified Booking</Text>
          </View>
        </View>
        <View style={styles.starRow}>
          {[1, 2, 3, 4, 5].map((s) => (
            s <= item.rating ? <StarFull key={s} size={13} /> : <StarEmpty key={s} size={13} />
          ))}
        </View>
      </View>

      {item.comment ? (
        <Text style={styles.commentText}>{item.comment}</Text>
      ) : null}

      <Text style={styles.dateText}>
        {new Date(item.createdAt).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })}
      </Text>
    </View>
  ), []);

  const ListEmptyComponent = useMemo(() => {
    if (isLoading) {
      return (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="small" color={Brand.primary} />
          <Text style={styles.loadingText}>Loading verified reviews...</Text>
        </View>
      );
    }
    return (
      <View style={styles.emptyReviewsCard}>
        <Text style={styles.emptyTitle}>No reviews yet</Text>
        <Text style={styles.emptySub}>
          Be the first customer to book and review this service!
        </Text>
      </View>
    );
  }, [isLoading]);

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={handleDismiss}
      statusBarTranslucent>
      <View style={styles.overlay}>
        {/* Backdrop Fade */}
        <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]}>
          <Pressable style={{ flex: 1 }} onPress={handleDismiss} />
        </Animated.View>

        {/* Slide Up Sheet Container */}
        <Animated.View
          style={[
            styles.sheetContainer,
            { transform: [{ translateY: slideAnim }] },
            { paddingBottom: insets.bottom || 16 },
          ]}>
          <View style={styles.handlePill} />

          <FlatList
            data={allReviews}
            renderItem={renderReviewItem}
            keyExtractor={(item) => item.id}
            ListHeaderComponent={ListHeaderComponent}
            ListEmptyComponent={ListEmptyComponent}
            ListFooterComponent={
              isFetchingNextPage ? (
                <View style={{ paddingVertical: 16 }}>
                  <ActivityIndicator size="small" color={Brand.primary} />
                </View>
              ) : undefined
            }
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.5}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />
        </Animated.View>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  sheetContainer: {
    backgroundColor: Brand.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '88%',
    overflow: 'hidden',
  },
  handlePill: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 4,
  },
  listContent: {
    paddingBottom: 24,
  },
  headerContentWrap: {
    backgroundColor: Brand.white,
  },
  heroBannerWrap: {
    height: 190,
    backgroundColor: '#F8FAFC',
    position: 'relative',
    overflow: 'hidden',
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F6',
  },
  heroBanner: {
    width: '100%',
    height: '100%',
  },
  categoryBadge: {
    position: 'absolute',
    bottom: 12,
    left: 16,
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0052CC',
  },
  closeFloatingBtn: {
    position: 'absolute',
    top: 12,
    right: 16,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
  },
  serviceMetaCard: {
    padding: Spacing.screen,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  faqSection: {
    paddingHorizontal: Spacing.screen,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  faqHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  faqSectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  faqBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  faqBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#2563EB',
  },
  faqItem: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    marginBottom: 8,
    overflow: 'hidden',
    backgroundColor: '#F8FAFC',
  },
  faqQuestionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  faqQuestionText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E293B',
    flex: 1,
    paddingRight: 8,
  },
  faqArrow: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '800',
  },
  faqAnswerWrap: {
    paddingHorizontal: 14,
    paddingBottom: 12,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#EEF2F6',
    backgroundColor: '#FFFFFF',
  },
  faqAnswerText: {
    fontSize: 12,
    lineHeight: 18,
    color: '#475569',
  },
  titleRow: {
    marginBottom: 8,
  },
  serviceTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#0F172A',
    lineHeight: 25,
  },
  priceAndRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  priceBlock: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  displayPrice: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
  },
  originalPrice: {
    fontSize: 14,
    color: '#94A3B8',
    textDecorationLine: 'line-through',
  },
  offerBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  offerBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803D',
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFBEB',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  ratingValueText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#B45309',
  },
  infoPillsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  successPill: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  successPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#166534',
  },
  dbDescription: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 19,
  },
  reviewsSectionHeader: {
    paddingHorizontal: Spacing.screen,
    paddingTop: 16,
    paddingBottom: 8,
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  reviewsSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  reviewsCountSub: {
    fontSize: 12,
    color: '#64748B',
  },
  reviewCard: {
    marginHorizontal: Spacing.screen,
    marginBottom: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  avatarCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0369A1',
  },
  userMeta: {
    flex: 1,
  },
  userName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  verifiedTag: {
    fontSize: 10,
    color: '#16A34A',
    fontWeight: '600',
  },
  starRow: {
    flexDirection: 'row',
    gap: 2,
  },
  commentText: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 18,
    marginBottom: 6,
  },
  dateText: {
    fontSize: 10,
    color: '#94A3B8',
  },
  loadingWrap: {
    paddingVertical: 32,
    alignItems: 'center',
    gap: 8,
  },
  loadingText: {
    fontSize: 12,
    color: '#64748B',
  },
  emptyReviewsCard: {
    margin: Spacing.screen,
    padding: 24,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  emptySub: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
  },
});

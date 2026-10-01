import { memo, useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Polyline } from 'react-native-svg';
import { $variables, styles } from '../../Track/track.styles';
import type { TrackStage } from '../../Profile/constants';

function CheckmarkIcon() {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" fill="none"
      stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <Polyline points="20 6 9 17 4 12" />
    </Svg>
  );
}

function PinMapIcon() {
  return (
    <Svg width={13} height={13} viewBox="0 0 24 24" fill="none"
      stroke={$variables.primaryDark} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <Circle cx="12" cy="10" r="3" />
    </Svg>
  );
}

// Pure React Native pulsing indicator for active step
function ActiveStepBeacon() {
  const pulseAnim = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.4,
          duration: 700,
          useNativeDriver: true,
        }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [pulseAnim]);

  return (
    <Animated.View
      style={[
        localStyles.beaconDot,
        {
          opacity: pulseAnim,
        },
      ]}
    />
  );
}

interface Props {
  stages: TrackStage[];
  onLiveLocation?: () => void;
}

export const TrackTimeline = memo(function TrackTimeline({
  stages,
  onLiveLocation,
}: Props) {
  return (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>Order & Service Timeline</Text>

      {stages.map((stage, idx) => {
        const isLast = idx === stages.length - 1;
        const isDone = stage.status === 'done';
        const isActive = stage.status === 'active';
        const showLiveMapBtn =
          isActive &&
          (stage.id === 'journey' || stage.id === 'nearby') &&
          onLiveLocation;

        const stageTitle = stage.title || (stage as any).label || 'Service Update';
        const stageTime = stage.timestamp || (stage as any).time;

        return (
          <View
            key={stage.id}
            style={[styles.stepItem, isLast && styles.stepItemLast]}>
            {/* Connecting vertical line */}
            {!isLast && (
              <View
                style={[
                  styles.timelineLine,
                  isDone && styles.timelineLineActive,
                ]}
              />
            )}

            {/* Stepper Dot */}
            <View
              style={[
                styles.timelineDot,
                isDone && styles.timelineDotDone,
                isActive && styles.timelineDotActive,
              ]}>
              {isDone ? (
                <CheckmarkIcon />
              ) : isActive ? (
                <ActiveStepBeacon />
              ) : null}
            </View>

            {/* Step text content */}
            <View style={styles.stepContentWrap}>
              <View style={localStyles.titleRow}>
                <Text
                  style={[
                    styles.stepTitle,
                    isDone && styles.stepTitleDone,
                    isActive && styles.stepTitleActive,
                  ]}>
                  {stageTitle}
                </Text>
                {stageTime ? (
                  <Text style={styles.stepTimeText}>{stageTime}</Text>
                ) : null}
              </View>

              <Text style={styles.stepDescription}>{stage.description}</Text>

              {/* Live Location action button on active journey step */}
              {showLiveMapBtn ? (
                <Pressable
                  style={localStyles.mapBtn}
                  onPress={onLiveLocation}
                  accessibilityRole="button"
                  accessibilityLabel="View live location on map">
                  <PinMapIcon />
                  <Text style={localStyles.mapBtnText}>View Live Location</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
});

const localStyles = StyleSheet.create({
  beaconDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  mapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: $variables.radius.sm,
    backgroundColor: $variables.primaryLight,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  mapBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: $variables.primaryDark,
  },
});

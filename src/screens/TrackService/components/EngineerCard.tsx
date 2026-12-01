import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import Svg, { Path } from 'react-native-svg';
import { resolveApiMediaUrl } from '@/utils/invoiceLink';
import { $variables, styles } from '../../Track/track.styles';
import type { Engineer } from '../../Profile/constants';

function PhoneIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none"
      stroke={$variables.primaryDark} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.27h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.85a16 16 0 0 0 6.29 6.29l1.95-1.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7a2 2 0 0 1 1.72 2.02z" />
    </Svg>
  );
}

function ChatIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none"
      stroke="#059669" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </Svg>
  );
}

function StarIcon() {
  return (
    <Svg width={12} height={12} viewBox="0 0 24 24" fill="#F59E0B" stroke="#F59E0B" strokeWidth="1.5">
      <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </Svg>
  );
}

interface Props {
  engineer: Engineer;
  onCall?: () => void;
  onChat?: () => void;
  hideContactActions?: boolean;
}

export const EngineerCard = memo(function EngineerCard({
  engineer,
  onCall,
  onChat,
  hideContactActions,
}: Props) {
  const photoUri = resolveApiMediaUrl(engineer.photo || (engineer as any).profilePhoto);

  return (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>Assigned Service Professional</Text>

      <View style={styles.proCardRow}>
        <View style={styles.proLeftCol}>
          {photoUri ? (
            <ExpoImage
              source={{ uri: photoUri }}
              style={styles.proAvatarLg}
              contentFit="cover"
              priority="high"
              cachePolicy="memory-disk"
              transition={0}
            />
          ) : (
            <View style={styles.proAvatarLg}>
              <Text style={styles.proAvatarLgText}>
                {engineer.name ? engineer.name.charAt(0).toUpperCase() : 'M'}
              </Text>
            </View>
          )}

          <View style={{ flex: 1 }}>
            <Text style={styles.proName} numberOfLines={1}>
              {engineer.name}
            </Text>
            <View style={styles.proRatingRow}>
              <StarIcon />
              <Text style={styles.proRatingText}>{engineer.rating || '4.9'}</Text>
              <Text style={styles.proTagText}>• Certified Pro</Text>
            </View>
          </View>
        </View>

        {/* Action icons: Call & WhatsApp */}
        {!hideContactActions && Boolean(engineer.phone) && onCall && (
          <View style={styles.proActionsRow}>
            <Pressable
              style={styles.proActionBtn}
              onPress={onCall}
              accessibilityRole="button"
              accessibilityLabel="Call service technician">
              <PhoneIcon />
            </Pressable>
            {onChat && (
              <Pressable
                style={[styles.proActionBtn, { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }]}
                onPress={onChat}
                accessibilityRole="button"
                accessibilityLabel="Chat with service technician on WhatsApp">
                <ChatIcon />
              </Pressable>
            )}
          </View>
        )}
      </View>
    </View>
  );
});

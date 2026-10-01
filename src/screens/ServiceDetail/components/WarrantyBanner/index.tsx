import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Polyline } from 'react-native-svg';
import { $variables } from '../../serviceDetail.styles';

function ShieldCheckIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none"
      stroke="#16A34A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <Polyline points="9 12 11 14 15 10" />
    </Svg>
  );
}

export const WarrantyBanner = memo(function WarrantyBanner() {
  return (
    <View style={localStyles.wrapper}>
      <View style={localStyles.iconWrap}>
        <ShieldCheckIcon />
      </View>
      <View style={localStyles.textCol}>
        <Text style={localStyles.title}>30-Day Service Revisit Guarantee</Text>
        <Text style={localStyles.subtitle}>
          All repairs include a free revisit within 30 days if the same issue recurs.
        </Text>
      </View>
    </View>
  );
});

const localStyles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: $variables.spacing.screen,
    marginTop: $variables.spacing.sm,
    backgroundColor: '#F0FDF4',
    borderRadius: $variables.radius.md,
    padding: 12,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textCol: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 12,
    fontWeight: '700',
    color: '#15803D',
  },
  subtitle: {
    fontSize: 11,
    color: '#166534',
    lineHeight: 16,
  },
});

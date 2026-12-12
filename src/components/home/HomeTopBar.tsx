import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { ETA_LABEL } from '../../content/checkout';
import { useLocationStore } from '../../store/locationStore';
import { Logo } from '../ui/Logo';
import { Icon } from '../ui/Icon';
import { BagButton } from './BagButton';

type Props = {
  bagCount: number;
  onBag: () => void;
  /** Opens the location sheet. Leave out to hide the delivery row (Browse only shows logo and bag). */
  onLocation?: () => void;
};

/** Logo and bag on top, delivery address and ETA underneath. Scrolls with the page. */
export const HomeTopBar = memo(function HomeTopBar({ bagCount, onBag, onLocation }: Props) {
  const place = useLocationStore((s) => s.place);

  return (
    <View style={styles.wrap}>
      <View style={styles.topRow}>
        <Logo size={46} variant="full" />
        <BagButton count={bagCount} onPress={onBag} />
      </View>

      {onLocation && (
        <View style={styles.deliverRow}>
          <Pressable accessibilityRole="button" accessibilityLabel="Change delivery location" onPress={onLocation} style={styles.deliverCol}>
            <Text style={styles.deliverLabel}>Bringing it to</Text>
            <View style={styles.addressRow}>
              <Icon name="pin" size={16} color={colors.blue} strokeWidth={2.2} />
              <Text style={styles.address} numberOfLines={1}>
                {place.title}
              </Text>
              <Icon name="chevronDown" size={16} color={colors.black} strokeWidth={2.4} />
            </View>
          </Pressable>
          <View style={styles.eta}>
            <Icon name="clock" size={14} color={colors.blue} strokeWidth={2.4} />
            <Text style={styles.etaText}>{ETA_LABEL}</Text>
          </View>
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { gap: 14 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  deliverRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  deliverCol: { flex: 1, gap: 2 },
  deliverLabel: { fontFamily: fonts.body, fontSize: 12, color: colors.slate },
  addressRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  address: { flexShrink: 1, fontFamily: fonts.bodyStrong, fontSize: 15, color: colors.black },
  eta: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 32, paddingHorizontal: 12, borderRadius: 16, backgroundColor: colors.ice },
  etaText: { fontFamily: fonts.bodyStrong, fontSize: 13, color: colors.blue },
});

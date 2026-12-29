import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Pressable, Linking, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { colors, fonts, spacing, borderRadius, minTouchTarget } from '../styles/theme';
import homeContent from '../content/home.json';
import { trackPixelEvent } from '../utils/metaPixel';

const web = Platform.OS === 'web';

interface AppBarProps {
  title?: string;
  showBackButton?: boolean;
  onBackPress?: () => void;
  rightComponent?: React.ReactNode;
}

export default function AppBar({
  showBackButton = false,
  onBackPress,
  rightComponent,
}: AppBarProps) {
  // Every screen is reached from the home screen, so "back" always means "home".
  // We navigate home explicitly rather than router.back(): back() is a no-op in
  // this web build when the app boots straight onto a route (deep links, refreshes
  // and shared links all arrive through the 404.html SPA fallback, empty stack).
  const handleBack = () => {
    if (onBackPress) {
      onBackPress();
      return;
    }
    router.replace('/');
  };

  const handleOrder = () => {
    trackPixelEvent('Contact', { source: 'appbar' });
    Linking.openURL(homeContent.cta.whatsappLink);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.content}>
        <View style={styles.left}>
          {showBackButton && (
            <TouchableOpacity
              style={styles.backButton}
              onPress={handleBack}
              accessibilityLabel="Go back to home"
              accessibilityRole="button"
            >
              <Ionicons name="chevron-back" size={22} color={colors.ink} />
            </TouchableOpacity>
          )}
          <Pressable
            onPress={() => router.replace('/')}
            accessibilityRole="link"
            accessibilityLabel="Snackua home"
            style={styles.brand}
          >
            <Text style={styles.brandMark}>Snackua</Text>
            {web && <Text style={styles.brandDev}>थेकुआ</Text>}
          </Pressable>
        </View>

        <View style={styles.right}>
          {rightComponent}
          <Pressable
            onPress={handleOrder}
            accessibilityRole="button"
            accessibilityLabel="Order on WhatsApp"
            style={({ pressed }) => [styles.orderBtn, pressed && { opacity: 0.9 }]}
          >
            <View style={styles.dot} />
            <Text style={styles.orderText}>{web ? 'Order on WhatsApp' : 'Order'}</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.paper,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  content: {
    width: '100%',
    maxWidth: 1180,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    minHeight: 64,
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  right: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  backButton: {
    width: minTouchTarget,
    height: minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -10,
  },
  brand: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  brandMark: {
    fontFamily: fonts.heading,
    fontWeight: '600',
    fontSize: 23,
    color: colors.ink,
    letterSpacing: -0.5,
  },
  brandDev: { fontFamily: fonts.dev, fontSize: 15, color: colors.jaggery },
  orderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.ink,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: borderRadius.pill,
    minHeight: 40,
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#49c35a' },
  orderText: { fontFamily: fonts.body, fontWeight: '600', fontSize: 14, color: colors.paper },
});

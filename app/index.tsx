import React from 'react';
import { View, Text, StyleSheet, ScrollView, Linking, Pressable, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

// Import content data
import homeContent from '../content/home.json';
import { colors, typography, spacing, borderRadius, shadows, minTouchTarget } from '../styles/theme';
import { useGridItemWidth, useTypography } from '../styles/responsive';
import { trackPixelEvent } from '../utils/metaPixel';

// Import components
import HeroImage from '../components/HeroImage';
import FeatureCard from '../components/FeatureCard';
import ProcessStep from '../components/ProcessStep';
import NutritionCard from '../components/NutritionCard';
import Heading from '../components/Heading';

export default function HomeScreen() {
  const type = useTypography();
  // One card per row on phones; the old layout let content-sized cards
  // overflow the viewport and get clipped.
  const featureWidth = useGridItemWidth({ phone: 1, tablet: 2, desktop: 3 });
  const nutritionWidth = useGridItemWidth({ phone: 1, tablet: 2, desktop: 4 });
  const navWidth = useGridItemWidth({ phone: 2, tablet: 2, desktop: 4 });

  const handleWhatsAppPress = () => {
    // Ordering happens in WhatsApp, off-site, so this click is the furthest
    // down the funnel this site can ever measure. Fired before openURL, since
    // navigating away can cancel a pending beacon.
    trackPixelEvent('Contact', { source: 'home_cta' });
    Linking.openURL(homeContent.cta.whatsappLink);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Hero Section */}
        <HeroImage
          title={homeContent.hero.title}
          subtitle={homeContent.hero.subtitle}
          description={homeContent.hero.description}
          ctaText={homeContent.hero.cta}
          backgroundImage={homeContent.hero.backgroundImage}
          onCTAPress={handleWhatsAppPress}
        />

        {/* Features Section */}
        <View style={styles.section}>
          <Heading level={2} style={[type.h2, styles.sectionTitle]}>Why choose Snackua?</Heading>
          <View style={styles.featuresGrid}>
            {homeContent.features.map((feature, index) => (
              <FeatureCard
                key={index}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
                style={{ width: featureWidth }}
              />
            ))}
          </View>
        </View>

        {/* Process Section */}
        <View style={styles.section}>
          <Heading level={2} style={[type.h2, styles.sectionTitle]}>How We Make Our Cookies</Heading>
          <View style={styles.processContainer}>
            {homeContent.process.map((step, index) => (
              <ProcessStep
                key={index}
                step={step.step}
                title={step.title}
                description={step.description}
                image={step.image}
                isLast={index === homeContent.process.length - 1}
              />
            ))}
          </View>
        </View>

        {/* Nutrition Section */}
        <View style={styles.section}>
          <Heading level={2} style={[type.h2, styles.sectionTitle]}>{homeContent.nutrition.title}</Heading>
          <View style={styles.nutritionGrid}>
            {homeContent.nutrition.highlights.map((highlight, index) => (
              <NutritionCard
                key={index}
                icon={highlight.icon}
                title={highlight.title}
                value={highlight.value}
                description={highlight.description}
                style={{ width: nutritionWidth }}
              />
            ))}
          </View>
        </View>

        {/* Navigation Cards */}
        <View style={styles.section}>
          <Heading level={2} style={[type.h2, styles.sectionTitle]}>Explore More</Heading>
          <View style={styles.navigationContainer}>
            <Link href="/our-story" style={[styles.navCard, { width: navWidth }]}>
              <View style={styles.card}>
                <Ionicons name="book-outline" size={32} color={colors.primary} />
                <Text style={styles.cardTitle}>Our Story</Text>
                <Text style={styles.cardDescription}>Heritage meets modern twist</Text>
              </View>
            </Link>

            <Link href="/ingredients" style={[styles.navCard, { width: navWidth }]}>
              <View style={styles.card}>
                <Ionicons name="leaf-outline" size={32} color={colors.primary} />
                <Text style={styles.cardTitle}>Ingredients</Text>
                <Text style={styles.cardDescription}>Clean and high quality</Text>
              </View>
            </Link>

            <Link href="/products" style={[styles.navCard, { width: navWidth }]}>
              <View style={styles.card}>
                <Ionicons name="cube-outline" size={32} color={colors.primary} />
                <Text style={styles.cardTitle}>Products</Text>
                <Text style={styles.cardDescription}>Our healthy cookies</Text>
              </View>
            </Link>

            <Link href="/why-jaggery" style={[styles.navCard, { width: navWidth }]}>
              <View style={styles.card}>
                <Ionicons name="heart-outline" size={32} color={colors.primary} />
                <Text style={styles.cardTitle}>Why Palm Jaggery</Text>
                <Text style={styles.cardDescription}>The sweet truth</Text>
              </View>
            </Link>

            {/* The blog lives at /blog as standalone static pages (not an
                expo-router route), so this is a plain RN-Web anchor: it renders
                a real, crawlable <a href="/blog"> and does a full-page
                navigation, rather than expo-router's client-side routing (which
                has no /blog route and would 404). */}
            <View
              {...(Platform.OS === 'web' ? ({ href: '/blog' } as any) : {})}
              accessibilityRole="link"
              style={[styles.navCard, { width: navWidth }]}
            >
              <View style={styles.card}>
                <Ionicons name="newspaper-outline" size={32} color={colors.primary} />
                <Text style={styles.cardTitle}>Blog</Text>
                <Text style={styles.cardDescription}>Thekua, Chhath & eating well</Text>
              </View>
            </View>
          </View>
        </View>

        {/* CTA Section */}
        <View style={styles.ctaSection}>
          <Heading level={2} style={[type.h2, styles.ctaTitle]}>{homeContent.cta.title}</Heading>
          <Text style={[type.lead, styles.ctaDescription]}>{homeContent.cta.description}</Text>
          <Pressable
            style={({ pressed }) => [styles.ctaButton, pressed && styles.ctaButtonPressed]}
            onPress={handleWhatsAppPress}
            accessibilityRole="button"
            accessibilityLabel={homeContent.cta.buttonText}
          >
            <Ionicons name="logo-whatsapp" size={24} color={colors.white} />
            <Text style={styles.buttonText}>{homeContent.cta.buttonText}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  section: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
  },
  sectionTitle: {
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  processContainer: {
    paddingHorizontal: spacing.md,
  },
  nutritionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  navigationContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  navCard: {
    marginBottom: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    // expo-router renders <Link> as an anchor and the child View as
    // inline-flex, which would otherwise shrink-wrap to its text.
    width: '100%',
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    ...shadows.md,
    minHeight: 140,
    justifyContent: 'center',
  },
  cardTitle: {
    ...typography.h4,
    textAlign: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  cardDescription: {
    ...typography.bodySmall,
    textAlign: 'center',
  },
  ctaSection: {
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xxl,
    backgroundColor: colors.surface,
    marginTop: spacing.xl,
  },
  ctaTitle: {
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  ctaDescription: {
    textAlign: 'center',
    marginBottom: spacing.xl,
    maxWidth: 500,
  },
  ctaButton: {
    backgroundColor: colors.whatsapp,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    minHeight: minTouchTarget,
    borderRadius: borderRadius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.lg,
  },
  ctaButtonPressed: {
    opacity: 0.85,
  },
  buttonText: {
    ...typography.button,
    color: colors.white,
    marginLeft: spacing.sm,
  },
});

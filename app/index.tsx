import React from 'react';
import { View, Text, StyleSheet, ScrollView, Linking, Pressable, Platform, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import homeContent from '../content/home.json';
import ingredientsContent from '../content/ingredients.json';
import { colors, spacing, borderRadius, shadows, minTouchTarget, fonts } from '../styles/theme';
import { useBreakpoint, useTypography } from '../styles/responsive';
import { trackPixelEvent } from '../utils/metaPixel';

const web = Platform.OS === 'web';

// The six headline ingredients, shortened for the pills. The pack lists a few
// baking basics too — the "full list is on every pack" note sits below them.
const INGREDIENTS = ingredientsContent.ingredients.map((i) => i.name);
const FREE_FROM = ['No maida', 'No refined oil', 'No refined sugar', 'Eggless', 'No artificial preservatives'];

// A short mono eyebrow label.
function Eyebrow({ children, onDark = false }: { children: React.ReactNode; onDark?: boolean }) {
  return (
    <Text style={[styles.eyebrow, onDark && { color: colors.marigold }]}>{children}</Text>
  );
}

function WhatsAppButton({ label, onPress, variant = 'ink' }: { label: string; onPress: () => void; variant?: 'ink' | 'paper' }) {
  const paper = variant === 'paper';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.waBtn,
        { backgroundColor: paper ? colors.paper : colors.ink },
        pressed && { opacity: 0.9, transform: [{ scale: 0.99 }] },
      ]}
    >
      <View style={styles.waDot} />
      <Text style={[styles.waText, { color: paper ? colors.ink : colors.paper }]}>{label}</Text>
    </Pressable>
  );
}

export default function HomeScreen() {
  const type = useTypography();
  const bp = useBreakpoint();
  const isDesktop = bp === 'desktop';

  const handleWhatsAppPress = () => {
    trackPixelEvent('Contact', { source: 'home_cta' });
    Linking.openURL(homeContent.cta.whatsappLink);
  };

  const navCards = [
    { href: '/our-story', icon: 'book-outline', title: 'Our story', desc: 'Heritage, re-baked' },
    { href: '/ingredients', icon: 'leaf-outline', title: 'Ingredients', desc: 'The full, honest list' },
    { href: '/products', icon: 'cube-outline', title: 'Products', desc: 'The thekua, boxed' },
    { href: '/why-jaggery', icon: 'heart-outline', title: 'Why palm jaggery', desc: 'The sweet truth' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>

        {/* Utility bar */}
        <View style={styles.util}>
          <View style={styles.inner}>
            <View style={styles.utilRow}>
              <Text style={styles.utilText}><Text style={{ color: colors.marigold }}>●</Text>  Baked, not fried</Text>
              <Text style={styles.utilText}>Pan-India delivery</Text>
              {isDesktop && <Text style={styles.utilText}>Made in Bengaluru</Text>}
            </View>
          </View>
        </View>

        {/* Nav */}
        <View style={styles.nav}>
          <View style={styles.inner}>
            <View style={styles.navRow}>
              <View style={styles.brand}>
                <Text style={styles.brandMark}>Snackua</Text>
              </View>
              <View style={styles.navLinks}>
                {isDesktop && <>
                  <Link href="/our-story" style={styles.navLink}>Our story</Link>
                  <Link href="/ingredients" style={styles.navLink}>Ingredients</Link>
                  <Link href="/products" style={styles.navLink}>Products</Link>
                </>}
                <WhatsAppButton label="Order on WhatsApp" onPress={handleWhatsAppPress} />
              </View>
            </View>
          </View>
        </View>

        {/* Hero */}
        <View style={styles.heroBand}>
          <View style={styles.inner}>
            <View style={[styles.heroRow, { flexDirection: isDesktop ? 'row' : 'column' }]}>
              <View style={[styles.heroLeft, isDesktop && { flex: 1.1, paddingRight: spacing.xxl }]}>
                <Eyebrow>A Bihari classic, re-baked</Eyebrow>
                <Text style={[type.hero, styles.heroTitle]}>
                  The thekua you grew up on.{' '}
                  <Text style={{ color: colors.jaggery }}>Baked, not fried.</Text>
                </Text>
                <Text style={[type.lead, styles.heroLede]}>{homeContent.hero.description}</Text>
                <View style={styles.spec}>
                  <Text style={styles.specText}>atta · ghee · palm jaggery</Text>
                </View>
                <View style={styles.heroCtas}>
                  <WhatsAppButton label="Order on WhatsApp" onPress={handleWhatsAppPress} />
                  <Link href="/our-story" style={styles.ghostBtn}>Read our story</Link>
                </View>
                <Text style={styles.trust}>
                  <Text style={{ color: colors.ink, fontWeight: '600' }}>Pan-India delivery.</Text> No artificial preservatives, ever.
                </Text>
              </View>
              <View style={[styles.heroRight, isDesktop && { flex: 1 }]}>
                <View style={styles.shot}>
                  <Image
                    source={{ uri: '/images/products/cookie-hero.jpg' }}
                    style={styles.shotImg}
                    resizeMode="cover"
                    accessibilityLabel="A baked Snackua thekua beside chunks of palm jaggery"
                  />
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Honest label */}
        <View style={styles.khoaBand}>
          <View style={styles.inner}>
            <Eyebrow>Nothing to hide</Eyebrow>
            <Text style={[type.h2, styles.bandTitle]}>
              Real ingredients.{'\n'}
              <Text style={{ color: colors.jaggery }}>Nothing you can't pronounce.</Text>
            </Text>
            <View style={styles.pills}>
              {INGREDIENTS.map((name) => (
                <View key={name} style={[styles.pill, styles.pillFill]}>
                  <Text style={styles.pillFillText}>{name}</Text>
                </View>
              ))}
            </View>
            <Text style={styles.pillsNote}>Plus a few baking basics — the full list is on every pack.</Text>
            <View style={styles.pills}>
              {FREE_FROM.map((claim) => (
                <View key={claim} style={styles.pill}>
                  <Text style={styles.pillText}>{claim}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Baked, not fried + the numbers */}
        <View style={styles.paperBand}>
          <View style={styles.inner}>
            <View style={[styles.splitRow, { flexDirection: isDesktop ? 'row' : 'column' }]}>
              <View style={[styles.splitLeft, isDesktop && { flex: 1, paddingRight: spacing.xxl }]}>
                <Eyebrow>The whole point</Eyebrow>
                <Text style={[type.h2, styles.bandTitle]}>
                  <Text style={styles.struck}>Deep-fried.</Text>{'\n'}We <Text style={{ color: colors.jaggery }}>bake</Text> it instead.
                </Text>
                <Text style={[type.body, styles.bodyDim]}>
                  Thekua is traditionally deep-fried. We bake ours — the same nutty, jaggery-rich
                  crunch, with the goodness of pure desi ghee. The taste of home, without the heaviness.
                </Text>
              </View>
              <View style={[styles.statGrid, isDesktop && { flex: 1 }]}>
                {homeContent.nutrition.highlights.map((h) => (
                  <View key={h.title} style={styles.statTile}>
                    <Text style={styles.statValue}>{h.value.split(' ')[0]}</Text>
                    <Text style={styles.statLabel}>{h.title}</Text>
                    <Text style={styles.statSub}>{h.value.replace(h.value.split(' ')[0], '').trim()}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </View>

        {/* How we make it */}
        <View style={styles.khoaBand}>
          <View style={styles.inner}>
            <Eyebrow>How we make it</Eyebrow>
            <Text style={[type.h2, styles.bandTitle, { marginBottom: spacing.xl }]}>Made by hand, baked with love.</Text>
            <View style={styles.stepsGrid}>
              {homeContent.process.map((step) => (
                <View key={step.step} style={[styles.step, isDesktop && { width: '18%' }]}>
                  <Text style={styles.stepNum}>{String(step.step).padStart(2, '0')}</Text>
                  <Text style={styles.stepTitle}>{step.title}</Text>
                  <Text style={styles.stepDesc}>{step.description}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Real pack — made here, delivered everywhere */}
        <View style={styles.paperBand}>
          <View style={styles.inner}>
            <View style={[styles.splitRow, { flexDirection: isDesktop ? 'row' : 'column', alignItems: 'center' }]}>
              <View style={[styles.packShot, isDesktop && { flex: 1, marginRight: spacing.xxl }]}>
                <Image
                  source={{ uri: '/images/products/product-package.jpg' }}
                  style={styles.shotImg}
                  resizeMode="cover"
                  accessibilityLabel="A Snackua pouch out on the road, headed across India"
                />
              </View>
              <View style={[styles.splitLeft, isDesktop && { flex: 1 }]}>
                <Eyebrow>Made here, sent everywhere</Eyebrow>
                <Text style={[type.h2, styles.bandTitle]}>
                  Baked in Bengaluru.{'\n'}<Text style={{ color: colors.jaggery }}>Delivered across India.</Text>
                </Text>
                <Text style={[type.body, styles.bodyDim]}>
                  Baked in Bengaluru, then sealed and shipped pan-India — so a taste of Bihar reaches you
                  wherever you are.
                </Text>
                <View style={{ marginTop: spacing.lg }}>
                  <WhatsAppButton label="Order on WhatsApp" onPress={handleWhatsAppPress} />
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Made to carry — the 4 o'clock fix */}
        <View style={styles.khoaBand}>
          <View style={styles.inner}>
            <Eyebrow>Made to carry</Eyebrow>
            <Text style={[type.h2, styles.bandTitle, { marginBottom: spacing.lg }]}>
              The answer to 4 o'clock hunger.{'\n'}<Text style={{ color: colors.jaggery }}>The desi way.</Text>
            </Text>
            <Text style={[type.body, styles.bodyDim, isDesktop && { maxWidth: '70%' }]}>
              We put it in a pouch on purpose. It slips into a tiffin, a handbag or a carry-on — small,
              sealed and portioned — so a little piece of home is there when the afternoon slump hits,
              instead of a packet of chips.
            </Text>
            <View style={[styles.pills, { marginTop: spacing.xl }]}>
              <View style={[styles.pill, styles.pillFill]}><Text style={styles.pillFillText}>Fits any tiffin</Text></View>
              <View style={[styles.pill, styles.pillFill]}><Text style={styles.pillFillText}>Travel-ready</Text></View>
              <View style={[styles.pill, styles.pillFill]}><Text style={styles.pillFillText}>Portion-controlled</Text></View>
            </View>
          </View>
        </View>

        {/* Heritage dark band */}
        <View style={styles.heritageBand}>
          <View style={styles.inner}>
            <View style={isDesktop ? { maxWidth: '62%' } : undefined}>
              <Eyebrow onDark>Born in Bihar</Eyebrow>
              <Text style={[type.h2, styles.heritageTitle]}>The prasad at the heart of Chhath.</Text>
              <Text style={styles.heritageBody}>
                For generations, thekua has been pressed by hand and raised to the rising sun on the
                banks of the Ganga — the one sweet a Bihari family sends when it can't send itself. We
                make it the old way, and bake it for today.
              </Text>
              <View
                {...(web ? ({ href: '/blog/why-thekua-chhath-puja' } as any) : {})}
                accessibilityRole="link"
              >
                <Text style={styles.heritageLink}>Read the story of thekua  →</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Explore */}
        <View style={styles.paperBand}>
          <View style={styles.inner}>
            <View style={styles.exploreHead}>
              <View>
                <Eyebrow>Explore</Eyebrow>
                <Text style={[type.h2, styles.bandTitle]}>More of the story</Text>
              </View>
            </View>
            <View style={styles.exploreGrid}>
              {navCards.map((c) => (
                <Link key={c.href} href={c.href as any} style={[styles.exploreCard, { width: isDesktop ? '23%' : '48%' }]}>
                  <View style={styles.exploreCardInner}>
                    <Ionicons name={c.icon as any} size={26} color={colors.jaggery} />
                    <Text style={styles.exploreTitle}>{c.title}</Text>
                    <Text style={styles.exploreDesc}>{c.desc}</Text>
                  </View>
                </Link>
              ))}
              <View
                {...(web ? ({ href: '/blog' } as any) : {})}
                accessibilityRole="link"
                style={[styles.exploreCard, styles.exploreCardDark, { width: isDesktop ? '23%' : '48%' }]}
              >
                <View style={[styles.exploreCardInner, styles.exploreCardInnerDark]}>
                  <Ionicons name="newspaper-outline" size={26} color={colors.marigold} />
                  <Text style={[styles.exploreTitle, { color: colors.paper }]}>Journal</Text>
                  <Text style={[styles.exploreDesc, { color: 'rgba(251,246,236,0.65)' }]}>Thekua, Chhath & eating well</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Final CTA */}
        <View style={styles.finalBand}>
          <View style={styles.inner}>
            <View style={styles.finalInner}>
              <Text style={[type.h1, styles.finalTitle]}>{homeContent.cta.title}</Text>
              <Text style={styles.finalDesc}>{homeContent.cta.description}</Text>
              <WhatsAppButton label={homeContent.cta.buttonText} onPress={handleWhatsAppPress} variant="paper" />
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.inner}>
            <View style={[styles.footerTop, { flexDirection: isDesktop ? 'row' : 'column' }]}>
              <View style={[styles.footerBrandCol, isDesktop && { flex: 1.5 }]}>
                <View style={styles.brand}>
                  <Text style={[styles.brandMark, { color: colors.paper }]}>Snackua</Text>
                </View>
                <Text style={styles.footerBlurb}>
                  Baked thekua, made in Bengaluru and delivered across India. The taste of Bihar,
                  lighter.
                </Text>
              </View>
              <View style={[styles.footerCol, isDesktop && { flex: 1 }]}>
                <Text style={styles.footerH}>Learn</Text>
                <Link href="/our-story" style={styles.footerLink}>Our story</Link>
                <Link href="/how-we-make" style={styles.footerLink}>How we make it</Link>
                <Link href="/why-jaggery" style={styles.footerLink}>Why palm jaggery</Link>
              </View>
              <View style={[styles.footerCol, isDesktop && { flex: 1 }]}>
                <Text style={styles.footerH}>Product</Text>
                <Link href="/products" style={styles.footerLink}>The thekua</Link>
                <Link href="/ingredients" style={styles.footerLink}>Ingredients</Link>
                <Link href="/nutrition" style={styles.footerLink}>Nutrition</Link>
              </View>
              <View style={[styles.footerCol, isDesktop && { flex: 1 }]}>
                <Text style={styles.footerH}>Contact</Text>
                <Link href="/contact" style={styles.footerLink}>Get in touch</Link>
                <Link href="/faqs" style={styles.footerLink}>FAQs</Link>
                <Link href="/policies" style={styles.footerLink}>Policies</Link>
              </View>
            </View>
            <View style={styles.footerBase}>
              <Text style={styles.footerBaseText}>© Snackua 2027 · FSSAI licensed</Text>
              <Text style={styles.footerBaseText}>Baked · not fried</Text>
            </View>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const MAXW = 1180;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.paper },
  scrollContent: { flexGrow: 1 },
  inner: { width: '100%', maxWidth: MAXW, alignSelf: 'center', paddingHorizontal: spacing.lg },

  // Shared
  eyebrow: {
    fontFamily: fonts.mono, color: colors.jaggery, fontSize: 12,
    letterSpacing: 2, textTransform: 'uppercase', marginBottom: spacing.md,
  },
  bandTitle: { marginBottom: spacing.lg },
  bodyDim: { color: colors.text.secondary, maxWidth: 460, marginTop: spacing.sm },

  // Utility bar
  util: { backgroundColor: colors.ink },
  utilRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: spacing.xl, height: 40 },
  utilText: { fontFamily: fonts.mono, color: 'rgba(251,246,236,0.85)', fontSize: 11.5, letterSpacing: 1.5, textTransform: 'uppercase' },

  // Nav
  nav: { backgroundColor: colors.paper, borderBottomWidth: 1, borderBottomColor: colors.line },
  navRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 72 },
  brand: { flexDirection: 'row', alignItems: 'baseline', gap: 10 },
  brandMark: { fontFamily: fonts.heading, fontWeight: '600', fontSize: 25, color: colors.ink, letterSpacing: -0.5 },
  brandDev: { fontFamily: fonts.dev, fontSize: 16, color: colors.jaggery },
  navLinks: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  navLink: { fontFamily: fonts.body, fontWeight: '500', fontSize: 15, color: colors.ink },

  // WhatsApp button
  waBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingVertical: 12, borderRadius: borderRadius.pill, minHeight: minTouchTarget },
  waDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#49c35a' },
  waText: { fontFamily: fonts.body, fontWeight: '600', fontSize: 15 },

  // Hero
  heroBand: { backgroundColor: colors.paper, paddingVertical: spacing.huge },
  heroRow: { alignItems: 'center', gap: spacing.xl },
  heroLeft: { width: '100%' },
  heroTitle: { marginBottom: spacing.lg },
  heroLede: { maxWidth: 440, marginBottom: spacing.lg },
  spec: { alignSelf: 'flex-start', backgroundColor: colors.khoa, borderWidth: 1, borderColor: colors.line, borderRadius: borderRadius.sm, paddingHorizontal: 14, paddingVertical: 9, marginBottom: spacing.lg },
  specText: { fontFamily: fonts.mono, fontSize: 13, color: colors.ink, letterSpacing: 1 },
  heroCtas: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md, flexWrap: 'wrap' },
  ghostBtn: { borderWidth: 1.5, borderColor: colors.ink, color: colors.ink, paddingHorizontal: 22, paddingVertical: 13, borderRadius: borderRadius.pill, fontFamily: fonts.body, fontWeight: '600', fontSize: 15, textAlign: 'center' },
  trust: { fontFamily: fonts.body, color: colors.text.secondary, fontSize: 14 },
  heroRight: { width: '100%', alignItems: 'center', position: 'relative' },
  shot: { width: '100%', aspectRatio: 1, borderRadius: 28, backgroundColor: '#ECDBC4', overflow: 'hidden' },
  shotImg: { width: '100%', height: '100%', resizeMode: 'cover' },
  packShot: { width: '100%', aspectRatio: 1.35, borderRadius: 28, backgroundColor: '#ECDBC4', overflow: 'hidden' },
  stamp: { position: 'absolute', right: -6, bottom: -14, width: 96, height: 96, borderRadius: 48, backgroundColor: colors.marigold, color: colors.ink, fontFamily: fonts.dev, fontSize: 34, textAlign: 'center', lineHeight: 96, ...shadows.md },

  // Honest label
  khoaBand: { backgroundColor: colors.khoa, paddingVertical: spacing.huge },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: spacing.md },
  pill: { borderWidth: 1, borderColor: colors.text.light, borderRadius: borderRadius.pill, paddingHorizontal: 16, paddingVertical: 10 },
  pillText: { fontFamily: fonts.mono, fontSize: 12, color: colors.text.secondary, letterSpacing: 1, textTransform: 'uppercase' },
  pillFill: { backgroundColor: 'transparent', borderColor: colors.ink, borderWidth: 1.5 },
  pillFillText: { fontFamily: fonts.mono, fontSize: 12, color: colors.ink, letterSpacing: 1, textTransform: 'uppercase' },
  pillsNote: { fontFamily: fonts.body, fontSize: 13.5, color: colors.text.light, marginTop: spacing.md },

  // Baked not fried + stats
  paperBand: { backgroundColor: colors.paper, paddingVertical: spacing.huge },
  splitRow: { gap: spacing.xl, alignItems: 'flex-start' },
  splitLeft: { width: '100%' },
  struck: { color: colors.text.secondary, textDecorationLine: 'line-through', textDecorationColor: colors.sindoor },
  statGrid: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  statTile: { flexGrow: 1, flexBasis: '45%', backgroundColor: colors.khoa, borderRadius: borderRadius.lg, padding: 22 },
  statValue: { fontFamily: fonts.heading, fontWeight: '600', fontSize: 32, color: colors.jaggery, lineHeight: 36 },
  statLabel: { fontFamily: fonts.body, fontWeight: '600', fontSize: 15, color: colors.ink, marginTop: 8 },
  statSub: { fontFamily: fonts.mono, fontSize: 11, color: colors.text.secondary, letterSpacing: 0.5, textTransform: 'uppercase', marginTop: 4 },

  // Steps
  stepsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg, justifyContent: 'space-between' },
  step: { width: '100%' },
  stepNum: { fontFamily: fonts.mono, fontSize: 13, color: colors.jaggery, letterSpacing: 2, marginBottom: 10 },
  stepTitle: { fontFamily: fonts.heading, fontWeight: '500', fontSize: 18, color: colors.ink, marginBottom: 6 },
  stepDesc: { fontFamily: fonts.body, fontSize: 13.5, color: colors.text.secondary, lineHeight: 20 },

  // Heritage
  heritageBand: { backgroundColor: colors.espresso, paddingVertical: spacing.giant, overflow: 'hidden', position: 'relative' },
  heritageMark: { position: 'absolute', right: -20, top: -70, fontFamily: fonts.dev, fontSize: 320, lineHeight: 320, color: 'rgba(232,121,27,0.11)' },
  heritageTitle: { color: colors.paper, maxWidth: 420, marginBottom: spacing.md },
  heritageBody: { fontFamily: fonts.body, color: 'rgba(251,246,236,0.72)', fontSize: 18, lineHeight: 28, maxWidth: 560, marginBottom: spacing.lg },
  heritageLink: { fontFamily: fonts.body, fontWeight: '600', color: colors.marigold, fontSize: 16 },

  // Explore
  exploreHead: { marginBottom: spacing.xl },
  exploreGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: '2%', rowGap: spacing.md as any },
  exploreCard: { marginBottom: spacing.md },
  exploreCardInner: { width: '100%', borderWidth: 1, borderColor: colors.line, borderRadius: borderRadius.lg, padding: spacing.lg, minHeight: 150, justifyContent: 'flex-end', gap: 10, backgroundColor: colors.paper },
  exploreCardDark: {},
  exploreCardInnerDark: { backgroundColor: colors.espresso, borderColor: colors.espresso },
  exploreTitle: { fontFamily: fonts.heading, fontWeight: '500', fontSize: 19, color: colors.ink },
  exploreDesc: { fontFamily: fonts.body, fontSize: 13.5, color: colors.text.secondary },

  // Final CTA
  finalBand: { backgroundColor: colors.espresso, paddingVertical: spacing.giant },
  finalInner: { alignItems: 'center' },
  finalTitle: { color: colors.paper, textAlign: 'center', marginBottom: spacing.md },
  finalDesc: { fontFamily: fonts.body, color: 'rgba(251,246,236,0.9)', fontSize: 18, textAlign: 'center', marginBottom: spacing.xl, maxWidth: 440 },

  // Footer
  footer: { backgroundColor: colors.ink, paddingTop: spacing.huge, paddingBottom: spacing.xl },
  footerTop: { gap: spacing.xl },
  footerBrandCol: { marginBottom: spacing.md },
  footerBlurb: { fontFamily: fonts.body, color: 'rgba(251,246,236,0.6)', fontSize: 14, marginTop: 14, maxWidth: 320, lineHeight: 21 },
  footerCol: { marginBottom: spacing.md, gap: 10 },
  footerH: { fontFamily: fonts.mono, fontSize: 11, color: colors.marigold, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 6 },
  footerLink: { fontFamily: fonts.body, fontSize: 15, color: 'rgba(251,246,236,0.82)' },
  footerBase: { borderTopWidth: 1, borderTopColor: 'rgba(251,246,236,0.14)', marginTop: spacing.xl, paddingTop: spacing.lg, flexDirection: 'row', justifyContent: 'space-between' },
  footerBaseText: { fontFamily: fonts.mono, fontSize: 12, color: 'rgba(251,246,236,0.5)', letterSpacing: 1 },
});

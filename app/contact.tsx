import React from 'react';
import { View, Text, StyleSheet, ScrollView, Linking, Platform, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AppBar from '../components/AppBar';
import Card from '../components/Card';
import HeroSection from '../components/HeroSection';
import CTAButton from '../components/CTAButton';
import Heading from '../components/Heading';
import contactContent from '../content/contact.json';
import { colors, spacing, typography, minTouchTarget } from '../styles/theme';
import { trackPixelEvent } from '../utils/metaPixel';

export default function ContactScreen() {
  const handleWhatsAppPress = () => {
    const message = encodeURIComponent(contactContent.whatsapp.message);
    // Clean the phone number for WhatsApp (remove + and dashes)
    const cleanPhoneNumber = contactContent.whatsapp.number.replace(/[+\-\s]/g, '');
    
    // For Indian numbers, ensure proper formatting
    let formattedNumber = cleanPhoneNumber;
    if (cleanPhoneNumber.startsWith('91')) {
      // Already has country code
      formattedNumber = cleanPhoneNumber;
    } else if (cleanPhoneNumber.length === 10) {
      // Indian mobile number without country code
      formattedNumber = `91${cleanPhoneNumber}`;
    }
    
    const url = `whatsapp://send?phone=${formattedNumber}&text=${message}`;
    
    if (Platform.OS === 'web') {
      // Ordering happens in WhatsApp, off-site, so this click is the furthest
      // down the funnel this site can ever measure. Fired before openURL,
      // since navigating away can cancel a pending beacon.
      trackPixelEvent('Contact', { source: 'contact_page' });
      // For web, use the standard wa.me format
      const webUrl = `https://wa.me/${formattedNumber}?text=${message}`;
      Linking.openURL(webUrl);
    } else {
      // For mobile apps
      Linking.openURL(url);
    }
  };

  const handleEmailPress = () => {
    Linking.openURL(`mailto:${contactContent.email}`);
  };

  const handleSocialPress = (platform: string, handle: string) => {
    let url = '';
    switch (platform) {
      case 'instagram':
        url = `https://instagram.com/${handle}`;
        break;
      case 'facebook':
        url = `https://facebook.com/${handle}`;
        break;
    }
    if (url) {
      Linking.openURL(url);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <AppBar 
        title="Contact" 
        showBackButton 
      />
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <HeroSection
          title={contactContent.title}
          subtitle={contactContent.subtitle}
        />
        
        <View style={styles.content}>
          {/* WhatsApp CTA */}
          <Card style={styles.ctaCard}>
            <View style={styles.ctaHeader}>
              <Ionicons name="logo-whatsapp" size={32} color={colors.whatsapp} />
              <Heading level={2} style={styles.ctaTitle}>Order on WhatsApp</Heading>
            </View>
            <Text style={styles.ctaDescription}>
              Get in touch with us directly for orders, inquiries, or any questions.
            </Text>
            <CTAButton
              title={contactContent.whatsapp.buttonText}
              onPress={handleWhatsAppPress}
              variant="whatsapp"
              icon="logo-whatsapp"
              size="large"
              style={styles.whatsappButton}
            />
          </Card>

          {/* Contact Information */}
          <Card style={styles.infoCard}>
            <Heading level={2} style={styles.sectionTitle}>Contact Information</Heading>
            
            <View style={styles.contactItem}>
              <Ionicons name="mail" size={20} color={colors.primary} />
              <Text 
                style={styles.contactText}
                onPress={handleEmailPress}
              >
                {contactContent.email}
              </Text>
            </View>
            
            <View style={styles.contactItem}>
              <Ionicons name="call" size={20} color={colors.primary} />
              <Text style={styles.contactText}>
                {contactContent.whatsapp.number}
              </Text>
            </View>
          </Card>

          {/* Social Media */}
          <Card style={styles.socialCard}>
            <Heading level={2} style={styles.sectionTitle}>Follow Us</Heading>
            <View style={styles.socialLinks}>
              <Pressable
                style={({ pressed }) => [styles.socialItem, pressed && styles.pressed]}
                onPress={() => handleSocialPress('instagram', contactContent.socialMedia.instagram)}
                accessibilityRole="link"
                accessibilityLabel={`Instagram: ${contactContent.socialMedia.instagram}`}
              >
                <Ionicons name="logo-instagram" size={24} color="#E4405F" />
                <Text style={styles.socialText}>{contactContent.socialMedia.instagram}</Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [styles.socialItem, pressed && styles.pressed]}
                onPress={() => handleSocialPress('facebook', contactContent.socialMedia.facebook)}
                accessibilityRole="link"
                accessibilityLabel={`Facebook: ${contactContent.socialMedia.facebook}`}
              >
                <Ionicons name="logo-facebook" size={24} color="#1877F2" />
                <Text style={styles.socialText}>{contactContent.socialMedia.facebook}</Text>
              </Pressable>
            </View>
          </Card>

          {/* Business Hours */}
          <Card style={styles.hoursCard}>
            <Heading level={2} style={styles.sectionTitle}>Business Hours</Heading>
            <View style={styles.hoursItem}>
              <Text style={styles.hoursLabel}>Weekdays:</Text>
              <Text style={styles.hoursValue}>{contactContent.businessHours.weekdays}</Text>
            </View>
            <View style={styles.hoursItem}>
              <Text style={styles.hoursLabel}>Weekends:</Text>
              <Text style={styles.hoursValue}>{contactContent.businessHours.weekends}</Text>
            </View>
            <Text style={styles.timezoneText}>
              All times in {contactContent.businessHours.timezone}
            </Text>
          </Card>

          {/* Delivery Info */}
          <Card style={styles.deliveryCard}>
            <Heading level={2} style={styles.sectionTitle}>Delivery Information</Heading>
            <View style={styles.deliveryItem}>
              <Text style={styles.deliveryLabel}>Areas:</Text>
              <Text style={styles.deliveryValue}>{contactContent.deliveryInfo.areas}</Text>
            </View>
            <View style={styles.deliveryItem}>
              <Text style={styles.deliveryLabel}>Timeline:</Text>
              <Text style={styles.deliveryValue}>{contactContent.deliveryInfo.timeline}</Text>
            </View>
            <View style={styles.deliveryItem}>
              <Text style={styles.deliveryLabel}>Charges:</Text>
              <Text style={styles.deliveryValue}>{contactContent.deliveryInfo.charges}</Text>
            </View>
          </Card>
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
    paddingBottom: spacing.xl,
  },
  content: {
    paddingHorizontal: spacing.lg,
  },
  ctaCard: {
    marginBottom: spacing.lg,
    alignItems: 'center',
  },
  ctaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  ctaTitle: {
    ...typography.h3,
    marginLeft: spacing.sm,
  },
  ctaDescription: {
    ...typography.body,
    textAlign: 'center',
    marginBottom: spacing.lg,
    lineHeight: 24,
  },
  whatsappButton: {
    width: '100%',
  },
  infoCard: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.h4,
    marginBottom: spacing.md,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  contactText: {
    ...typography.body,
    marginLeft: spacing.sm,
    color: colors.primary,
  },
  socialCard: {
    marginBottom: spacing.lg,
  },
  socialLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
  },
  socialItem: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    minWidth: '30%',
    minHeight: minTouchTarget,
    paddingVertical: spacing.xs,
  },
  pressed: {
    opacity: 0.6,
  },
  socialText: {
    ...typography.bodySmall,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  hoursCard: {
    marginBottom: spacing.lg,
  },
  hoursItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  hoursLabel: {
    ...typography.body,
    fontWeight: '500',
  },
  hoursValue: {
    ...typography.body,
    color: colors.text.secondary,
    // Long opening hours would otherwise push past the card on narrow screens.
    flex: 1,
    textAlign: 'right',
    marginLeft: spacing.sm,
  },
  timezoneText: {
    ...typography.bodySmall,
    color: colors.text.light,
    fontStyle: 'italic',
    marginTop: spacing.sm,
  },
  deliveryCard: {
    marginBottom: spacing.lg,
  },
  deliveryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  deliveryLabel: {
    ...typography.body,
    fontWeight: '500',
  },
  deliveryValue: {
    ...typography.body,
    color: colors.text.secondary,
    flex: 1,
    textAlign: 'right',
  },
});

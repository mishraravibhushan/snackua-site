import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, borderRadius } from '../styles/theme';
import { useTypography } from '../styles/responsive';
import Heading from './Heading';

interface HeroSectionProps {
  title: string;
  subtitle?: string;
  description?: string;
  children?: React.ReactNode;
}

export default function HeroSection({
  title,
  subtitle,
  description,
  children,
}: HeroSectionProps) {
  const type = useTypography();

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Heading level={1} style={[type.h1, styles.title]}>{title}</Heading>
        <View style={styles.rule} />
        {subtitle && <Text style={[type.lead, styles.subtitle]}>{subtitle}</Text>}
        {description && <Text style={[type.body, styles.description]}>{description}</Text>}
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.paper,
    paddingTop: spacing.huge,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  content: {
    width: '100%',
    maxWidth: 1180,
    alignSelf: 'center',
    alignItems: 'flex-start',
  },
  title: {
    textAlign: 'left',
    color: colors.ink,
    marginBottom: spacing.md,
  },
  rule: {
    width: 56,
    height: 4,
    borderRadius: borderRadius.pill,
    backgroundColor: colors.jaggery,
    marginBottom: spacing.lg,
  },
  subtitle: {
    textAlign: 'left',
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  description: {
    textAlign: 'left',
    color: colors.text.secondary,
    maxWidth: 620,
  },
});

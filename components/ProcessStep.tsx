import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { colors, typography, spacing, borderRadius, shadows } from '../styles/theme';
import PlaceholderImage from './PlaceholderImage';
import Heading from './Heading';

interface ProcessStepProps {
  step: number;
  title: string;
  description: string;
  image: string;
  isLast?: boolean;
}

export default function ProcessStep({ step, title, description, image, isLast = false }: ProcessStepProps) {
  const hasImage = image && !image.includes('placeholder');

  return (
    <View style={styles.container}>
      <View style={styles.stepContainer}>
        <View style={styles.stepNumber}>
          <Text style={styles.stepText}>{step}</Text>
        </View>
        {!isLast && <View style={styles.connector} />}
      </View>
      <View style={styles.content}>
        {hasImage ? (
          <Image source={{ uri: image }} style={styles.image} resizeMode="cover" accessibilityLabel={title} />
        ) : (
          <PlaceholderImage
            width={250}
            height={250}
            icon="camera-outline"
            text={`Process ${step}\n(600x400px)`}
            backgroundColor={colors.background}
          />
        )}
        <Heading level={3} style={styles.title}>{title}</Heading>
        <Text style={styles.description}>{description}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginBottom: spacing.xl,
  },
  stepContainer: {
    alignItems: 'center',
    marginRight: spacing.lg,
  },
  stepNumber: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.md,
  },
  stepText: {
    ...typography.h4,
    color: colors.white,
    fontWeight: 'bold',
  },
  connector: {
    width: 2,
    height: 100,
    backgroundColor: colors.accent,
    marginTop: spacing.sm,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    // Without this a flex child refuses to shrink below its content width,
    // which pushed the fixed-size image past the screen edge.
    minWidth: 0,
  },
  image: {
    width: '100%',
    maxWidth: 400,
    aspectRatio: 1,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
  },
  title: {
    ...typography.h4,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  description: {
    ...typography.body,
    textAlign: 'center',
    color: colors.text.secondary,
  },
});

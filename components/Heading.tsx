import React from 'react';
import { Text, type TextProps } from 'react-native';

type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

interface HeadingProps extends TextProps {
  /** Heading rank. On web this renders a real <h1>–<h6>. Defaults to 2. */
  level?: HeadingLevel;
  children: React.ReactNode;
}

/**
 * A semantic heading.
 *
 * On web (react-native-web) `accessibilityRole="header"` + `aria-level`
 * makes this render a real <h1>–<h6> element, which screen readers announce
 * as a heading and search engines use to understand the page outline. On
 * native it carries the platform "header" trait. It looks identical to a
 * <Text> with the same style — heading rank and font size are intentionally
 * independent (e.g. a card title can be an <h3> styled like body text).
 */
export default function Heading({ level = 2, children, ...rest }: HeadingProps) {
  return (
    <Text accessibilityRole="header" aria-level={level} {...rest}>
      {children}
    </Text>
  );
}

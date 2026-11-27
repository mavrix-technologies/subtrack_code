import { ScreenContainer, ScreenHeader } from '@/components/ui';
import { tokens } from '@/constants/design-tokens';
import { legalPages, type LegalPageId } from '@/constants/legal';
import { useTheme } from '@/contexts/theme';
import { useLocalSearchParams } from 'expo-router';
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

const isLegalPageId = (value: string): value is LegalPageId => value in legalPages;

export default function LegalPageScreen() {
  const { page } = useLocalSearchParams<{ page?: string }>();
  const { palette } = useTheme();
  // react-doctor-disable-next-line react-doctor/react-compiler-no-manual-memoization
  const styles = useMemo(() => createStyles(palette), [palette]);

  const pageId = page && isLegalPageId(page) ? page : 'privacy';
  const content = legalPages[pageId];

  return (
    <ScreenContainer
      scrollable
      header={<ScreenHeader title={content.title} />}
    >
      <View style={styles.content}>
        <Text style={styles.title}>{content.title}</Text>
        <Text style={styles.subtitle}>{content.subtitle}</Text>
        <Text style={styles.updated}>Last updated: {content.updatedAt}</Text>

        <View style={styles.divider} />

        {/* react-doctor-disable-next-line react-doctor/rn-no-scrollview-mapped-list */}
        {content.sections.map((section) => (
          <View key={section.title} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            {section.body.map((paragraph) => (
              <Text key={paragraph} style={styles.body}>
                {paragraph}
              </Text>
            ))}
          </View>
        ))}
      </View>
    </ScreenContainer>
  );
}

const createStyles = (palette: any) => StyleSheet.create({
  content: {
    paddingTop: tokens.spacing.md,
  },
  title: {
    color: palette.text,
    fontSize: tokens.typography.titleLarge.fontSize,
    fontWeight: tokens.typography.titleLarge.fontWeight,
    letterSpacing: 0,
  },
  subtitle: {
    color: palette.muted,
    fontSize: tokens.typography.body.fontSize,
    fontWeight: '600',
    lineHeight: 20,
    marginTop: 6,
  },
  updated: {
    color: palette.primary,
    fontSize: tokens.typography.caption.fontSize,
    fontWeight: '800',
    marginTop: 12,
  },
  divider: {
    backgroundColor: palette.border,
    height: StyleSheet.hairlineWidth,
    marginBottom: tokens.spacing.xl,
    marginTop: tokens.spacing.lg,
  },
  section: {
    marginBottom: tokens.spacing.xl,
  },
  sectionTitle: {
    color: palette.text,
    fontSize: tokens.typography.titleMedium.fontSize,
    fontWeight: tokens.typography.titleMedium.fontWeight,
    marginBottom: 8,
  },
  body: {
    color: palette.muted,
    fontSize: tokens.typography.body.fontSize,
    fontWeight: '500',
    lineHeight: 22,
    marginBottom: 10,
  },
});

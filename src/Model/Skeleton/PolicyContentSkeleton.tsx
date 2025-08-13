import React from 'react';
import { View, StyleSheet } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { useResponsive } from '../../Controller/Styles/useResponsive';

type PolicyContentSkeletonProps = {
  sectionCount?: number;
  linesPerSection?: number;
  baseColor?: string;
  highlightColor?: string;
};

const PolicyContentSkeleton = ({
  sectionCount = 3,
  linesPerSection = 6,
  baseColor = '#E1E9EE',
  highlightColor = '#F0E7FF',
}: PolicyContentSkeletonProps) => {
  const { hp, wp } = useResponsive();
  const styles = makeStyles(hp, wp);

  const headingWidthFor = (sectionIndex: number) => {
    const widths = [wp(60), wp(52), wp(66)];
    return widths[sectionIndex % widths.length];
  };

  const lineWidthFor = (lineIndex: number) => {
    const widths = [wp(92), wp(84), wp(76)];
    return widths[lineIndex % widths.length];
  };

  return (
    <SkeletonPlaceholder backgroundColor={baseColor} highlightColor={highlightColor}>
      <View style={styles.container}>
        {Array.from({ length: sectionCount }).map((_, sectionIndex) => (
          <View key={`section-${sectionIndex}`} style={styles.section}>
            <View style={[styles.heading, { width: headingWidthFor(sectionIndex) }]} />
            {Array.from({ length: linesPerSection }).map((_, lineIndex) => (
              <View
                key={`section-${sectionIndex}-line-${lineIndex}`}
                style={[styles.paragraphLine, { width: lineWidthFor(lineIndex) }]}
              />
            ))}
          </View>
        ))}
      </View>
    </SkeletonPlaceholder>
  );
};

export default PolicyContentSkeleton;

const makeStyles = (
  hp: (i: number) => number,
  wp: (i: number) => number,
) => StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: wp(4),
    paddingBottom: hp(4),
  },
  section: {
    marginBottom: hp(3),
  },
  heading: {
    height: hp(3),
    borderRadius: 6,
    marginBottom: hp(1.5),
  },
  paragraphLine: {
    height: hp(1.6),
    borderRadius: 4,
    marginBottom: hp(1.2),
  },
}); 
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
  baseColor = '#ffffff',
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
      <SkeletonPlaceholder.Item paddingHorizontal={wp(4)} paddingBottom={hp(4)} width={'100%'}>
        {Array.from({ length: sectionCount }).map((_, sectionIndex) => (
          <SkeletonPlaceholder.Item key={`section-${sectionIndex}`} marginBottom={hp(3)}>
            <SkeletonPlaceholder.Item height={hp(3)} borderRadius={6} marginBottom={hp(1.5)} width={headingWidthFor(sectionIndex)} />
            {Array.from({ length: linesPerSection }).map((_, lineIndex) => (
              <SkeletonPlaceholder.Item
                key={`section-${sectionIndex}-line-${lineIndex}`}
                height={hp(1.6)}
                borderRadius={4}
                marginBottom={hp(1.2)}
                width={lineWidthFor(lineIndex)}
              />
            ))}
          </SkeletonPlaceholder.Item>
        ))}
      </SkeletonPlaceholder.Item>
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
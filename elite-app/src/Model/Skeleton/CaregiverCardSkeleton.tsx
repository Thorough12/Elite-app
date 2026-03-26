import React from 'react';
import { View } from 'react-native';
import { useResponsive } from '../../Controller/Styles/useResponsive';
import { useColor } from '../Color/useColor';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';

const CaregiverCardSkeleton = () => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();

  return (
    <SkeletonPlaceholder
      backgroundColor={Colors.secondary_007}
      highlightColor={Colors.secondary_001}>
      <View
        style={{
          width: wp(88),
          height: hp(16),
          borderRadius: wp(5),
          marginTop: hp(2),
          flexDirection: 'row',
          padding: wp(4),
        }}>
        {/* Profile Image Skeleton */}
        <View style={{ flex: 0.7, alignItems: 'center', justifyContent: 'center' }}>
          <View
            style={{
              width: wp(30),
              height: wp(30),
              borderRadius: wp(5),
            }}
          />
        </View>

        {/* Content Skeleton */}
        <View style={{ flex: 1, justifyContent: 'center', gap: hp(1.5) }}>
          {/* Name */}
          <View style={{ width: wp(40), height: hp(2.5), borderRadius: wp(1) }} />

          {/* Tag */}
          <View style={{ width: wp(30), height: hp(3), borderRadius: wp(5) }} />

          {/* Role */}
          <View style={{ width: wp(35), height: hp(2), borderRadius: wp(1) }} />
        </View>
      </View>
    </SkeletonPlaceholder>
  );
};

export default CaregiverCardSkeleton; 
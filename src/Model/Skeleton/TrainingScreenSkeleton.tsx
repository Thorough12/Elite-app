import React from 'react';
import { View } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { useResponsive } from '../../Controller/Styles/useResponsive';
import { useColor } from '../Color/useColor';

interface trainingScreenSkeletonProps {
  type?: "all" | "item";
}

const TrainingScreenSkeleton: React.FC<trainingScreenSkeletonProps> = ({ type = "all" }) => {
  const { hp, wp } = useResponsive();
  const Colors = useColor();

  return (
    <SkeletonPlaceholder
      backgroundColor="#ffffff"
      highlightColor="#F0E7FF"
    >
      <View>
        {/* Topics Skeleton */}
        {type === "all" && <View style={{ paddingLeft: wp(4), marginBottom: hp(2), marginTop: hp(3) }}>
          <View style={{ width: wp(20), height: hp(2.5), borderRadius: 8, marginBottom: hp(1) }} />
          <View style={{ flexDirection: 'row' }}>
            {[1, 2, 3, 4, 5].map((_, idx) => (
              <View key={idx} style={{ width: wp(18), height: hp(4), borderRadius: 15, marginRight: wp(2) }} />
            ))}
          </View>
        </View>}
        {/* Ongoing, Popular, All Courses Skeletons */}
        {[1, 2, 3].map((_, idx) => (
          <View key={idx} style={{ paddingHorizontal: wp(4), marginBottom: hp(2) }}>
            <View style={{ width: wp(40), height: hp(2.5), borderRadius: 8, marginBottom: hp(1.5) }} />
            <View style={{ flexDirection: 'row' }}>
              {[1, 2].map((__, jdx) => (
                <View key={jdx} style={{ width: wp(78), height: hp(16), borderRadius: wp(5), marginRight: wp(4) }} />
              ))}
            </View>
          </View>
        ))}
      </View>
    </SkeletonPlaceholder>
  );
};

export default TrainingScreenSkeleton; 
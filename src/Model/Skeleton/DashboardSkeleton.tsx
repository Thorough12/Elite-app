import React from 'react';
import { View } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { useResponsive } from '../../Controller/Styles/useResponsive';
import { useColor } from '../Color/useColor';

const DashboardSkeleton = () => {
  const { wp, hp } = useResponsive();
  const items = Array.from({ length: 8 }); // 4 per row, 2 rows

  const Colors = useColor()
  return (
    <SkeletonPlaceholder
    backgroundColor={Colors.secondary_007}
     borderRadius={4}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-start' }}>
        {items.map((_, idx) => (
          <View
            key={idx}
            style={{
              width: wp(20),
              height: wp(25),
              borderRadius: wp(6),
              marginRight: (idx + 1) % 4 === 0 ? 0 : wp(3),
              marginTop: hp(3.5),
              alignItems: 'center',
              backgroundColor: 'transparent',
              borderWidth:0.5,
              justifyContent:'center'
            }}
          >
            <View
              style={{
                width: wp(8),
                height: wp(8),
                borderRadius: wp(4),
                backgroundColor: undefined, // let SkeletonPlaceholder handle color
              }}
            />
            <View style={{ height: hp(1) }} />
            <View
              style={{
                width: wp(16),
                height: hp(2),
                borderRadius: wp(1),
                backgroundColor: undefined, // let SkeletonPlaceholder handle color
                marginTop: 8,
              }}
            />
          </View>
        ))}
      </View>
    </SkeletonPlaceholder>
  );
};

export default DashboardSkeleton; 
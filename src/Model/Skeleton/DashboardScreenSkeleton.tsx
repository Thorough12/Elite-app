import React from 'react';
import { View } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';

const DashboardScreenSkeleton = ({ wp, hp }: { wp: (v: number) => number, hp: (v: number) => number }) => (
  <SkeletonPlaceholder
   backgroundColor="#ffffff"
   highlightColor="#F0E7FF"
  >
    <SkeletonPlaceholder.Item>
      {/* Header */}
      <SkeletonPlaceholder.Item flexDirection="row" alignItems="center"  marginLeft={wp(5)}>
        {/* <SkeletonPlaceholder.Item width={wp(12)} height={wp(12)} borderRadius={wp(6)} /> */}
        <SkeletonPlaceholder.Item width={wp(40)} height={wp(6)} borderRadius={wp(3)} marginLeft={wp(3)} />
      </SkeletonPlaceholder.Item>

      {/* Horizontal Card List */}
      <SkeletonPlaceholder.Item flexDirection="row" marginTop={hp(4)} marginLeft={wp(5)}>
        {[1, 2].map((_, idx) => (
          <SkeletonPlaceholder.Item
            key={idx}
            width={wp(80)}
            height={hp(22)}
            borderRadius={wp(7)}
            marginRight={wp(4)}
          />
        ))}
      </SkeletonPlaceholder.Item>

      {/* Section Title */}
      <SkeletonPlaceholder.Item width={wp(40)} height={wp(6)} borderRadius={wp(3)} marginTop={hp(4)} marginLeft={wp(5)} />

      {/* Service List */}
      <SkeletonPlaceholder.Item flexDirection="row" marginTop={hp(2)} marginLeft={wp(5)}>
        {[1, 2, 3].map((_, idx) => (
          <SkeletonPlaceholder.Item
            key={idx}
            width={wp(22)}
            height={wp(18)}
            borderRadius={wp(4)}
            marginRight={wp(3)}
          />
        ))}
      </SkeletonPlaceholder.Item>

      {/* Section Title */}
      <SkeletonPlaceholder.Item width={wp(40)} height={wp(6)} borderRadius={wp(3)} marginTop={hp(4)} marginLeft={wp(5)} />

      {/* Caregiver List */}
      <SkeletonPlaceholder.Item marginTop={hp(2)} marginLeft={wp(5)}>
        {[1, 2].map((_, idx) => (
          <SkeletonPlaceholder.Item
            key={idx}
            width={wp(90)}
            height={hp(12)}
            borderRadius={wp(4)}
            marginBottom={hp(2)}
          />
        ))}
      </SkeletonPlaceholder.Item>
    </SkeletonPlaceholder.Item>
  </SkeletonPlaceholder>
);

export default DashboardScreenSkeleton; 
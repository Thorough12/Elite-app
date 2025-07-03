import React from 'react';
import { View } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { useResponsive } from '../../Controller/Styles/useResponsive';
import { useColor } from '../Color/useColor';

const NotificationScreenSkeleton = () => {
    const { wp, hp } = useResponsive();
    const Colors = useColor();
    return (
        <SkeletonPlaceholder
            backgroundColor={Colors.secondary_007}
            highlightColor={Colors.secondary_001}
            borderRadius={8}>
            <View style={{ padding: 16 }}>
                {/* Render 5 skeleton notification items */}
                {[...Array(10)].map((_, idx) => (
                    <View key={idx} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 24 }}>
                        {/* Circle for icon/avatar */}
                        <View style={{ width: 48, height: 48, borderRadius: 24 }} />
                        <View style={{ marginLeft: 16, flex: 1 }}>
                            {/* Title line */}
                            <View style={{ width: '60%', height: 16, borderRadius: 4, marginBottom: 8 }} />
                            {/* Description line */}
                            <View style={{ width: '80%', height: 12, borderRadius: 4 }} />
                        </View>
                    </View>
                ))}
            </View>
        </SkeletonPlaceholder>
    );
};

export default NotificationScreenSkeleton; 
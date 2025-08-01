import React from 'react';
import { View, StyleSheet } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { useResponsive } from '../../Controller/Styles/useResponsive';
import { useColor } from '../Color/useColor';
import { ColorObject } from '../Color/ColorName';


const EvvItemSkeleton = () => {
    const { hp, wp } = useResponsive();
    const Colors = useColor();
    const styles = makeStyles(Colors, hp, wp);

    return (
        <SkeletonPlaceholder
            backgroundColor="#ffffff"
            highlightColor="#F0E7FF"
        >
            <View>
                {Array.from({ length: 7 }).map((_, index) => (
                    <View key={index} style={styles.dayRowContainer}>
                        <View style={styles.dayRowSkeleton}>
                            <View style={styles.dayInfoSkeleton}>
                                <View style={styles.dayTextSkeleton} />
                                <View style={styles.dateTextSkeleton} />
                            </View>



                            <View style={styles.detailsContainerSkeleton}>
                              
                                <View style={styles.spacer} />
                                {/* Show Tasks Button Skeleton */}
                                <View style={ {
                                    flex: 1, borderRadius: 10,
                                    height: hp(4),
                                    alignSelf: 'center',
                                }} />
                               
                                <View style={styles.spacer} />
                              
                                <View style={styles.showTasksButtonSkeleton} />
                            </View>

                        </View>
                    </View>
                ))}

                {/* Total Working Hours Card Skeleton */}
                <View style={styles.totalHoursContainer}>
                    <View style={styles.totalHoursCardSkeleton}>
                        <View style={styles.totalHoursTextSkeleton} />
                        <View style={styles.totalHoursValueSkeleton} />
                    </View>
                </View>
            </View>
        </SkeletonPlaceholder>
    );
};

export default EvvItemSkeleton;

const makeStyles = (
    Colors: ColorObject,
    hp: (i: number) => number,
    wp: (i: number) => number,
) =>
    StyleSheet.create({
        dayRowContainer: {
            marginBottom: hp(1.5),
        },
        dayRowSkeleton: {
            height: hp(6.3),
            width: '100%',
            flexDirection: 'row',
            alignItems: 'center',
        },
        dayInfoSkeleton: {
            flex: 0.3,
            paddingLeft: wp(1),
        },
        dayTextSkeleton: {
            width: wp(12),
            height: hp(1.5),
            borderRadius: 4,
            marginBottom: hp(0.5),
        },
        dateTextSkeleton: {
            width: wp(15),
            height: hp(1.5),
            borderRadius: 4,
        },
       
       
        detailsContainerSkeleton: {
            flex: 1.6,
            height: hp(6.3),
            flexDirection: 'row',
            alignItems: 'center',
        },
      
        spacer: {
            width: wp(2),
        },
     
        showTasksButtonSkeleton: {
            flex: 0.6,
            borderRadius: 10,
            height: hp(4),
            alignSelf: 'center',
        },
        totalHoursContainer: {
            marginTop: hp(2),
            alignItems: 'flex-start',
        },
        totalHoursCardSkeleton: {
            width: '40%',
            borderRadius: 10,
            padding: hp(1.5),
            alignItems: 'center',
        },
        totalHoursTextSkeleton: {
            width: wp(20),
            height: hp(1.5),
            borderRadius: 4,
            marginBottom: hp(0.5),
        },
        totalHoursValueSkeleton: {
            width: wp(15),
            height: hp(2),
            borderRadius: 4,
        },
    });
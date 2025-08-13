import React from 'react';
import { View, StyleSheet } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { useResponsive } from '../../Controller/Styles/useResponsive';

const JobPostSkeleton = () => {
  const { hp, wp } = useResponsive();
  const styles = makeStyles(hp, wp);

  return (
    <SkeletonPlaceholder backgroundColor="#ffffff" highlightColor="#F0E7FF">
      <View style={{ alignItems: 'center' }}>
        {Array.from({ length: 3 }).map((_, index) => (
          <View key={index} style={styles.card}>
            <View style={styles.innerTop}>
              <View style={styles.badgeDate} />
              <View style={styles.badgeType} />
              <View style={styles.title} />
              <View style={styles.locationRow}>
                <View style={styles.locationIcon} />
                <View style={styles.locationText} />
              </View>
            </View>
            <View style={styles.footerRow}>
              <View style={styles.postedText} />
              <View style={styles.applyBtn} />
            </View>
          </View>
        ))}
      </View>
    </SkeletonPlaceholder>
  );
};

export default JobPostSkeleton;

const makeStyles = (
  hp: (i: number) => number,
  wp: (i: number) => number,
) =>
  StyleSheet.create({
    card: {
      width: wp(90),
      height: wp(45),
      borderRadius: wp(5),
      marginBottom: hp(2),
    },
    innerTop: {
      backgroundColor: '#F5EEFF',
      width: wp(85),
      alignSelf: 'center',
      marginTop: hp(1),
      height: wp(28),
      borderRadius: wp(5),
      paddingTop: hp(1),
    },
    badgeDate: {
      width: wp(23),
      height: wp(7),
      borderRadius: wp(4),
      marginLeft: wp(2),
    },
    badgeType: {
      width: wp(20),
      height: wp(8),
      borderRadius: wp(3),
      position: 'absolute',
      right: wp(2),
      top: hp(1),
    },
    title: {
      width: wp(70),
      height: hp(2.2),
      borderRadius: 4,
      marginTop: hp(1.5),
      alignSelf: 'center',
    },
    locationRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: hp(1.2),
      paddingHorizontal: wp(3),
    },
    locationIcon: {
      width: wp(4.5),
      height: wp(4.5),
      borderRadius: wp(2.5),
    },
    locationText: {
      width: wp(55),
      height: hp(1.8),
      borderRadius: 4,
      marginLeft: wp(2),
    },
    footerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: hp(1),
      paddingHorizontal: wp(5),
    },
    postedText: {
      width: wp(30),
      height: hp(1.8),
      borderRadius: 4,
    },
    applyBtn: {
      width: wp(25),
      height: hp(4),
      borderRadius: 8,
    },
  }); 
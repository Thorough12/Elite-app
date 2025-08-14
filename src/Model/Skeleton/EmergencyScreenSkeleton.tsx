import React from 'react';
import { View, StyleSheet } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { useResponsive } from '../../Controller/Styles/useResponsive';

const EmergencyScreenSkeleton = () => {
  const { hp, wp } = useResponsive();
  const styles = makeStyles(hp, wp);

  return (
    <SkeletonPlaceholder backgroundColor="#ffffff" highlightColor="#F0E7FF">
      <View style={{ alignItems: 'center', width: '100%' }}>
        {Array.from({ length: 3 }).map((_, idx) => (
          <View key={idx} style={styles.card}>
            <View style={styles.header} />
            <View style={styles.iconCircle} />
            <View style={styles.avatarRow}>
              <View style={styles.avatar} />
              <View style={styles.name} />
            </View>
            <View style={styles.locationRow}>
              <View style={styles.locationIcon} />
              <View style={styles.locationText} />
            </View>
            <View style={styles.footerRow}>
              <View style={styles.primaryBtn} />
              <View style={styles.secondaryBtn} />
            </View>
          </View>
        ))}
      </View>
    </SkeletonPlaceholder>
  );
};

export default EmergencyScreenSkeleton;

const makeStyles = (
  hp: (i: number) => number,
  wp: (i: number) => number,
) =>
  StyleSheet.create({
    card: {
      width: '90%',
      borderRadius: 20,
      marginBottom: hp(2),
      alignSelf: 'center',
      paddingBottom: hp(2),
      overflow: 'hidden',
    },
    header: {
      width: '100%',
      height: hp(11),
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
    },
    iconCircle: {
      width: 83,
      height: 83,
      borderRadius: 41,
      alignSelf: 'center',
      marginTop: -hp(4),
    },
    avatarRow: {
      marginTop: hp(4),
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatar: {
      width: wp(13),
      height: wp(13),
      borderRadius: wp(6.5),
      alignSelf: 'center',
    },
    name: {
      width: wp(40),
      height: hp(2.2),
      borderRadius: 6,
      marginTop: hp(1),
      alignSelf: 'center',
    },
    locationRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: hp(1),
      gap: wp(2),
    },
    locationIcon: {
      width: wp(5),
      height: wp(5),
      borderRadius: wp(2.5),
    },
    locationText: {
      width: wp(60),
      height: hp(2),
      borderRadius: 6,
    },
    footerRow: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      marginTop: hp(2),
      paddingHorizontal: wp(4),
    },
    primaryBtn: {
      width: '45%',
      height: hp(4.8),
      borderRadius: 8,
    },
    secondaryBtn: {
      width: '45%',
      height: hp(4.8),
      borderRadius: 8,
    },
  }); 
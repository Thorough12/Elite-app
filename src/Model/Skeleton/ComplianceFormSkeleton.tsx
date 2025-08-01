import React from 'react';
import { View, StyleSheet } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { useResponsive } from '../../Controller/Styles/useResponsive';

const ComplianceFormSkeleton = () => {
  const { hp, wp } = useResponsive();
  const styles = makeStyles(hp, wp);

  return (
    <SkeletonPlaceholder
      backgroundColor="#ffffff"
      highlightColor="#F0E7FF"
    >
      <View>
        {/* Render 3 Cards */}
        {Array.from({ length: 3 }).map((_, index) => (
          <View key={index} style={styles.cardContainer}>
            {/* Card Title */}
            <View style={styles.cardTitle} />
            
            {/* Inner Container */}
            <View style={styles.innerContainer}>
              {/* Contact Row */}
              <View style={styles.infoRow}>
                <View style={styles.labelText} />
                <View style={styles.valueText} />
              </View>
              
              {/* Address Row */}  
              <View style={styles.infoRow}>
                <View style={styles.labelText} />
                <View style={styles.addressValueText} />
              </View>
              
              {/* Agreement Row */}
              <View style={styles.infoRow}>
                <View style={styles.agreementLabelText} />
                <View style={styles.smallValueText} />
              </View>
            </View>
            
            {/* View Button */}
            <View style={styles.viewButton} />
          </View>
        ))}
      </View>
    </SkeletonPlaceholder>
  );
};

export default ComplianceFormSkeleton;

const makeStyles = (
  hp: (i: number) => number,
  wp: (i: number) => number,
) =>
  StyleSheet.create({
    cardContainer: {
      borderRadius: wp(5),
      height: wp(71),
      width: wp(90),
      marginBottom: hp(2),
      paddingTop: hp(1.5),
      paddingHorizontal: wp(5),
      alignSelf: 'center',
    },
    cardTitle: {
      width: wp(70),
      height: hp(2.5),
      borderRadius: 4,
      marginBottom: hp(2),
    },
    innerContainer: {
      width: wp(80),
      height: wp(40),
      borderRadius: wp(5),
      paddingHorizontal: wp(5),
      paddingTop: hp(2),
      marginBottom: hp(1.5),
    },
    infoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: hp(2),
    },
    labelText: {
      width: wp(18),
      height: hp(1.8),
      borderRadius: 4,
    },
    valueText: {
      width: wp(25),
      height: hp(1.8),
      borderRadius: 4,
      marginLeft: wp(2),
    },
    addressValueText: {
      width: wp(45),
      height: hp(1.8),
      borderRadius: 4,
      marginLeft: wp(2),
    },
    agreementLabelText: {
      width: wp(28),
      height: hp(1.8),
      borderRadius: 4,
    },
    smallValueText: {
      width: wp(15),
      height: hp(1.8),
      borderRadius: 4,
      marginLeft: wp(2),
    },
    viewButton: {
      width: wp(85),
      height: hp(5.5),
      borderRadius: 8,
      alignSelf: 'center',
    },
  });
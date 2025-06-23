import React from 'react';
import { View, StyleSheet } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';

const UpcomingSiftCardSkeleton = ({ cardWidth, cardHeight }: { cardWidth: number, cardHeight: number }) => (
  <SkeletonPlaceholder backgroundColor="#EFE0F9" highlightColor="#F0E7FF">
    <View style={[styles.card, { width: cardWidth, height: cardHeight }]}>
      <View style={styles.profileRow}>
        <View style={styles.profileImage} />
        <View style={styles.profileName} />
      </View>
      <View style={styles.dateRow} />
      <View style={styles.timeRow} />
      <View style={styles.locationRow} />
      <View style={styles.button} />
    </View>
  </SkeletonPlaceholder>
);

const styles = StyleSheet.create({
  card: {
    borderRadius: 10,
    marginRight: 15,
    padding: 15,
    backgroundColor: 'transparent',
    borderWidth:1,
    borderColor:'#ffffff',
    
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  profileName: {
    width: 100,
    height: 18,
    borderRadius: 4,
    marginLeft: 16,
  },
  dateRow: {
    width: '60%',
    height: 16,
    borderRadius: 4,
    marginBottom: 8,
  },
  timeRow: {
    width: '40%',
    height: 16,
    borderRadius: 4,
    marginBottom: 8,
  },
  locationRow: {
    width: '80%',
    height: 16,
    borderRadius: 4,
    marginBottom: 16,
  },
  button: {
    width: '50%',
    height: 32,
    borderRadius: 16,
    alignSelf: 'center',
  },
});

export default UpcomingSiftCardSkeleton;
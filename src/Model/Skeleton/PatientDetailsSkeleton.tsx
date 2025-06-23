import React from 'react';
import { View, StyleSheet } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';

const PatientDetailsSkeleton = () => (
  <SkeletonPlaceholder
   backgroundColor="#ffffff"
   highlightColor="#F0E7FF"
  >
    <View>
      <View style={styles.imageContainer} />
      <View style={styles.contentContainer}>
        <View style={styles.title} />
        <View style={styles.row} />
        <View style={styles.row} />
        <View style={styles.row} />
        <View style={styles.box} />
        <View style={styles.box} />
        <View style={styles.button} />
        <View style={styles.button} />
      </View>
    </View>
  </SkeletonPlaceholder>
);

const styles = StyleSheet.create({
  imageContainer: {
    width: '100%',
    height: '50%',
    // borderRadius: 20,
    marginBottom: 20,
  },
  contentContainer: {
    paddingHorizontal: 20,
  },
  title: {
    width: 180,
    height: 24,
    borderRadius: 4,
    marginBottom: 20,
  },
  row: {
    width: '100%',
    height: 18,
    borderRadius: 4,
    marginBottom: 12,
  },
  box: {
    width: '100%',
    height: 60,
    borderRadius: 8,
    marginBottom: 16,
  },
  button: {
    width: '100%',
    height: 48,
    borderRadius: 24,
    marginBottom: 12,
  },
});

export default PatientDetailsSkeleton;
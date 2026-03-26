import React from 'react';
import { View, StyleSheet } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { useResponsive } from '../../Controller/Styles/useResponsive';

const ChatListSkeleton = () => {
  const { hp, wp } = useResponsive();
  const styles = makeStyles(hp, wp);

  return (
    <SkeletonPlaceholder backgroundColor="#ffffff" highlightColor="#F0E7FF">
      <View style={{ paddingHorizontal: wp(5) }}>
        {Array.from({ length: 8 }).map((_, idx) => (
          <View key={idx} style={styles.row}>
            <View style={styles.avatar} />
            <View style={styles.textBlock}>
              <View style={styles.nameLine} />
              <View style={styles.messageLine} />
            </View>
            <View style={styles.trailing}>
              <View style={styles.timeLine} />
              <View style={styles.badge} />
            </View>
          </View>
        ))}
      </View>
    </SkeletonPlaceholder>
  );
};

export default ChatListSkeleton;

const makeStyles = (
  hp: (i: number) => number,
  wp: (i: number) => number,
) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: hp(1.5),
      borderBottomWidth: 1,
      borderColor: '#eee',
    },
    avatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: '#eee',
    },
    textBlock: {
      flex: 1,
      marginLeft: wp(2.5),
    },
    nameLine: {
      width: wp(40),
      height: hp(2.2),
      borderRadius: 6,
      marginBottom: hp(0.6),
    },
    messageLine: {
      width: wp(55),
      height: hp(1.8),
      borderRadius: 6,
    },
    trailing: {
      marginLeft: wp(2),
      alignItems: 'flex-end',
      justifyContent: 'center',
    },
    timeLine: {
      width: wp(14),
      height: hp(1.6),
      borderRadius: 6,
      marginBottom: hp(0.8),
    },
    badge: {
      width: 18,
      height: 18,
      borderRadius: 9,
    },
  }); 
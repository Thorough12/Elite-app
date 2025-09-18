import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { useResponsive } from '../../Controller/Styles/useResponsive';
import DashboardHeader from '../../View/Components/DashboardHeader';
import Defaultbackground from '../../View/Components/Defaultbackground';
import { BlankSpace } from '../../View/Components/BlankSpace';


const HomeScreenSkeleton = () => {
  const { wp, hp } = useResponsive();

  const styles = StyleSheet.create({
    clockInCard: {
      width: wp(90),
      height: hp(12),
      borderRadius: wp(4),
      marginBottom: hp(2),
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: hp(2),
      paddingHorizontal: wp(2),
    },
    appointmentCard: {
      width: wp(80),
      height: hp(20),
      borderRadius: wp(4),
      marginRight: 15,
    },
    currentShiftCard: {
      width: wp(80),
      height: hp(18),
      borderRadius: wp(4),
      marginRight: 15,
    },
    upcomingShiftCard: {
      width: wp(80),
      height: hp(16),
      borderRadius: wp(4),
      marginRight: 15,
    },
    certificateCard: {
      width: wp(34),
      height: hp(12),
      borderRadius: wp(4),
      marginRight: 15,
    },
  });

  const renderHeaderSkeleton = () => (
    <DashboardHeader
      userName=""
      // isSearch
      onIconPress={() => {}}
      onBellPress={() => {}}
      onChatPress={() => {}}
    />
  );

  const renderClockInSkeleton = () => (
    <SkeletonPlaceholder
      backgroundColor="#ffffff"
      highlightColor="#F0E7FF"
    >
      <View style={styles.clockInCard} />
    </SkeletonPlaceholder>
  );

  const renderSectionHeaderSkeleton = () => (
    <SkeletonPlaceholder
      backgroundColor="#ffffff"
      highlightColor="#F0E7FF"
    >
      <View style={styles.sectionHeader}>
        <View style={{ width: wp(35), height: hp(2.5), borderRadius: 4 }} />
        <View style={{ width: wp(15), height: hp(2), borderRadius: 4 }} />
      </View>
    </SkeletonPlaceholder>
  );

  const renderAppointmentCardsSkeleton = () => (
    <SkeletonPlaceholder
      backgroundColor="#ffffff"
      highlightColor="#F0E7FF"
    >
      <View style={{ flexDirection: 'row' }}>
        {[1, 2, 3].map((item, index) => (
          <View key={index} style={styles.appointmentCard} />
        ))}
      </View>
    </SkeletonPlaceholder>
  );

  const renderCurrentShiftCardsSkeleton = () => (
    <SkeletonPlaceholder
      backgroundColor="#ffffff"
      highlightColor="#F0E7FF"
    >
      <View style={{ flexDirection: 'row' }}>
        {[1, 2, 3].map((item, index) => (
          <View key={index} style={styles.currentShiftCard} />
        ))}
      </View>
    </SkeletonPlaceholder>
  );

  const renderUpcomingShiftCardsSkeleton = () => (
    <SkeletonPlaceholder
      backgroundColor="#ffffff"
      highlightColor="#F0E7FF"
    >
      <View style={{ flexDirection: 'row' }}>
        {[1, 2, 3].map((item, index) => (
          <View key={index} style={styles.upcomingShiftCard} />
        ))}
      </View>
    </SkeletonPlaceholder>
  );

  const renderCertificateCardsSkeleton = () => (
    <SkeletonPlaceholder
      backgroundColor="#ffffff"
      highlightColor="#F0E7FF"
    >
      <View style={{ flexDirection: 'row' }}>
        {[1, 2, 3, 4].map((item, index) => (
          <View key={index} style={styles.certificateCard} />
        ))}
      </View>
    </SkeletonPlaceholder>
  );

  return (
    <View style={{ flex: 1 }}>
      <Defaultbackground>
        {renderHeaderSkeleton()}
        <BlankSpace height={hp(2)} />
        
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1 }}
        >
          <View style={{ width: wp(90) }}>
            
            {/* Clock In Card Skeleton */}
            {renderClockInSkeleton()}

            {/* Open Shift Section */}
            <BlankSpace height={hp(3)} />
            {renderSectionHeaderSkeleton()}
            {renderAppointmentCardsSkeleton()}

            {/* New Assigned Shift Section */}
            <BlankSpace height={hp(3)} />
            {renderSectionHeaderSkeleton()}
            {renderAppointmentCardsSkeleton()}

            {/* Current Shift Section */}
            <BlankSpace height={hp(3)} />
            {renderSectionHeaderSkeleton()}
            {renderCurrentShiftCardsSkeleton()}

            {/* Upcoming Shifts Section */}
            <BlankSpace height={hp(3)} />
            {renderSectionHeaderSkeleton()}
            {renderUpcomingShiftCardsSkeleton()}

            {/* Certificates Section */}
            <BlankSpace height={hp(3)} />
            {renderSectionHeaderSkeleton()}
            {renderCertificateCardsSkeleton()}

            <BlankSpace height={hp(2)} />
          </View>
        </ScrollView>
      </Defaultbackground>
    </View>
  );
};

export default HomeScreenSkeleton;
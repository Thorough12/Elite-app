import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { useResponsive } from '../../Controller/Styles/useResponsive';
import CommonHeader from '../../View/Components/CommonHeader';
import { BlankSpace } from '../../View/Components/BlankSpace';



const AppointmentDetailsSkeleton = () => {
  const { wp, hp } = useResponsive();

  const styles = StyleSheet.create({
    profileContainer: {
      width: wp(90),
      backgroundColor: '#F4EEFD',
      borderRadius: wp(8),
      alignSelf: 'center',
      paddingBottom: wp(5),
      paddingTop: hp(2),
    },
    profileImage: {
      width: wp(20),
      height: wp(20),
      borderRadius: wp(10),
      alignSelf: 'center',
      marginBottom: hp(2),
    },
    dateTimeCard: {
      marginHorizontal: 15,
      marginBottom: 10,
      borderRadius: 12,
      padding: 15,
    },
    tabContainer: {
      marginTop: hp(4),
      flexDirection: 'row',
      backgroundColor: '#F4EEFD',
      borderRadius: wp(8),
      paddingVertical: hp(0.8),
      alignSelf: 'center',
      width: wp(95),
      height: hp(6),
    },
    carePlanCard: {
      width: wp(85),
      height: hp(12),
      borderRadius: wp(4),
      marginBottom: hp(1),
    },
  });

  const renderHeaderSkeleton = () => (
    <CommonHeader title={'Ongoing Details'} isBack />
  );

  const renderProfileSkeleton = () => (
    <SkeletonPlaceholder
      backgroundColor="#ffffff"
      highlightColor="#F0E7FF"
    >
      <View style={styles.profileContainer}>
        {/* Profile Image */}
        <View style={styles.profileImage} />
        
        {/* Client Name */}
        <View style={{
          width: wp(40),
          height: hp(2.5),
          borderRadius: 4,
          alignSelf: 'center',
          marginBottom: hp(1),
        }} />
        
        {/* Address */}
        <View style={{
          width: wp(60),
          height: hp(2),
          borderRadius: 4,
          alignSelf: 'center',
          marginBottom: hp(2),
        }} />

        {/* Date Time Cards */}
        <View style={styles.dateTimeCard}>
          <View style={{ flexDirection: 'row' }}>
            {/* Start Treatment */}
            <View style={{ flex: 1 }}>
              <View style={{ width: wp(25), height: hp(1.8), borderRadius: 4, marginBottom: hp(1) }} />
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: hp(1) }}>
                <View style={{ width: wp(5), height: wp(5), borderRadius: 2 }} />
                <View style={{ width: wp(20), height: hp(1.5), borderRadius: 4, marginLeft: wp(2) }} />
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ width: wp(5), height: wp(5), borderRadius: 2 }} />
                <View style={{ width: wp(15), height: hp(1.5), borderRadius: 4, marginLeft: wp(2) }} />
              </View>
            </View>

            {/* Separator */}
            <View style={{ flex: 0.6, justifyContent: 'center', alignItems: 'center' }}>
              <View style={{ width: 15, height: 1, borderRadius: 1 }} />
            </View>

            {/* End Treatment */}
            <View style={{ flex: 1 }}>
              <View style={{ width: wp(25), height: hp(1.8), borderRadius: 4, marginBottom: hp(1) }} />
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: hp(1) }}>
                <View style={{ width: wp(5), height: wp(5), borderRadius: 2 }} />
                <View style={{ width: wp(20), height: hp(1.5), borderRadius: 4, marginLeft: wp(2) }} />
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ width: wp(5), height: wp(5), borderRadius: 2 }} />
                <View style={{ width: wp(15), height: hp(1.5), borderRadius: 4, marginLeft: wp(2) }} />
              </View>
            </View>
          </View>
        </View>

        {/* Service Type */}
        <View style={{ 
          flexDirection: 'row', 
          paddingHorizontal: wp(5), 
          marginTop: hp(2),
          alignItems: 'center' 
        }}>
          <View style={{ width: wp(25), height: hp(2), borderRadius: 4 }} />
          <View style={{ width: wp(30), height: hp(2), borderRadius: 4, marginLeft: wp(2) }} />
        </View>

        {/* Description */}
        <View style={{ paddingHorizontal: wp(5), marginTop: hp(1) }}>
          <View style={{ width: wp(80), height: hp(1.8), borderRadius: 4, marginBottom: hp(0.5) }} />
          <View style={{ width: wp(70), height: hp(1.8), borderRadius: 4, marginBottom: hp(0.5) }} />
          <View style={{ width: wp(60), height: hp(1.8), borderRadius: 4 }} />
        </View>
      </View>
    </SkeletonPlaceholder>
  );

  const renderCarePlansSkeleton = () => (
    <SkeletonPlaceholder
      backgroundColor="#ffffff"
      highlightColor="#F0E7FF"
    >
      <View style={{ width: wp(90), alignSelf: 'center' }}>
        {/* Care Plan Cards */}
        {[1, 2, 3].map((item, index) => (
          <View key={index} style={styles.carePlanCard} />
        ))}
      </View>
    </SkeletonPlaceholder>
  );

  const renderTabSkeleton = () => (
    <SkeletonPlaceholder
      backgroundColor="#ffffff"
      highlightColor="#F0E7FF"
    >
      <View style={styles.tabContainer} />
    </SkeletonPlaceholder>
  );

  const renderContentSkeleton = () => (
    <SkeletonPlaceholder
      backgroundColor="#ffffff"
      highlightColor="#F0E7FF"
    >
      <View style={{ paddingHorizontal: wp(5) }}>
        {/* Content area skeleton */}
        <View style={{ width: wp(85), height: hp(25), borderRadius: wp(4), alignSelf: 'center' }} />
      </View>
    </SkeletonPlaceholder>
  );

  return (
    <View style={{ flex: 1, backgroundColor: 'white' }}>
      <BlankSpace height={hp(3)} />
      {renderHeaderSkeleton()}
      
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={{ flexGrow: 1 }}
        contentContainerStyle={{ paddingBottom: hp(5), paddingTop: hp(1) }}
      >
        <BlankSpace height={hp(2)} />
        
        {/* Profile Section Skeleton */}
        {renderProfileSkeleton()}
        
        <BlankSpace height={hp(2)} />
        
        {/* Care Plans Skeleton */}
        {renderCarePlansSkeleton()}
        
        {/* Tab Skeleton */}
        {renderTabSkeleton()}
        
        <BlankSpace height={hp(2)} />
        
        {/* Content Skeleton */}
        {renderContentSkeleton()}
        
        <BlankSpace height={hp(2)} />
        
      </ScrollView>
    </View>
  );
};

export default AppointmentDetailsSkeleton;
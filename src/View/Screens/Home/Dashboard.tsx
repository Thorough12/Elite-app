import {
  Alert,
  FlatList,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useState, useRef, useEffect } from 'react';
import Defaultbackground from '../../Components/Defaultbackground';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { useSize } from '../../../Utils/useSize';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';
import DashboardHeader from '../../Components/DashboardHeader';
import { BlankSpace } from '../../Components/BlankSpace';
import { CustomText } from '../../Components/CustomText';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { textSize } from '../../../Utils/textSize';
import { images } from '../../../Utils/ImagePath';
import { CustomImage } from '../../Components/CustomImage';
import AllServiceListing from '../../Components/AllServiceListing';
import { AllServiceData, DashboardServiceData } from '../../Components/Const';
import Dashboardlisting from '../../Components/Dashboardlisting';
import { useAppSelector } from '../../../Adapter/Redux/Store/useAppSelector';
import { useGetServices } from '../../../Utils/ClientApi/Services';
import DashboardSkeleton from '../../../Model/Skeleton/DashboardSkeleton';
import { useGetCaregiver, useGetScheduleCaregiver } from '../../../Utils/ClientApi/Caregiver';
import { CaregiverCardForClient } from '../../Components/CaregiverCardForClient';
import { CaregiverProfile } from '../../../Types/ClientTypes';
import { useAppDispatch } from '../../../Adapter/Redux/Store/useAppDispatch';
import { setTheCaregiverId } from '../../../Model/Client/dashboardSlice';

type Props = NativeStackScreenProps<ScreenParamList, Screens.Dashboard>;
const Dashboard = ({ navigation }: Props): JSX.Element => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const dispatch = useAppDispatch()
  const userDetails = useAppSelector((state) => state.AuthSlice.USER);
  const [currentIndex, setCurrentIndex] = useState<number>(0);


  const CaregiverData = [
    {
      id: 1,
      profimg: images.staticuser4,
      name: 'Lucy Zain',
      role: 'Palliative & Hospice Care',
      title: 'With the online text generator you can process your personal.',
      rating: '4.6',
      star: images.ratestar,
      badge: images.badge,
      experience: '2 years',
    },
    {
      id: 2,
      profimg: images.staticuser4,
      name: 'Lucy Zain',
      role: 'Palliative & Hospice Care',
      title: 'With the online text generator you can process your personal.',
      rating: '4.6',
      star: images.ratestar,
      badge: images.badge,
      experience: '2 years',
    },
    {
      id: 3,
      profimg: images.staticuser4,
      name: 'Lucy Zain',
      role: 'Palliative & Hospice Care',
      title: 'With the online text generator you can process your personal.',
      rating: '4.6',
      star: images.ratestar,
      badge: images.badge,
      experience: '2 years',
    },
    {
      id: 4,
      profimg: images.staticuser4,
      name: 'Lucy Zain',
      role: 'Palliative & Hospice Care',
      title: 'With the online text generator you can process your personal.',
      rating: '4.6',
      star: images.ratestar,
      badge: images.badge,
      experience: '2 years',
    },
    {
      id: 5,
      profimg: images.staticuser4,
      name: 'Lucy Zain',
      role: 'Palliative & Hospice Care',
      title: 'With the online text generator you can process your personal.',
      rating: '4.6',
      star: images.ratestar,
      badge: images.badge,
      experience: '2 years',
    },
  ];


  const access_token = useAppSelector((state) => state.AuthSlice.TOKEN);
  const carePlans = useAppSelector((state) => state.DashboardSlice.CARE_PLAN);
  const caregiverData = useAppSelector((state) => state.DashboardSlice.CAREGIVER);


  const { caregivers: caregiversList, pagination: paginationOfCaregiver } = caregiverData
  const { careplans: careServiceList, pagination: paginationOfCareplan } = carePlans

  const { fetchServices, isFetchingService, currentPageNumber: currentPageOfTheServices } = useGetServices(access_token);
  const { fetchCaregiver, isFetchingCaregiver, currentPageNumber: currentPageOfTheCaregiver } = useGetCaregiver(access_token);
  const { fetchScheduleCaregiver, isFetchingScheduleCaregiver, } = useGetScheduleCaregiver(access_token);



  useEffect(() => {
    fetchServices({ page: 1, limit: 10, care_plan: '' })
    fetchCaregiver({ page: 1, limit: 10, name: '' })
    fetchScheduleCaregiver({ page: 1, limit: 10, schedule_status: '' })
  }, [])
  const renderHeader = () => {
    return (
      <>
        <DashboardHeader
          userName={userDetails?.full_name || ''}
          isSearch={true}
          onIconPress={() => navigation.navigate(Screens.ProfileDetails)}
          onChatPress={() => navigation.navigate(Screens.Chat)}
          onBellPress={() => navigation.navigate(Screens.Notification)}
        />
      </>
    );
  };

  const renderCaregiver = () => {
    return (
      <>
        <CustomText
          text={'Current/past caregivers'}
          fontFamily={FontsVariant.FigtreeSemiBold}
          fontSize={textSize.small_5x}
          color={Colors.secondary_003}
        />

        <BlankSpace height={hp(3)} />
        <View>
          <FlatList
            data={CaregiverData}
            keyExtractor={item => item.id.toString()}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={e => {
              const index = Math.round(e.nativeEvent.contentOffset.x / wp(80));
              setCurrentIndex(index);
            }}
            renderItem={({ item }) => (
              <View
                style={{
                  width: wp(80),
                  backgroundColor: Colors.default_001,
                  marginHorizontal: wp(2),
                  borderRadius: wp(7),
                  padding: wp(4),
                  height: hp(22),
                }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View
                    style={{
                      backgroundColor: Colors.secondary_001,
                      borderRadius: wp(50),
                      height: wp(10),
                      width: wp(10),
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    <Image
                      source={item.profimg}
                      style={{
                        width: wp(9),
                        height: wp(9),
                        resizeMode: 'contain',
                        // alignItems: 'center',
                        // justifyContent: 'center',
                      }}
                    />
                  </View>
                  <BlankSpace width={wp(2)} />
                  <View>
                    <CustomText
                      text={item.name}
                      fontFamily={FontsVariant.FigtreeSemiBold}
                      fontSize={textSize.small_4x}
                      color={Colors.secondary_001}
                    />
                    <BlankSpace height={hp(0.5)} />
                    <CustomText
                      text={item.role}
                      fontFamily={FontsVariant.FigtreeRegular}
                      fontSize={textSize.small_2x}
                      color={Colors.secondary_001}
                    />
                  </View>
                  <View
                    style={{
                      marginLeft: wp(9),
                      backgroundColor: Colors.secondary_001,
                      borderRadius: wp(4),
                      width: wp(15),
                      height: wp(8),
                      // paddingHorizontal: wp(2),
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    <Image
                      source={item.star}
                      style={{
                        width: wp(3.5),
                        height: wp(3.5),
                        marginRight: wp(1),
                      }}
                      resizeMode="contain"
                    />
                    <Text
                      style={{
                        color: Colors.secondary_006,
                        fontFamily: FontsVariant.FigtreeRegular,
                        fontSize: textSize.small_2x,
                      }}>
                      {item.rating}
                    </Text>
                  </View>
                </View>
                <BlankSpace height={hp(1.5)} />
                <Text
                  style={{
                    maxWidth: wp(50),
                    // marginTop: hp(1),
                    color: Colors.secondary_001,
                    fontSize: textSize.small_2x,
                    fontFamily: FontsVariant.FigtreeRegular,
                  }}>
                  {item.title}
                </Text>
                <BlankSpace height={hp(2)} />
                <View
                  style={{
                    // marginTop: hp(2),
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    // padding: wp(2),
                    width: wp(70),
                    height: wp(12),
                    borderRadius: wp(6),
                    flexDirection: 'row',
                    alignItems: 'center',
                  }}>
                  <BlankSpace width={wp(2)} />
                  <View
                    style={{
                      backgroundColor: Colors.secondary_021,
                      borderRadius: wp(50),
                      height: wp(9),
                      width: wp(9),
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    <CustomImage
                      source={item.badge}
                      resizeMode="contain"
                      height={wp(4.5)}
                      width={wp(4.5)}
                      style={{ marginRight: wp(1) }}
                    />
                  </View>
                  <BlankSpace width={wp(2)} />
                  <Text
                    style={{
                      color: Colors.secondary_001,
                      fontFamily: FontsVariant.FigtreeSemiBold,
                      fontSize: textSize.small_3x,
                    }}>
                    Experience:{'   '}
                    <Text
                      style={{
                        fontFamily: FontsVariant.FigtreeBold,
                        fontSize: textSize.small_3x,
                        color: Colors.secondary_001,
                      }}>
                      {item.experience}
                    </Text>
                  </Text>
                </View>
              </View>
            )}
          />
        </View>
        <BlankSpace height={hp(2.5)} />
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'center',
          }}>
          {CaregiverData.map((_, index) => (
            <View
              key={index}
              style={{
                width: wp(2.5),
                height: wp(2.5),
                borderRadius: wp(1.25),
                backgroundColor:
                  currentIndex === index ? '#000' : 'rgba(0,0,0,0.2)',
                marginHorizontal: wp(1),
              }}
            />
          ))}
        </View>
      </>
    );
  };

  const renderAllService = () => {
    return (
      <>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <CustomText
            text={'Services'}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={textSize.small_5x}
            color={Colors.secondary_006}
          />
          {/* {careServiceList?.length > 8 &&  */}
          <TouchableOpacity
            onPress={() => navigation.navigate(Screens.CategoryListing)}
            style={{ flexDirection: 'row' }}>
            <CustomText
              text={'View all'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.default_001}
            />
            <BlankSpace width={wp(0.5)} />
            <CustomImage
              source={images.sidearrow}
              resizeMode="contain"
              height={wp(5)}
              width={wp(5)}
            />
          </TouchableOpacity>
          {/* } */}
        </View>
        {isFetchingService ? (
          <DashboardSkeleton />
        ) : (
          <Dashboardlisting />
        )}
      </>
    );
  };

  const renderCareGivers = () => {
    return (
      <>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <CustomText
            text={'All Caregivers'}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={textSize.small_5x}
            color={Colors.secondary_006}
          />
          {/* {caregiversList?.length > 3 &&  */}
          <TouchableOpacity
            onPress={() => navigation.navigate(Screens.CaregiverListing)}
            style={{ flexDirection: 'row' }}>
            <CustomText
              text={'View all'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.default_001}
            />
            <BlankSpace width={wp(0.5)} />
            <CustomImage
              source={images.sidearrow}
              resizeMode="contain"
              height={wp(5)}
              width={wp(5)}
            />
          </TouchableOpacity>
          {/* } */}
        </View>
        <BlankSpace height={hp(3)} />

        {caregiversList?.map((item: CaregiverProfile) => {
          return (
            <>
              <CaregiverCardForClient
                onPress={() => {
                  dispatch(setTheCaregiverId(item?.others?.profile_id))
                  navigation.navigate(Screens.CaregiverAboutDetails)
                }}
                item={item} />
            </>
          )
        })}

      </>
    );
  };

  return (
    <Defaultbackground>
      {/* <View style={{paddingHorizontal:wp(5)}}> */}
      <BlankSpace height={Platform.OS === 'ios' ? hp(3.5) : hp(0)} />
      {renderHeader()}
      <BlankSpace height={hp(3.5)} />
      <ScrollView showsVerticalScrollIndicator={false}>
        {renderCaregiver()}
        <BlankSpace height={hp(3)} />
        {renderAllService()}
        <BlankSpace height={hp(4)} />
        {renderCareGivers()}

        <BlankSpace height={hp(12)} />
      </ScrollView>
      <TouchableOpacity
        onPress={() => navigation.navigate(Screens.Emergency)}
        style={{
          position: 'absolute',
          bottom: wp(5),
          backgroundColor: '#D62E2E',
          paddingVertical: hp(1.5),
          paddingHorizontal: wp(5),
          borderRadius: wp(10),
          flexDirection: 'row',
          alignSelf: 'center',
          alignItems: 'center',
          zIndex: 10,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.25,
          shadowRadius: 3.84,
          elevation: 5,
        }}>
        <CustomImage
          source={images.whitealert}
          resizeMode="contain"
          height={wp(7)}
          width={wp(7)}
        />
        <BlankSpace width={wp(2)} />
        <CustomText
          text={'Emergency'}
          fontFamily={FontsVariant.FigtreeSemiBold}
          fontSize={textSize.small_5x}
          color={Colors.secondary_001}
        />
      </TouchableOpacity>
      {/* </View> */}
    </Defaultbackground>
  );
};

export default Dashboard;

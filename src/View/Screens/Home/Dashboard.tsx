/* eslint-disable react-native/no-inline-styles */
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
  RefreshControl,
} from 'react-native';
import React, { useState, useRef, useEffect, JSX } from 'react';
import Defaultbackground from '../../Components/Defaultbackground';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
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
import { AllServiceData, DashboardServiceData } from '../../Components/Const';
import Dashboardlisting from '../../Components/Dashboardlisting';
import { useAppSelector } from '../../../Adapter/Redux/Store/useAppSelector';
import { useGetServices } from '../../../Utils/ClientApi/Services';
import DashboardSkeleton from '../../../Model/Skeleton/DashboardSkeleton';
import {
  useGetCaregiver,
  useGetDashboardCaregiver,
  useGetScheduleCaregiver,
} from '../../../Utils/ClientApi/Caregiver';
import { CaregiverCardForClient } from '../../Components/CaregiverCardForClient';
import { CaregiverProfile } from '../../../Types/ClientTypes';
import { useAppDispatch } from '../../../Adapter/Redux/Store/useAppDispatch';
import {
  setCarePlanDetails,
  setTheCaregiverId,
} from '../../../Model/Client/dashboardSlice';
import CaregiverCardSkeleton from '../../../Model/Skeleton/CaregiverCardSkeleton';
import LinearGradientWrapper from '../../../Utils/LinearGradientWrapper';
import DashboardScreenSkeleton from '../../../Model/Skeleton/DashboardScreenSkeleton';
import { useTranslate } from '../../../i18n/useTranslate';
import { lngKey } from '../../../i18n/lngKey';
import {
  changeNewChatStatus,
  changeNewNotificationStatus,
} from '../../../Model/Notification/notificationSlice';
import WelcomeComponent from '../../Components/WelcomeComponent';
import { getResponsiveValue } from '../../../Controller/Styles/useResponsive';
import useUpdate from '../../../Hooks/useUpdate';
import { useFetchUserProfile } from '../../../Utils/apiCommonMethods';

type Props = NativeStackScreenProps<ScreenParamList, Screens.Dashboard>;
const Dashboard = ({ navigation }: Props): JSX.Element => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { translate } = useTranslate();
  const dispatch = useAppDispatch();
  const { checkForUpdate } = useUpdate();
  const userDetails = useAppSelector(state => state.AuthSlice.USER);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const access_token = useAppSelector(state => state.AuthSlice.TOKEN);
  const carePlans = useAppSelector(state => state.DashboardSlice.CARE_PLAN);
  const caregiverData = useAppSelector(state => state.DashboardSlice.DASHBOARD_CAREGIVER);
  const scheduleCaregiver = useAppSelector(
    state => state.DashboardSlice.SCHEDULE_CAREGIVER,
  );

  const { caregivers: caregiversList, pagination: paginationOfCaregiver } =
    caregiverData;
  const { careplans: careServiceList, pagination: paginationOfCareplan } =
    carePlans;
  const {
    caregivers: schedule_caregiver,
    pagination: schedule_caregiver_pagination,
  } = scheduleCaregiver;

  const {
    fetchServices,
    isFetchingService,
    currentPageNumber: currentPageOfTheServices,
  } = useGetServices(access_token);
  const {
    fetchDashboardCaregiver,
    isFetchingDashboardCaregiver,
  } = useGetDashboardCaregiver(access_token);

  const {
    fetchCaregiver,
    isFetchingCaregiver,
    currentPageNumber: currentPageOfTheCaregiver,
  } = useGetCaregiver(access_token);

  const { fetchScheduleCaregiver, isFetchingScheduleCaregiver } =
    useGetScheduleCaregiver(access_token);
  const { mutate: fetchUserProfile } = useFetchUserProfile();

  // Centralized loading state
  const isLoading =
    isFetchingService || isFetchingDashboardCaregiver || isFetchingScheduleCaregiver;

  // Pull to refresh handler
  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchUserProfile(access_token);
    fetchServices({ page: 1, limit: 10, service: '' });
    fetchDashboardCaregiver({ page: 1, limit: 10 });
    fetchCaregiver({ page: 1, limit: 10, name: '', service_id: '' });
    fetchScheduleCaregiver({ page: 1, limit: 10, schedule_status: '' });
  };

  // Auto-stop refreshing if loading finishes
  useEffect(() => {
    if (!isLoading && isRefreshing) {
      setIsRefreshing(false);
    }
  }, [isLoading, isRefreshing]);

  // Check for update on launch
  useEffect(() => {
    checkForUpdate();
  }, []);

  // Check if all lists are empty (do not include loading state)
  const isAllListsEmpty = () => {
    const isScheduleCaregiverEmpty =
      !schedule_caregiver || schedule_caregiver.length === 0;
    const isCaregiversListEmpty =
      !caregiversList || caregiversList.length === 0;
    const isCareServiceListEmpty =
      !careServiceList || careServiceList.length === 0;
    return (
      isScheduleCaregiverEmpty &&
      isCaregiversListEmpty &&
      isCareServiceListEmpty
    );
  };


  useEffect(() => {
    fetchServices({ page: 1, limit: 10, service: '' });
    fetchDashboardCaregiver({ page: 1, limit: 10 });
    fetchScheduleCaregiver({ page: 1, limit: 10, schedule_status: '' });
  }, []);

  const renderHeader = () => {
    return (
      <>
        <DashboardHeader
          userName={userDetails?.full_name || ''}
          isSearch={false}
          onIconPress={() => navigation.navigate(Screens.ProfileDetails)}
          onChatPress={() => {
            dispatch(changeNewChatStatus(false));
            navigation.navigate(Screens.ChatList);
          }}
          onBellPress={() => {
            dispatch(changeNewNotificationStatus(false));
            navigation.navigate(Screens.Notification);
          }}
        />
      </>
    );
  };

  const renderCaregiver = () => {
    return (
      <>
        <CustomText
          text={translate(lngKey.Currentpastcaregivers)}
          fontFamily={FontsVariant.FigtreeSemiBold}
          fontSize={getResponsiveValue(textSize.small_5x, textSize.small_2x, textSize.small_5x, textSize.small_2x)}
          color={Colors.secondary_003}
        />

        <BlankSpace height={getResponsiveValue(hp(3), hp(4), hp(3), hp(3))} />
        <View>
          <FlatList
            data={schedule_caregiver}
            keyExtractor={(_, index) => index.toString()}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={e => {
              const index = Math.round(e.nativeEvent.contentOffset.x / wp(80));
              setCurrentIndex(index);
            }}
            renderItem={({ item }) => (
              <LinearGradientWrapper
                colors={['#8855D8', '#B78AFE']}
                style={{
                  width: wp(80),
                  // minHeight: hp(27),
                  marginHorizontal: wp(2),
                  borderRadius: getResponsiveValue(wp(7), wp(3), wp(4), wp(3)),
                  // padding: wp(4),
                }}>
                <View style={{ padding: wp(4) }}>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => {
                      dispatch(setTheCaregiverId(item?.profile_id));
                      navigation.navigate(Screens.CaregiverAboutDetails);
                    }}>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        flex: 1,
                      }}>
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          flex: 0.8

                        }}>
                        <View
                          style={{
                            backgroundColor: Colors.secondary_001,
                            borderRadius: wp(13) / 2,
                            height: getResponsiveValue(wp(13), wp(9), wp(10), wp(9)),
                            width: getResponsiveValue(wp(13), wp(9), wp(10), wp(9)),
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}>
                          <Image
                            source={
                              item.profile_picture && item.profile_picture !== ''
                                ? { uri: item.profile_picture }
                                : images.defultPlaceholder
                            }
                            style={{
                              width: getResponsiveValue(wp(12), wp(6), wp(7.5), wp(6)),
                              height: getResponsiveValue(wp(12), wp(6), wp(7.5), wp(6)),
                              resizeMode: 'contain',
                              borderRadius: wp(12) / 2,
                            }}
                          />
                        </View>
                        <BlankSpace width={wp(2)} />
                        <View style={{ width: wp(41) }}>
                          <CustomText
                            text={item?.name ?? ''}
                            fontFamily={FontsVariant.FigtreeSemiBold}
                            fontSize={getResponsiveValue(textSize.small_4x, textSize.small_2x, textSize.small_4x, textSize.small_3x)}
                            color={Colors.secondary_001}
                          />
                          <BlankSpace height={hp(0.5)} />
                          <CustomText
                            text={translate(lngKey.PalliativHospiceCare)}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={getResponsiveValue(textSize.small_2x,
                              textSize.extraSmall_4x, textSize.small_1x, textSize.extraSmall_4x)}
                            color={Colors.secondary_001}
                            numberOfLines={1}
                          // ellipsizeMode="tail"
                          // style={{ width: '90%' }}
                          />
                        </View>
                      </View>


                      <View style={{ flex: 0.2 }}>
                        <View
                          style={{
                            // marginLeft: wp(9),
                            backgroundColor: Colors.secondary_001,
                            borderRadius: wp(4),
                            width: getResponsiveValue(wp(15), wp(10), wp(12), wp(9)),
                            height: getResponsiveValue(wp(8), wp(6), wp(7), wp(5)),
                            // paddingHorizontal: wp(2),
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: wp(4),

                          }}>
                          <Image
                            source={images.ratestar}
                            style={{
                              width: getResponsiveValue(wp(3.5), wp(2.5), wp(3), wp(2)),
                              height: getResponsiveValue(wp(3.5), wp(2.5), wp(3), wp(2)),
                              marginRight: wp(1),
                            }}
                            resizeMode="contain"
                          />
                          <Text
                            style={{
                              color: Colors.secondary_006,
                              fontFamily: FontsVariant.FigtreeRegular,
                              fontSize: getResponsiveValue(textSize.small_2x, textSize.medium_3x, textSize.medium_4x, textSize.medium_5x),
                            }}>
                            {item.rating}
                          </Text>
                        </View>
                      </View>
                    </View>
                    <BlankSpace height={hp(1.5)} />
                    <Text
                      style={{
                        maxWidth: getResponsiveValue(wp(50), wp(62), wp(60), wp(62)),
                        // marginTop: hp(1),
                        color: Colors.secondary_001,
                        fontSize: getResponsiveValue(textSize.small_2x, textSize.small_4x, textSize.small_4x, textSize.medium_1x),
                        fontFamily: FontsVariant.FigtreeRegular,
                      }}>
                      {translate(lngKey.Withtheonlinetextgenerator)}
                    </Text>
                    <BlankSpace height={hp(2)} />
                    <View
                      style={{
                        // marginTop: hp(2),
                        backgroundColor: 'rgba(255,255,255,0.2)',
                        // padding: wp(2),
                        width: wp(70),
                        height: getResponsiveValue(wp(12), wp(8), wp(9), wp(7.5)),
                        borderRadius: getResponsiveValue(wp(6), wp(4), wp(5), wp(4)),
                        flexDirection: 'row',
                        alignItems: 'center',
                      }}>
                      <BlankSpace width={wp(2)} />
                      <View
                        style={{
                          backgroundColor: Colors.secondary_021,
                          borderRadius: wp(50),
                          height: getResponsiveValue(wp(9), wp(6), wp(7), wp(6)),
                          width: getResponsiveValue(wp(9), wp(6), wp(7), wp(6)),
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}>
                        <CustomImage
                          source={images.badge}
                          resizeMode="contain"
                          height={getResponsiveValue(wp(4.5), wp(3.5), wp(4), wp(3))}
                          width={getResponsiveValue(wp(4.5), wp(3.5), wp(4), wp(3))}
                          style={{ marginRight: getResponsiveValue(wp(1), wp(0.2), wp(0.5), wp(0.5)) }}
                        />
                      </View>
                      <BlankSpace width={wp(2)} />
                      <Text
                        style={{
                          color: Colors.secondary_001,
                          fontFamily: FontsVariant.FigtreeSemiBold,
                          fontSize: getResponsiveValue(textSize.small_3x, textSize.small_5x, textSize.small_5x, textSize.medium_3x),
                        }}>
                        {translate(lngKey.Experience)}:{'   '}
                        <Text
                          style={{
                            fontFamily: FontsVariant.FigtreeBold,
                            fontSize: getResponsiveValue(textSize.small_3x, textSize.small_5x, textSize.small_5x, textSize.medium_3x),
                            color: Colors.secondary_001,
                          }}>
                          {`${item.experience} years`}
                        </Text>
                      </Text>
                    </View>
                  </TouchableOpacity>
                </View>
              </LinearGradientWrapper>
            )}
          />
        </View>
        <BlankSpace height={hp(2.5)} />
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
          }}>
          {schedule_caregiver?.map((_: any, index: number) => (
            <View
              key={index}
              style={{
                width: currentIndex != index ? wp(1.8) : wp(2.5),
                height: currentIndex != index ? wp(1.8) : wp(2.5),
                borderRadius: wp(1.25),
                backgroundColor:
                  currentIndex === index ? '#000' : 'rgba(0,0,0,0.2)',
                marginHorizontal: wp(1),
              }}
            />
          ))}
        </View>
        <BlankSpace height={hp(3)} />
      </>
    );
  };

  const renderAllService = () => {
    return (
      <>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <CustomText
            text={translate(lngKey.Tasks)}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={textSize.small_5x}
            color={Colors.secondary_006}
          />
          {/* {careServiceList?.length > 8 &&  */}
          {/* if there is no service data available then hide the view all */}
          {careServiceList && careServiceList.length > 1 && (

            <TouchableOpacity
              onPress={() => {
                dispatch(
                  setCarePlanDetails({
                    id: '',
                    care_plan_type: '',
                    care_plan_duration: '',
                    care_plan_frequency: '',
                    care_plan_note: '',
                    care_plan_status: '',
                    is_monday: '',
                    is_tuesday: '',
                    is_wednesday: '',
                    is_thursday: '',
                    is_friday: '',
                    is_saturday: '',
                    is_sunday: '',
                    service_id: '',
                    service_name: '',
                    service_logo: '',
                    user: '',
                  }),
                );
                navigation.navigate(Screens.CategoryListing);
              }}
              style={{ flexDirection: 'row' }}>
              <CustomText
                text={translate(lngKey.Viewall)}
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
          )}
          {/* } */}
        </View>
        <Dashboardlisting />
        <BlankSpace height={hp(4)} />
      </>
    );
  };

  const renderCareGivers = () => {
    return (
      <>
        <View style={{
          flexDirection: 'row',
          justifyContent: 'space-between'
        }}>

          <CustomText
            text={translate(lngKey.AllCaregivers)}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={getResponsiveValue(textSize.small_5x, textSize.small_2x, textSize.small_5x, textSize.small_2x)}
            color={Colors.secondary_006}
          />
          {caregiversList?.length > 1 && (
            <TouchableOpacity

              onPress={() => {
                dispatch(
                  setCarePlanDetails({
                    id: '',
                    care_plan_type: '',
                    care_plan_duration: '',
                    care_plan_frequency: '',
                    care_plan_note: '',
                    care_plan_status: '',
                    is_monday: '',
                    is_tuesday: '',
                    is_wednesday: '',
                    is_thursday: '',
                    is_friday: '',
                    is_saturday: '',
                    is_sunday: '',
                    service_id: '',
                    service_name: '',
                    service_logo: '',
                    user: '',
                  }),
                );
                navigation.navigate(Screens.CaregiverListing);
              }}
              style={{ flexDirection: 'row' }}>
              <CustomText
                text={translate(lngKey.Viewall)}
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
          )
          }
        </View>
        <BlankSpace height={getResponsiveValue(hp(3), hp(1), hp(0.6), hp(1))} />

        {caregiversList?.slice(0, 3)?.map((item: CaregiverProfile) => (
          <>
            <CaregiverCardForClient
              key={item?.others?.profile_id}
              onPress={() => {
                dispatch(setTheCaregiverId(item?.others?.profile_id));
                navigation.navigate(Screens.CaregiverAboutDetails);
              }}
              item={item}
            />
            <BlankSpace height={hp(1.5)} />
          </>
        ))}
      </>
    );
  };

  const renderWelcomeNote = () => {
    return <WelcomeComponent />;
  };

  return (
    <Defaultbackground>
      <BlankSpace height={hp(1)} />
      {renderHeader()}
      <BlankSpace height={getResponsiveValue(hp(3.5), hp(3.5), hp(0.1), hp(2))} />

      {isLoading ? (
        <DashboardScreenSkeleton wp={wp} hp={hp} />
      ) : isAllListsEmpty() ? (
        renderWelcomeNote()
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              colors={['#8855D8']}
              tintColor={'#8855D8'}
            />
          }>
          {schedule_caregiver?.length > 0 && renderCaregiver()}
          {/* <BlankSpace height={hp(3)} /> */}
          {careServiceList.length > 1 && renderAllService()}
          {/* <BlankSpace height={hp(4)} /> */}
          {renderCareGivers()}
          <BlankSpace height={hp(12)} />
        </ScrollView>
      )}

      {!isLoading && !isAllListsEmpty() && (
        <TouchableOpacity
          onPress={() => navigation.navigate(Screens.Emergency)}
          style={{
            position: 'absolute',
            bottom: getResponsiveValue(wp(5), wp(0.9), wp(5), wp(2)),
            backgroundColor: '#D62E2E',
            paddingVertical: getResponsiveValue(hp(1.5), hp(2), hp(1.5), hp(1.5)),
            paddingHorizontal: getResponsiveValue(wp(5), wp(3.5), wp(5), wp(3)),
            borderRadius: getResponsiveValue(wp(10), wp(8), wp(10), wp(5)),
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
            height={getResponsiveValue(wp(7), wp(4), wp(7), wp(4))}
            width={getResponsiveValue(wp(7), wp(4), wp(7), wp(4))}
          />
          <BlankSpace width={wp(2)} />
          <CustomText
            text={translate(lngKey.Emergency)}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={getResponsiveValue(textSize.small_5x, textSize.small_3x, textSize.small_5x, textSize.small_2x)}
            color={Colors.secondary_001}
          />
        </TouchableOpacity>
      )}
    </Defaultbackground>
  );
};

export default Dashboard;

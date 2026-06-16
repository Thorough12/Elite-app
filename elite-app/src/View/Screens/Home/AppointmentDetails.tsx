import {
  FlatList,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import CommonHeader from '../../Components/CommonHeader';
import { useResponsive, getResponsiveValue } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { SizeType, useSize } from '../../../Utils/useSize';
import { BlankSpace } from '../../Components/BlankSpace';
import { CustomImage } from '../../Components/CustomImage';
import { images } from '../../../Utils/ImagePath';
import { CustomText } from '../../Components/CustomText';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { textSize } from '../../../Utils/textSize';
import { CarePlansdata } from '../../Components/Const';
import { Button, ButtonVariant } from '../../Components/Button';
import VoiceNoteComp from '../Caregiver /CareGiverHistory/VoiceNoteComp';
import WrittenNoteComp from '../Caregiver /CareGiverHistory/WrittenNoteComp';
import CarePlans from '../../Components/Caregiver/CarePlanes';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../../Types/types';
import { useAppDispatch } from '../../../Adapter/Redux/Store/useAppDispatch';
import { useAppSelector } from '../../../Adapter/Redux/Store/useAppSelector';
import { END_POINTS, RESCHEDULE_STATUS } from '../../../Utils/constants';
import { useMutation } from '@tanstack/react-query';
import {
  ScheduleDay,
  ScheduleDetailsResponse,
} from '../../../Types/AppointmentSchedule';
import { apiServices } from '../../../Adapter/Axios/axiosService';
import { colorLog } from '../../../Utils/colorLog';
import { setAppointmentDetails } from '../../../Model/Appointment/appointmentSlice';
import { ErrorMethods } from '../../../Utils/ErrorHandler';
import {
  formatDate,
  formatDateToMMDDYYYY,
  formatToAmPm,
  formatToAmPmFromUTC,
  handleGetCoordinates,
  handleGetLocation,
} from '../../../Utils/utilsMethods';
import AppointmentDetailsSkeleton from '../../../Model/Skeleton/AppointmentDetailsSkeleton';
import { useToClockIn } from '../../../Utils/apiCheckInAndOut';
import { updateUserDetails } from '../../../Model/Auth/authSlice';
import { useTranslate } from '../../../i18n/useTranslate';
import { lngKey } from '../../../i18n/lngKey';
import { useSafeArea } from '../../../Adapter/SafeAreaView/useSafeArea';

type VoiceAndNotePropTypes = {
  isShowTab?: boolean;
};

const AppointmentDetails = ({ isShowTab }: VoiceAndNotePropTypes) => {
  const { wp, hp } = useResponsive();
  const [selectedTab, setselectedTab] = useState<'Voice Note' | 'Written Note'>(
    'Voice Note',
  );
  const Colors = useColor();
  const { getSize } = useSize();
  const { translate } = useTranslate();
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();
  const { hasNotch, top } = useSafeArea();
  const appointmentDetails = useAppSelector(
    state => state.AppointmentSlice.APPOINTMENT_DETAILS,
  );
  const appointmentId = useAppSelector(
    state => state.AppointmentSlice.APPOINTMENT_ID,
  );
  const access_token = useAppSelector(state => state.AuthSlice.access_token);
  const userDetails = useAppSelector(state => state.AuthSlice.USER);

  const { care_plan, schedule } = appointmentDetails;

  console.log('schedule.....', schedule);

  const { doCheckIn, isDoCheckIn } = useToClockIn(access_token);

  const { mutate: fetchUser, isPending } = useMutation({
    mutationKey: [END_POINTS.APPOINTMENT_DETAILS],
    mutationFn: async ({
      appointmentId,
      token,
    }: {
      appointmentId: string;
      token: string;
    }): Promise<ScheduleDetailsResponse> => {
      return await apiServices.getCall(
        END_POINTS.APPOINTMENT_DETAILS + appointmentId,
        {},
        {
          Authorization: `Bearer ${token}`,
        },
      );
    },
    onSuccess: (data: ScheduleDetailsResponse) => {
      colorLog.green(data);
      dispatch(setAppointmentDetails(data.data));
    },
    onError: (error: any) => {
      ErrorMethods.errorHandler(error);
    },
  });

  useEffect(() => {
    if (appointmentId) {
      fetchUser({ appointmentId, token: access_token });
    }
  }, [appointmentId]);

  const styles = StyleSheet.create({
    tabContainer: {
      marginTop: hp(4),
      flexDirection: 'row',
      backgroundColor: '#F4EEFD',
      borderColor: Colors.secondary_043,
      borderRadius: wp(8),
      paddingVertical: hp(0.8),
      alignSelf: 'center',
      width: wp(95),
      borderWidth: wp(0.4),
      elevation: 5,
      //   shadowColor: Colors.default_001,
    },
    tabButton: {
      flex: 1,
      paddingVertical: wp(3.5),
      borderRadius: wp(7),
      alignItems: 'center',
      justifyContent: 'center',
    },
    activeTabButton: {
      backgroundColor: '#a879ee',
      width: wp(20),
      marginLeft: wp(2),
      marginRight: wp(2),
      borderRadius: wp(7),
      alignSelf: 'center',
    },
    tabText: {
      color: Colors.default_001,
      fontSize: textSize.small_4x,
      fontFamily: FontsVariant.FigtreeSemiBold,
    },
    activeTabText: {
      color: 'white',
    },
    contentContainer: {
      paddingHorizontal: wp(5),
      //   marginTop: hp(5),
    },
    dateTimeContainer: {
      backgroundColor: Colors.secondary_044,
      borderRadius: 12,
      flexDirection: 'row',
      padding: 15,
      marginHorizontal: 15,
      marginBottom: 10,
    },
    dateRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
  });

  const renderHeader = () => {
    return <CommonHeader title={translate(lngKey.OngoingDetails)} isBack />;
  };

  const renderProfileSection = () => {
    return (
      <View
        style={{
          width: wp(90),
          backgroundColor: '#F4EEFD',
          // height: wp(80),
          borderRadius: wp(8),
          alignSelf: 'center',
          paddingBottom: wp(5),
        }}>
        <View
          style={{
            borderRadius: wp(22) / 2,
            height: wp(22),
            alignItems: 'center',
            justifyContent: 'center',
            width: wp(22),
            bottom: hp(3),
            left: wp(33),
            backgroundColor: Colors.secondary_001,
          }}>
          <CustomImage
            source={
              schedule?.client_photo != ''
                ? { uri: schedule?.client_photo }
                : images.emptyProfile
            }
            resizeMode="cover"
            height={wp(20)}
            width={wp(20)}
            style={{ borderRadius: wp(20) / 2 }}
          />
        </View>
        <View style={{ bottom: hp(2) }}>
          <CustomText
            text={schedule?.client_name || ''}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={textSize.small_4x}
            color={Colors.secondary_006}
            style={{ textAlign: 'center' }}
          />
          <BlankSpace height={hp(0.5)} />
          <CustomText
            text={schedule?.address || ''}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_2x}
            color={Colors.secondary_006}
            style={{ textAlign: 'center' }}
          />
        </View>

        {appointmentDetails?.schedule?.schedule_days?.length > 0 ? (
          <View>
            {schedule.schedule_days.map((day: ScheduleDay, idx: number) => (
              <View key={idx} style={styles.dateTimeContainer}>
                <View style={{ flex: 1 }}>
                  <CustomText
                    text={translate(lngKey.StartTreatment)}
                    fontSize={textSize.small_2x}
                    fontFamily={FontsVariant.FigtreeMedium}
                    color={Colors.secondary_003}
                  />
                  <BlankSpace height={hp(1)} />
                  <View style={styles.dateRow}>
                    <CustomImage
                      source={require('../../../Assets/Images/calender.png')}
                      height={wp(5.1)}
                      width={wp(5.1)}
                      resizeMode="contain"
                    />
                    <BlankSpace width={wp(2)} />
                    <CustomText
                      text={formatDateToMMDDYYYY(day.date)}
                      fontSize={textSize.small_4x}
                      fontFamily={FontsVariant.FigtreeRegular}
                      color={Colors.secondary_004}
                    />
                  </View>
                  <BlankSpace height={hp(1)} />
                  <View style={styles.dateRow}>
                    <CustomImage
                      source={require('../../../Assets/Images/clock.png')}
                      height={wp(5.1)}
                      width={wp(5.1)}
                      resizeMode="contain"
                    />
                    <BlankSpace width={wp(2)} />
                    <CustomText
                      text={formatToAmPmFromUTC(day.start_time)}
                      fontSize={textSize.small_4x}
                      fontFamily={FontsVariant.FigtreeRegular}
                      color={Colors.secondary_004}
                    />
                  </View>
                </View>
                <View
                  style={{
                    flex: 0.6,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}>
                  <View
                    style={{
                      backgroundColor: Colors.secondary_004,
                      height: 1,
                      width: 15,
                    }}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <CustomText
                    text={translate(lngKey.EndTreatment)}
                    fontSize={textSize.small_2x}
                    fontFamily={FontsVariant.FigtreeMedium}
                    color={Colors.secondary_003}
                  />
                  <BlankSpace height={hp(1)} />
                  <View style={styles.dateRow}>
                    <CustomImage
                      source={require('../../../Assets/Images/calender.png')}
                      height={wp(5.1)}
                      width={wp(5.1)}
                      resizeMode="contain"
                    />
                    <BlankSpace width={wp(2)} />
                    <CustomText
                      text={formatDateToMMDDYYYY(day.date)}
                      fontSize={textSize.small_4x}
                      fontFamily={FontsVariant.FigtreeRegular}
                      color={Colors.secondary_004}
                    />
                  </View>
                  <BlankSpace height={hp(1)} />
                  <View style={styles.dateRow}>
                    <CustomImage
                      source={require('../../../Assets/Images/clock.png')}
                      height={wp(5.1)}
                      width={wp(5.1)}
                      resizeMode="contain"
                    />
                    <BlankSpace width={wp(2)} />
                    <CustomText
                      text={formatToAmPmFromUTC(day.end_time)}
                      fontSize={textSize.small_4x}
                      fontFamily={FontsVariant.FigtreeRegular}
                      color={Colors.secondary_004}
                    />
                  </View>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View
            style={[
              styles.dateTimeContainer,
              { justifyContent: 'center', alignItems: 'center' },
            ]}>
            <CustomText
              text={translate(lngKey.Noscheduleavailable)}
              fontSize={textSize.small_4x}
              fontFamily={FontsVariant.FigtreeRegular}
              color={Colors.secondary_004}
            />
          </View>
        )}
        <View
          style={{
            flexDirection: 'row',
            paddingHorizontal: wp(5),
            marginTop: hp(2),
          }}>
          <CustomText
            text={translate(lngKey.ServiceType)}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_4x}
            color={Colors.secondary_006}
          />
          <BlankSpace width={wp(2)} />
          <CustomText
            text={schedule?.service_type || ''}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={textSize.small_4x}
            color={Colors.secondary_006}
          />
        </View>
        <BlankSpace height={hp(1)} />
        <CustomText
          text={schedule?.client_description || ''}
          fontFamily={FontsVariant.FigtreeRegular}
          fontSize={textSize.small_3x}
          color={Colors.secondary_004}
          style={{ width: wp(85), paddingHorizontal: wp(5) }}
        />
      </View>
    );
  };

  const handleTabPress = (tabName: 'Voice Note' | 'Written Note') => {
    setselectedTab(tabName);
  };

  const renderTopTab = () => {
    return (
      <View style={styles.tabContainer}>
        <TouchableOpacity
          onPress={() => handleTabPress('Voice Note')}
          style={[
            styles.tabButton,
            selectedTab === 'Voice Note' && styles.activeTabButton,
          ]}>
          <CustomText
            text={translate(lngKey.VoiceNote)}
            fontSize={textSize.small_3x}
            style={[
              styles.tabText,
              selectedTab === 'Voice Note' && styles.activeTabText,
            ]}
          />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => handleTabPress('Written Note')}
          style={[
            styles.tabButton,
            selectedTab === 'Written Note' && styles.activeTabButton,
          ]}>
          <CustomText
            text={translate(lngKey.WrittenNote)}
            fontSize={textSize.small_3x}
            style={[
              styles.tabText,
              selectedTab === 'Written Note' && styles.activeTabText,
            ]}
          />
        </TouchableOpacity>
      </View>
    );
  };

  const renderContent = () => {
    switch (selectedTab) {
      case 'Voice Note':
        return <VoiceNoteComp />;
      case 'Written Note':
        return <WrittenNoteComp />;
      default:
        return null;
    }
  };

  // Show skeleton while loading
  if (isPending) {
    return <AppointmentDetailsSkeleton />;
  }

  // No data found
  if (!appointmentDetails?.schedule?.id) {
    return (
      <View style={{ flex: 1, backgroundColor: '#FCFAFF' }}>
        <StatusBar
          translucent
          backgroundColor="transparent"
          barStyle="dark-content"
        />
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingTop: hp(6), paddingHorizontal: wp(4) }}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={{
              borderRadius: wp(11) / 2,
              height: getResponsiveValue(wp(11), wp(8), wp(10), wp(6)),
              width: getResponsiveValue(wp(11), wp(8), wp(10), wp(6)),
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'white',
            }}>
            <CustomImage
              source={require('../../../Assets/Images/backarrow.png')}
              height={getResponsiveValue(wp(5), wp(3), wp(5), wp(3))}
              width={getResponsiveValue(wp(5), wp(3), wp(5), wp(3))}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <CustomText
            text={translate(lngKey.NoDetailsFound)}
            fontSize={textSize.medium_1x}
            fontFamily={FontsVariant.FigtreeMedium}
            color={Colors.secondary_004}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: 'white', paddingTop: hasNotch() ? top / 2 : 0 }}>
      {/* {Platform.OS == 'ios' && <BlankSpace height={hp(3)} />} */}
      {renderHeader()}

      <ScrollView
        showsVerticalScrollIndicator={false}
        style={{ flexGrow: 1 }}
        contentContainerStyle={{ paddingBottom: hp(5), paddingTop: hp(1) }}>
        <BlankSpace height={hp(2)} />
        {renderProfileSection()}
        <BlankSpace height={hp(2)} />
        {schedule?.schedule_careplan?.length > 0 && (
          <View style={{ width: wp(90), alignSelf: 'center' }}>
            <CarePlans disable={false} plans={schedule?.schedule_careplan} isChekIn={userDetails?.attendance?.is_logged_in && (userDetails?.attendance?.schedule_id === appointmentId)} />
          </View>
        )}
        {renderTopTab()}
        <BlankSpace height={hp(2)} />
        {renderContent()}
        <BlankSpace height={hp(2)} />
        {appointmentDetails?.schedule?.is_schedule_today &&
          !userDetails?.attendance?.is_logged_in &&
          RESCHEDULE_STATUS[1].value === schedule?.residence_status && (
            <Button
              titleSize={getSize(SizeType.small_4x)}
              height={hp(6.3)}
              width={'90%'}
              title={'Clock In'}
              style={{ alignSelf: 'center' }}
              variant={ButtonVariant.defaultBackground}
              onPress={async () => {
                const location = await handleGetCoordinates();
                if (location) {
                  console.log('Sending request with location:', location);

                  const body = {
                    lat: location.lat,
                    lon: location.lon,
                    schedule_id: appointmentDetails?.schedule?.id,
                  };


                  doCheckIn({ body })
                    .then((res: any) => {
                      console.log('Response', res);
                      // dispatch(rejectUpcomingAppointment(appointmentDetails?.schedule?.id));
                      dispatch(
                        updateUserDetails({
                          attendance: {
                            is_logged_in: true,
                            checkin_id: res.data?.id,
                            checkin: res.data?.checkin,
                            schedule_id: appointmentDetails?.schedule?.id,
                          },
                        }),
                      );

                      navigation.goBack();
                    })
                    .catch(e => { });
                }
              }}
              isButtonDisabled={isDoCheckIn}
              isButtonLoading={isDoCheckIn}
            />
          )}
      </ScrollView>
    </View>
  );
};

export default AppointmentDetails;

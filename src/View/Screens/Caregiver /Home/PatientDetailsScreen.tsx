import {BlurView} from '@react-native-community/blur';
import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  StatusBar,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Keyboard,
} from 'react-native';
import {useResponsive} from '../../../../Controller/Styles/useResponsive';
import {CustomText} from '../../../Components/CustomText';
import {textSize} from '../../../../Utils/textSize';
import {FontsVariant} from '../../../../Utils/fontsVariant';
import {useColor} from '../../../../Model/Color/useColor';
import {CustomImage} from '../../../Components/CustomImage';
import {BlankSpace} from '../../../Components/BlankSpace';
import {ColorObject} from '../../../../Model/Color/ColorName';
import Background from '../../../Components/Background';
import RoundCheckBox from '../../../Components/RoundCheckBox';
import CarePlans from '../../../Components/Caregiver/CarePlanes';
import {Button, ButtonVariant} from '../../../Components/Button';
import {SizeType, useSize} from '../../../../Utils/useSize';
import {useNavigation} from '@react-navigation/native';
import {NavigationProp} from '../../../../Types/CommonTypes';
import BlurWrapper from '../../../../Adapter/Blur/BlurWrapper';
import {useAppSelector} from '../../../../Adapter/Redux/Store/useAppSelector';
import {useMutation} from '@tanstack/react-query';
import {
  END_POINTS,
  RESCHEDULE_STATUS,
  ScheduleStatus,
} from '../../../../Utils/constants';
import {apiServices} from '../../../../Adapter/Axios/axiosService';
import {colorLog} from '../../../../Utils/colorLog';
import {ErrorMethods} from '../../../../Utils/ErrorHandler';
import {
  ScheduleDay,
  ScheduleDetailsResponse,
} from '../../../../Types/AppointmentSchedule';
import {
  rejectNewAppointment,
  rejectOpenAppointment,
  rejectUpcomingAppointment,
  setAppointmentDetails,
} from '../../../../Model/Appointment/appointmentSlice';
import {useAppDispatch} from '../../../../Adapter/Redux/Store/useAppDispatch';
import CustomLoader from '../../../Components/CustomLoader';
import {
  convertToScheduleDaysMap,
  formatDate,
  formatToAmPm,
  handleGetCoordinates,
  handleGetLocation,
  isCaregiver,
} from '../../../../Utils/utilsMethods';
import {ProfileDetailsListCard} from '../../../Components/ProfileDetailsListCard';
import {images} from '../../../../Utils/ImagePath';
import PatientDetailsSkeleton from '../../../../Model/Skeleton/PatientDetailsSkeleton';
import {ToastMessage} from '../../../../Adapter/Alert/ToastMessage';
import RejectScheduleModal from './RejectScheduleModal';
import {useOngoingAppointments, useScheduleAcceptOrRejectAPI} from '../../../../Utils/apiAppointmentsMethods';
import {RescheduleRequest} from '../../../../Types/Schedule';
import {Screens} from '../../../../Adapter/Navigation/screenTypes';
import {useToClockIn} from '../../../../Utils/apiCheckInAndOut';
import {updateUserDetails} from '../../../../Model/Auth/authSlice';
import {UserType} from '../../../../Types/AuthTypes';
import {useTranslate} from '../../../../i18n/useTranslate';
import {lngKey} from '../../../../i18n/lngKey';

const PatientDetails = () => {

  const {hp, wp} = useResponsive();
  const Colors = useColor();
  const styles = makeStyles(Colors, hp, wp);
  const {getSize} = useSize();
  const {translate} = useTranslate();
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();


  //Redux
  const appointmentDetails = useAppSelector(
    state => state.AppointmentSlice.APPOINTMENT_DETAILS,
  );
  const appointmentId = useAppSelector(
    state => state.AppointmentSlice.APPOINTMENT_ID,
  );
  const access_token = useAppSelector(state => state.AuthSlice.access_token);
  const userDetails: UserType = useAppSelector(state => state.AuthSlice.USER);

  //Api hookes
  const {scheduleAcceptOrReject, isAcceptingOrRejecting} =
    useScheduleAcceptOrRejectAPI(access_token);
  const {doCheckIn, isDoCheckIn} = useToClockIn(access_token);
  const { fetchOngoingAppointments, isFetchingOngoingAppointments } =
  useOngoingAppointments(access_token);

  //States
  const [showRejectModal, setShowRejectModal] = useState<{
    status: boolean;
    body: RescheduleRequest;
    schedule_id: string;
  } | null>({status: false, body: {}, schedule_id: ''});

  console.log(
    'appointmentDetails',
    appointmentDetails,
    appointmentDetails.schedule?.status !== ScheduleStatus?.ACCEPT,
    appointmentDetails.schedule?.status,
  );

  const {mutate: fetchUser, isPending} = useMutation({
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

  const {
    mutate: changeRescheduleStatus,
    isPending: isChangingRescheduleStatus,
  } = useMutation({
    mutationKey: [END_POINTS.CHANGE_RESCHEDULE_STATUS],
    mutationFn: async ({
      appointmentId,
      token,
      status,
    }: {
      appointmentId: string;
      token: string;
      status: string;
    }): Promise<ScheduleDetailsResponse> => {
      return await apiServices.patchCall(
        END_POINTS.CHANGE_RESCHEDULE_STATUS,
        {
          status: status,
        },
        {
          schedule_id: appointmentId,
        },
        {
          Authorization: `Bearer ${token}`,
        },
      );
    },
    onSuccess: (data: ScheduleDetailsResponse) => {
      colorLog.green(data);
      ToastMessage.TOAST_SHORT_BOTTOM(data?.message);
      dispatch(
        setAppointmentDetails({
          ...appointmentDetails,
          schedule: {
            ...appointmentDetails?.schedule,
            residence_status:
              RESCHEDULE_STATUS[0].value ===
              appointmentDetails?.schedule?.residence_status
                ? RESCHEDULE_STATUS[1].value
                : RESCHEDULE_STATUS[0].value,
          },
        }),
      );
    },
    onError: (error: any) => {
      ErrorMethods.errorHandler(error);
    },
  });

  useEffect(() => {
    if (appointmentId) {
      fetchUser({appointmentId, token: access_token});
    }
  }, [appointmentId]);

  //Skeleton Loader
  if (isPending) {
    return <PatientDetailsSkeleton />;
  }

  return (
    <>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{flexGrow: 1}}>
        <StatusBar
          translucent
          backgroundColor="transparent"
          barStyle="dark-content"
        />
        <View style={styles.imageContainer}>
          <Image
            source={
              isCaregiver(userDetails?.role)
                ? appointmentDetails?.schedule?.client_photo != '' &&
                  appointmentDetails?.schedule?.client_photo != null
                  ? {uri: appointmentDetails?.schedule?.client_photo}
                  : images.defultPlaceholder
                : appointmentDetails?.schedule?.caregiver_photo != '' &&
                  appointmentDetails?.schedule?.caregiver_photo != null
                ? {uri: appointmentDetails?.schedule?.caregiver_photo}
                : images.defultPlaceholder
            }
            style={styles.patientImage}
          />
          <BlurWrapper
            containerStyle={styles.blurWrapper}
            blurStyle={styles.blurContainer}>
            <CustomText
              text={
                isCaregiver(userDetails?.role)
                  ? appointmentDetails.schedule?.client_name ?? ''
                  : appointmentDetails.schedule?.caregiver_name ?? ''
              }
              fontSize={textSize.medium_3x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_001}
              style={styles.patientName}
            />
          </BlurWrapper>

          <TouchableOpacity
            style={styles.backButton}
            activeOpacity={0.7}
            onPress={() => navigation.goBack()}>
            <CustomImage
              source={require('../../../../Assets/Images/backarrow.png')}
              height={wp(5)}
              width={wp(5)}
              resizeMode="contain"
              onPress={() => navigation.goBack()}
              style={{alignSelf: 'center'}}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.mainContainer}>
          <View style={styles.homeLabel}>
            <CustomText
              text={appointmentDetails?.schedule?.residence_status ?? ''}
              fontSize={textSize.small_2x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_001}
            />
          </View>

          <View style={styles.innerContent}>
            <CustomText
              text={translate(lngKey.TreatmentSchedule)}
              fontSize={textSize.small_5x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_006}
            />
            <BlankSpace height={hp(1)} />

            {appointmentDetails?.schedule?.schedule_days?.length > 0 ? (
              <View>
                {appointmentDetails.schedule.schedule_days.map(
                  (day: ScheduleDay, idx: number) => (
                    <View key={idx} style={styles.dateTimeContainer}>
                      <View style={{flex: 1}}>
                        <CustomText
                          text={translate(lngKey.StartTreatment)}
                          fontSize={textSize.small_2x}
                          fontFamily={FontsVariant.FigtreeMedium}
                          color={Colors.secondary_003}
                        />
                        <BlankSpace height={hp(1)} />
                        <View style={styles.dateRow}>
                          <CustomImage
                            source={require('../../../../Assets/Images/calender.png')}
                            height={wp(5.1)}
                            width={wp(5.1)}
                            resizeMode="contain"
                          />
                          <BlankSpace width={wp(2)} />
                          <CustomText
                            text={formatDate(day.date)}
                            fontSize={textSize.small_4x}
                            fontFamily={FontsVariant.FigtreeRegular}
                            color={Colors.secondary_004}
                          />
                        </View>
                        <BlankSpace height={hp(1)} />
                        <View style={styles.dateRow}>
                          <CustomImage
                            source={require('../../../../Assets/Images/clock.png')}
                            height={wp(5.1)}
                            width={wp(5.1)}
                            resizeMode="contain"
                          />
                          <BlankSpace width={wp(2)} />
                          <CustomText
                            text={formatToAmPm(day.start_time)}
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
                      <View style={{flex: 1}}>
                        <CustomText
                          text={translate(lngKey.EndTreatment)}
                          fontSize={textSize.small_2x}
                          fontFamily={FontsVariant.FigtreeMedium}
                          color={Colors.secondary_003}
                        />
                        <BlankSpace height={hp(1)} />
                        <View style={styles.dateRow}>
                          <CustomImage
                            source={require('../../../../Assets/Images/calender.png')}
                            height={wp(5.1)}
                            width={wp(5.1)}
                            resizeMode="contain"
                          />
                          <BlankSpace width={wp(2)} />
                          <CustomText
                            text={formatDate(day.date)}
                            fontSize={textSize.small_4x}
                            fontFamily={FontsVariant.FigtreeRegular}
                            color={Colors.secondary_004}
                          />
                        </View>
                        <BlankSpace height={hp(1)} />
                        <View style={styles.dateRow}>
                          <CustomImage
                            source={require('../../../../Assets/Images/clock.png')}
                            height={wp(5.1)}
                            width={wp(5.1)}
                            resizeMode="contain"
                          />
                          <BlankSpace width={wp(2)} />
                          <CustomText
                            text={formatToAmPm(day.end_time)}
                            fontSize={textSize.small_4x}
                            fontFamily={FontsVariant.FigtreeRegular}
                            color={Colors.secondary_004}
                          />
                        </View>
                      </View>
                    </View>
                  ),
                )}
              </View>
            ) : (
              <View
                style={[
                  styles.dateTimeContainer,
                  {justifyContent: 'center', alignItems: 'center'},
                ]}>
                <CustomText
                  text={translate(lngKey.Noscheduleavailable)}
                  fontSize={textSize.small_4x}
                  fontFamily={FontsVariant.FigtreeRegular}
                  color={Colors.secondary_004}
                />
              </View>
            )}

            <BlankSpace height={hp(1)} />

            {isCaregiver(userDetails?.role) && appointmentDetails?.schedule?.status === ScheduleStatus?.ACCEPT &&
              appointmentDetails?.schedule?.is_schedule_today &&
              !userDetails?.attendance?.is_logged_in &&
              RESCHEDULE_STATUS[1].value ===
                appointmentDetails?.schedule?.residence_status && (
                <Button
                  titleSize={getSize(SizeType.small_4x)}
                  height={hp(6.3)}
                  width={'100%'}
                  title={translate(lngKey.ClockIn)}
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

                      // console.log('body', body);
                      doCheckIn({body})
                        .then((res: any) => {
                          console.log('Response', res);
                          dispatch(
                            rejectUpcomingAppointment(
                              appointmentDetails?.schedule?.id,
                            ),
                          );
                          fetchOngoingAppointments({ page: 1, limit: 5 });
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
                        .catch(e => {});
                    }
                  }}
                  isButtonDisabled={isDoCheckIn}
                  isButtonLoading={isDoCheckIn}
                />
              )}

            <BlankSpace height={hp(2)} />
            <CustomText
              text={translate(lngKey.PatientInformation)}
              fontSize={textSize.small_5x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_006}
            />
            <BlankSpace height={hp(1)} />
            <CustomText
              text={appointmentDetails?.schedule?.client_description || ''}
              fontSize={textSize.small_3x}
              fontFamily={FontsVariant.FigtreeRegular}
              color={Colors.secondary_004}
            />
            <BlankSpace height={hp(2)} />

            <View style={styles.infoBox}>
              <ProfileDetailsListCard
                heading={translate(lngKey.PhoneNo)}
                details={appointmentDetails?.schedule?.client_phone ?? ''}
              />
              <ProfileDetailsListCard
                heading={translate(lngKey.Address)}
                details={appointmentDetails?.schedule?.address ?? ''}
              />
              <ProfileDetailsListCard
                heading={translate(lngKey.PayRate)}
                details={`$${
                  appointmentDetails?.schedule?.caregiver_rate_per_hour ?? ''
                }/hr`}
              />
            </View>

            <BlankSpace height={hp(2)} />
            {appointmentDetails?.schedule?.schedule_careplan?.length > 0 && (
              <CarePlans
                disable={true}
                plans={appointmentDetails?.care_plan}
              />
            )}
            <BlankSpace height={hp(2)} />

            {appointmentDetails?.schedule?.special_notes != '' &&
              appointmentDetails?.schedule?.special_notes != null && (
                <View style={styles.notesContainer}>
                  <CustomText
                    text={translate(lngKey.SpecialNote)}
                    fontSize={textSize.small_5x}
                    fontFamily={FontsVariant.FigtreeMedium}
                    color={Colors.secondary_045}
                  />
                  <BlankSpace height={hp(1)} />
                  <CustomText
                    text={appointmentDetails?.schedule?.special_notes ?? ''}
                    fontSize={textSize.small_3x}
                    fontFamily={FontsVariant.FigtreeRegular}
                    color={Colors.secondary_045}
                    style={{textAlign: 'center'}}
                  />
                </View>
              )}

            <BlankSpace height={hp(2)} />
            {appointmentDetails?.schedule?.status ===
              ScheduleStatus?.ACCEPT && (
              <Button
                titleSize={getSize(SizeType.small_4x)}
                height={hp(6.3)}
                width={'100%'}
                title={
                  RESCHEDULE_STATUS[0].value ===
                  appointmentDetails?.schedule?.residence_status
                    ? translate(lngKey[RESCHEDULE_STATUS[1].label])
                    : translate(lngKey[RESCHEDULE_STATUS[0].label])
                }
                variant={ButtonVariant.defaultBackground}
                onPress={() =>
                  changeRescheduleStatus({
                    appointmentId,
                    token: access_token,
                    status:
                      RESCHEDULE_STATUS[0].value ===
                      appointmentDetails?.schedule?.residence_status
                        ? RESCHEDULE_STATUS[1].value
                        : RESCHEDULE_STATUS[0].value,
                  })
                }
                isButtonDisabled={isChangingRescheduleStatus}
                isButtonLoading={isChangingRescheduleStatus}
              />
            )}
            <BlankSpace height={hp(1)} />
            <Button
              titleSize={getSize(SizeType.small_4x)}
              height={hp(6.3)}
              width={'100%'}
              title={translate(lngKey.Chat)}
              variant={ButtonVariant.defaultBackground}
              onPress={() =>{
                if(isCaregiver(userDetails?.role)){
                  (navigation as any).navigate(Screens.ChatScreen, {
                    roomId: '',
                    otherUserId: appointmentDetails?.schedule.client_userid,
                    otherUser: {
                      id: appointmentDetails?.schedule.client_userid,
                      name: appointmentDetails?.schedule.client_name,
                      profilePhoto:
                        appointmentDetails?.schedule?.client_photo || '',
                    },
                  })
                }else{
                  (navigation as any).navigate(Screens.ChatScreen, {
                    roomId: '',
                    otherUserId: appointmentDetails?.schedule.caregiver_userid,
                    otherUser: {
                      id: appointmentDetails?.schedule.caregiver_userid,
                      name: appointmentDetails?.schedule.caregiver_name,
                      profilePhoto:
                        appointmentDetails?.schedule?.caregiver_photo || '',
                    },
                  })
                }
               
              }}
              isButtonDisabled={false}
              isButtonLoading={false}
            />
            <BlankSpace height={hp(1)} />
            <Button
              titleSize={getSize(SizeType.small_4x)}
              height={hp(6.3)}
              width={'100%'}
              title={translate(lngKey.Cancel)}
              variant={ButtonVariant.grayBackground1}
              onPress={() => {
                setShowRejectModal({
                  status: true,
                  body: {
                    start_date:
                      appointmentDetails?.schedule?.schedule_days[0]?.date,
                    end_date:
                      appointmentDetails?.schedule?.schedule_days[0]?.date,
                    schedule_days: convertToScheduleDaysMap(
                      appointmentDetails?.schedule?.schedule_days,
                    ),
                    schedule_status: 'Reject',
                  },
                  schedule_id: appointmentId,
                });
              }}
              isButtonDisabled={false}
            />
          </View>
        </View>
      </ScrollView>

      <RejectScheduleModal
        isLoading={isAcceptingOrRejecting}
        visible={showRejectModal?.status ?? false}
        onClose={() => {
          Keyboard.dismiss();
          setShowRejectModal({status: false, body: {}, schedule_id: ''});
        }}
        onReject={reason => {
          if (
            showRejectModal &&
            showRejectModal.schedule_id &&
            showRejectModal.body
          ) {
            scheduleAcceptOrReject({
              scheduleId: showRejectModal.schedule_id,
              body: {...showRejectModal.body, reason: reason},
            })
              .then(res => {
                colorLog.green(res);
                // setShowRejectModal({ status: false, body: {}, schedule_id: '' });
                dispatch(rejectNewAppointment(showRejectModal.schedule_id));
                dispatch(
                  rejectUpcomingAppointment(showRejectModal.schedule_id),
                );
                dispatch(rejectOpenAppointment(showRejectModal.schedule_id));

                setShowRejectModal({status: false, body: {}, schedule_id: ''});
                navigation.reset({
                  index: 0,
                  routes: [{name: Screens.CaregiverBottomTab}],
                });
              })
              .catch(err => {
                colorLog.red(err);
              });
          }
        }}
      />
    </>
  );
};

export default PatientDetails;

const makeStyles = (Colors: ColorObject, hp: any, wp: any) =>
  StyleSheet.create({
    imageContainer: {
      height: hp(60),
      position: 'relative',
    },
    patientImage: {
      width: '100%',
      height: '100%',
      resizeMode: 'cover',
      backgroundColor: Colors.secondary_046,
    },
    blurWrapper: {
      borderRadius: 9,
      borderTopRightRadius: 30,
      borderTopLeftRadius: 30,
      overflow: 'hidden',
      flex: 1,
      width: '100%',
      backgroundColor: 'transparent',
      position: 'absolute',
      bottom: 0,
    },
    blurContainer: {
      width: '100%',
      height: hp(20),
      backgroundColor: 'rgba(32, 31, 33, 0.01)',
    },
    patientName: {
      paddingHorizontal: wp(5),
      paddingVertical: hp(3.8),
    },
    backButton: {
      borderRadius: wp(11) / 2,
      height: wp(11),
      width: wp(11),
      alignItems: 'center',
      justifyContent: 'center',
      position: 'absolute',
      top: hp(6),
      left: wp(4),
      backgroundColor: 'white',
      zIndex: 10,
    },
    mainContainer: {
      backgroundColor: '#FCFAFF',
      flex: 1,
      borderRadius: 30,
      marginTop: -hp(8.5),
      overflow: 'hidden',
    },
    homeLabel: {
      position: 'absolute',
      right: 0,
      backgroundColor: Colors.default_001,
      height: hp(4),
      width: wp(25),
      borderBottomLeftRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
    },
    innerContent: {
      padding: 20,
    },
    dateTimeContainer: {
      backgroundColor: '#F1EAFD',
      borderRadius: 12,
      flexDirection: 'row',
      padding: 15,
      marginBottom: 5,
    },
    dateRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    middleDivider: {
      flex: 0.6,
      justifyContent: 'center',
      alignItems: 'center',
      height: 1,
      backgroundColor: 'red',
      width: 15,
    },
    infoBox: {
      backgroundColor: Colors.secondary_046,
      borderRadius: 20,
      borderColor: Colors.secondary_047,
      borderWidth: 1,
    },
    infoRow: {
      padding: 20,
    },
    divider: {
      backgroundColor: Colors.secondary_023,
      height: 1,
      width: '100%',
    },
    notesContainer: {
      backgroundColor: Colors.secondary_046,
      borderWidth: 1,
      borderRadius: 20,
      borderColor: Colors.secondary_048,
      padding: 20,
      alignItems: 'center',
    },
  });

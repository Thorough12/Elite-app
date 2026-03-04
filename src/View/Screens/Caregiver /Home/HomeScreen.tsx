/* eslint-disable react/react-in-jsx-scope */
import {
  Image,
  Keyboard,
  Platform,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Defaultbackground from '../../../Components/Defaultbackground';
import { BlankSpace } from '../../../Components/BlankSpace';
import DashboardHeader from '../../../Components/DashboardHeader';
import { getResponsiveValue, useResponsive } from '../../../../Controller/Styles/useResponsive';
import { useColor } from '../../../../Model/Color/useColor';
import { CustomText } from '../../../Components/CustomText';
import { textSize } from '../../../../Utils/textSize';
import { FontsVariant } from '../../../../Utils/fontsVariant';
import { Button, ButtonVariant } from '../../../Components/Button';
import { SizeType, useSize } from '../../../../Utils/useSize';
import ClockInCard from '../../../Components/Caregiver/ClockInCard';
import EmergencyCard from '../../../Components/Caregiver/EmergencyCard';
import AppointmentCard from '../../../Components/Caregiver/AssignshiftCard';
import Carousel from '../../../Components/Carousel';
import CategoryHeader from '../../../Components/CategoryHeader';
import UpcomingSiftCard from '../../../Components/Caregiver/UpcomingSiftCard';
import CurrentShiftCard from '../../../Components/Caregiver/CurrentShiftCard';
import CertificateCard from '../../../Components/Caregiver/CertificateCard';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../../../Types/CommonTypes';
import { Screens } from '../../../../Adapter/Navigation/screenTypes';
import RBSheetWrapper from '../../../../Adapter/BottomSheet/RBSheetWraper';
import { createRef, useEffect, useState } from 'react';
import { getHeightPercentage } from '../../../../Utils/PercentageCalculator';
import { TextInput } from 'react-native-gesture-handler';
import { produce } from 'immer';
import { useAppSelector } from '../../../../Adapter/Redux/Store/useAppSelector';
import { useFetchUserProfile, useGetMyCertificates } from '../../../../Utils/apiCommonMethods';
import {
  useOngoingAppointments,
  useOpenAppointments,
  usePendingAppointments,
  useScheduleAcceptOrRejectAPI,
  useUpcomingAppointments,
} from '../../../../Utils/apiAppointmentsMethods';
import { Schedule } from '../../../../Types/AppointmentSchedule';
import ConfirmScheduleModal from './ConfirmScheduleModal';
import { RescheduleRequest } from '../../../../Types/Schedule';
import { colorLog } from '../../../../Utils/colorLog';
import {
  clearAppointmentDetails,
  filterNewAppointment,
  filterOpenAppointment,
  rejectNewAppointment,
  rejectOpenAppointment,
  rejectUpcomingAppointment,
  setAppointmentDetails,
  setAppointmentId,
} from '../../../../Model/Appointment/appointmentSlice';
import { useAppDispatch } from '../../../../Adapter/Redux/Store/useAppDispatch';
import RejectScheduleModal from './RejectScheduleModal';
import { Certificate } from '../../../../Types/CaregiverType';
import { UserType } from '../../../../Types/AuthTypes';
import ClockOutModal from './ClockOutModal';
import { useToClockOut } from '../../../../Utils/apiCheckInAndOut';
import { updateUserDetails } from '../../../../Model/Auth/authSlice';
import HomeScreenSkeleton from '../../../../Model/Skeleton/HomeScreenSkeleton';
import { useTranslate } from '../../../../i18n/useTranslate';
import { lngKey } from '../../../../i18n/lngKey';
import { CustomImage } from '../../../Components/CustomImage';
import { images } from '../../../../Utils/ImagePath';
import { ImageViewModal } from '../../../Components/ImageViewModal';
import React from 'react';
import { changeNewChatStatus, changeNewNotificationStatus } from '../../../../Model/Notification/notificationSlice';
import WelcomeComponent from '../../../Components/WelcomeComponent';
import useUpdate from '../../../../Hooks/useUpdate';

export const HomeScreen = () => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { translate } = useTranslate();
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();
  const { checkForUpdate } = useUpdate();

  const userDetails: UserType = useAppSelector(state => state.AuthSlice.USER);
  const access_token = useAppSelector(state => state.AuthSlice.TOKEN);
  const pendingAppointment = useAppSelector(
    state => state.AppointmentSlice.NEW_APPOINTMENT,
  );
  const upcomingAppointment = useAppSelector(
    state => state.AppointmentSlice.UPCOMING_APPOINTMENT,
  );
  const ongoingAppointment = useAppSelector(
    state => state.AppointmentSlice.ONGOING_APPOINTMENT,
  );
  const certificates = useAppSelector(state => state.AuthSlice.CERTIFICATES);
  const openAppointment = useAppSelector(
    state => state.AppointmentSlice.OPEN_APPOINTMENT,
  );
  const newNotification = useAppSelector(state => state.NotificationSlice.NEW_NOTIFICATION);

  const {
    schedules: upComingAppointmentSchedule,
    pagination: paginationForUpcomingAppointment,
  } = upcomingAppointment;
  const {
    schedules: pendingAppointmentSchedule,
    pagination: paginationForPendingAppointment,
  } = pendingAppointment;
  const {
    schedules: openAppointmentSchedule,
    pagination: paginationForOpenAppointment,
  } = openAppointment;
  const {
    schedules: ongoingAppointmentSchedule,
    pagination: paginationForOngoingAppointment,
  } = ongoingAppointment;

  const { fetchPendingAppointments, isFetchingPendingAppointments } =
    usePendingAppointments(access_token);
  const { fetchUpcomingAppointments, isFetchingUpcomingAppointments } =
    useUpcomingAppointments(access_token);
  const { scheduleAcceptOrReject, isAcceptingOrRejecting } =
    useScheduleAcceptOrRejectAPI(access_token);
  const { getMyCertificates, certificateLoding } =
    useGetMyCertificates(access_token);
  const { fetchOpenAppointments, isFetchingOpenAppointments } =
    useOpenAppointments(access_token);
  const { fetchOngoingAppointments, isFetchingOngoingAppointments } =
    useOngoingAppointments(access_token);
  const { doCheckOut, isDoCheckOut } = useToClockOut(
    access_token,
    userDetails?.attendance?.checkin_id,
  );
  const { mutate: fetchUserProfile } = useFetchUserProfile();

  const [modalVisible, setModalVisible] = useState({
    status: false,
    body: {
      lat: 0.0,
      lon: 0.0,
      schedule_id: '',
    },
    attendence_id: '',
  });
  const [showConfirmModal, setShowConfirmModal] = useState<{
    status: boolean;
    body: RescheduleRequest;
    schedule_id: string;
  } | null>({ status: false, body: {}, schedule_id: '' });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState<{
    status: boolean;
    body: RescheduleRequest;
    schedule_id: string;
  } | null>({ status: false, body: {}, schedule_id: '' });
  const [modalVisibleForImg, setModalVisibleForImg] = React.useState(false);
  const [imageUrl, setImageUrl] = React.useState('');
  const [certificateUrl, setCertificateUrl] = React.useState('');

  const isInitialLoading =
    isFetchingPendingAppointments &&
    isFetchingUpcomingAppointments &&
    isFetchingOngoingAppointments &&
    isFetchingOpenAppointments &&
    !isRefreshing; // Don't show skeleton during refresh

  const renderHeader = () => (
    <DashboardHeader
      userName={userDetails?.full_name || ''}
      isSearch={false}
      onIconPress={() => navigation.navigate(Screens.ProfileDetails)}
      onBellPress={() => {
        dispatch(changeNewNotificationStatus(false));
        navigation.navigate(Screens.Notification)
      }}
      onChatPress={() => {
        dispatch(changeNewChatStatus(false))
        navigation.navigate(Screens.ChatList)
      }}
    />
  );



  useEffect(() => {
    fetchPendingAppointments({ page: 1, limit: 5 });
    fetchUpcomingAppointments({ page: 1, limit: 5 });
    fetchOpenAppointments({ page: 1, limit: 5 });
    fetchOngoingAppointments({ page: 1, limit: 5 });
    getMyCertificates();
  }, []);

  // Check for update on launch
  useEffect(() => {
    checkForUpdate();
  }, []);

  // Re-fetch data when a new notification arrives
  // useEffect(() => {
  //   if (newNotification) {
  //     fetchPendingAppointments({ page: 1, limit: 5 });
  //     fetchUpcomingAppointments({ page: 1, limit: 5 });
  //     fetchOpenAppointments({ page: 1, limit: 5 });
  //     fetchOngoingAppointments({ page: 1, limit: 5 });
  //     getMyCertificates();
  //     dispatch(changeNewNotificationStatus(false));
  //   }
  // }, [newNotification]);

  //Pull to refresh
  const onRefresh = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([
        fetchUserProfile(access_token),
        fetchPendingAppointments({ page: 1, limit: 5 }),
        fetchUpcomingAppointments({ page: 1, limit: 5 }),
        fetchOpenAppointments({ page: 1, limit: 5 }),
        fetchOngoingAppointments({ page: 1, limit: 5 }),
        getMyCertificates(),
      ]);
    } catch (err) {
      setIsRefreshing(false);
      colorLog.red(err);
    }
  };

  //Pull to refresh end
  useEffect(() => {
    if (
      isRefreshing &&
      !isFetchingPendingAppointments &&
      !isFetchingUpcomingAppointments &&
      !isFetchingOngoingAppointments &&
      !isFetchingOpenAppointments
    ) {
      setIsRefreshing(false);
    }
  }, [
    isFetchingPendingAppointments,
    isFetchingUpcomingAppointments,
    isRefreshing,
    isFetchingOngoingAppointments,
    isFetchingOpenAppointments,
  ]);
  //if there is no data
  const isNoData =
    userDetails?.is_conn_to_agency &&
    (!openAppointmentSchedule || openAppointmentSchedule.length === 0) &&
    (!pendingAppointmentSchedule || pendingAppointmentSchedule.length === 0) &&
    (!ongoingAppointmentSchedule || ongoingAppointmentSchedule.length === 0) &&
    (!upComingAppointmentSchedule ||
      upComingAppointmentSchedule.length === 0) &&
    (!certificates || certificates.length === 0);

  const isLocationUpdate = userDetails?.lat != null && userDetails?.lon != null;

  // Show skeleton during initial loading
  if (isInitialLoading) {
    return <HomeScreenSkeleton />;
  }


  const renderWelcomeNote = () => {
    return (
      <WelcomeComponent />
    );
  };


  return (
    <View style={{ flex: 1, paddingTop: hp(1) }}>
      <ImageViewModal visible={modalVisibleForImg} donwloadFile={certificateUrl} imageUrl={imageUrl} onClose={() => {
        setModalVisibleForImg(false);
        setImageUrl('')
        setCertificateUrl("")
      }} />
      <Defaultbackground>
        {renderHeader()}
        {!isLocationUpdate && <>
          <BlankSpace height={hp(1)} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: wp(2), }}>
            <CustomImage
              source={images.information}
              height={getResponsiveValue(wp(5), wp(4), wp(5), wp(3))}
              width={getResponsiveValue(wp(5), wp(4), wp(5), wp(3))}
              resizeMode="contain"
            />
            <Text style=
              {{
                fontSize: textSize.small_3x,
                fontFamily: FontsVariant.FigtreeMedium,
                color: Colors.secondary_055
              }}>{translate(lngKey.UpdateYourLocationToAccessOpenShifts)}</Text>
          </View>
        </>}


        <BlankSpace height={hp(2)} />
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            flexGrow: 1,
            // ...(!userDetails?.is_conn_to_agency || isNoData
            //   ? { justifyContent: 'center', alignItems: 'center' }
            //   : {}),
          }}
          refreshControl={
            <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
          }>
          {!userDetails?.is_conn_to_agency ? <View
            style={{
              flex: 1,
              justifyContent: 'center',
              alignSelf: 'center',
              alignItems: 'center',
              width: wp(90)
            }}>
            {renderWelcomeNote()}
          </View> :
            isNoData ? (
              <View
                style={{
                  flex: 1,
                  justifyContent: 'center',
                  alignSelf: 'center',
                  alignItems: 'center',
                  width: wp(90)
                }}>
                <Text style={{ fontSize: textSize.medium_1x, color: Colors.secondary_004, textAlign: 'center' }}>
                  {translate(lngKey.NoScheduleAvailable)}
                </Text>
              </View>
            ) : (
              <View style={{ width: wp(90) }}>
                {userDetails?.attendance?.is_logged_in && (
                  <ClockInCard
                    item={userDetails?.attendance}
                    showClockModal={modalVisible.status}
                    setShowClockModal={setModalVisible}
                  />
                )}

                {openAppointmentSchedule?.length > 0 && (
                  <>
                    <BlankSpace height={getResponsiveValue(hp(1), wp(1), hp(1), wp(1))} />
                    <CategoryHeader
                      hideViewAllBtn={openAppointmentSchedule?.length <= 4}
                      headText={translate(lngKey.OpenShift)}
                      renderComponent={
                        <Carousel
                          loading={!isRefreshing && isFetchingOpenAppointments}
                          data={openAppointmentSchedule?.slice(0, 4)}
                          renderItem={({ item }: { item: Schedule }) => (
                            <AppointmentCard
                              hideWaiting
                              onPress={() => {
                                dispatch(clearAppointmentDetails());
                                dispatch(setAppointmentId(item.id));
                                navigation.navigate(Screens.PatientDetails);
                              }}
                              mainContainerStyle={{ marginRight: 15 }}
                              item={item}
                              cardWidth={wp(80)}
                              setShowConfirmModal={val => setShowConfirmModal(val)}
                              setShowRejectModal={val => setShowRejectModal(val)}
                            />
                          )}
                          itemWidth={wp(80)}
                          space={60}
                        />
                      }
                      onPressViewAll={() =>
                        navigation.navigate(Screens.OpenShiftScreen)
                      }
                    />
                  </>
                )}

                {pendingAppointmentSchedule?.length > 0 && (
                  <>
                    <BlankSpace height={getResponsiveValue(hp(3), wp(3), hp(3), wp(3))} />
                    <CategoryHeader
                      hideViewAllBtn={pendingAppointmentSchedule?.length <= 4}
                      headText={translate(lngKey.NewAssignedShift)}
                      renderComponent={
                        <Carousel
                          loading={!isRefreshing && isFetchingPendingAppointments}
                          data={pendingAppointmentSchedule?.slice(0, 4)}
                          renderItem={({ item }: { item: Schedule }) => (
                            <AppointmentCard
                              onPress={() => {
                                dispatch(clearAppointmentDetails());
                                dispatch(setAppointmentId(item.id));
                                navigation.navigate(Screens.PatientDetails);
                              }}
                              mainContainerStyle={{ marginRight: 15 }}
                              item={item}
                              cardWidth={wp(80)}
                              setShowConfirmModal={val => setShowConfirmModal(val)}
                              setShowRejectModal={val => setShowRejectModal(val)}
                            />
                          )}
                          itemWidth={wp(80)}
                          space={60}
                        />
                      }
                      onPressViewAll={() =>
                        navigation.navigate(Screens.NewAssignedShiftScreen)
                      }
                    />
                  </>
                )}

                {ongoingAppointmentSchedule?.length > 0 && (
                  <>
                    <BlankSpace height={getResponsiveValue(hp(3), wp(3), hp(3), wp(3))} />
                    <CategoryHeader
                      hideViewAllBtn={ongoingAppointmentSchedule?.length <= 4}
                      headText={translate(lngKey.CurrentShift)}
                      renderComponent={
                        <Carousel
                          loading={!isRefreshing && isFetchingOngoingAppointments}
                          data={ongoingAppointmentSchedule?.slice(0, 4)}
                          renderItem={({ item }: { item: any }) => (
                            <CurrentShiftCard
                              mainContainerStyle={{ marginRight: 15 }}
                              item={item}
                              onPress={() => {
                                dispatch(clearAppointmentDetails());
                                dispatch(setAppointmentId(item.id));
                                navigation.navigate(Screens.AppointmentDetails);
                              }}
                            />
                          )}
                          itemWidth={wp(80)}
                        />
                      }
                      onPressViewAll={() =>
                        navigation.navigate(Screens.UpcomingShiftScreen)
                      }
                    />
                  </>
                )}

                {upComingAppointmentSchedule?.length > 0 && (
                  <>
                    <BlankSpace height={getResponsiveValue(hp(3), wp(3), hp(3), wp(3))} />
                    <CategoryHeader
                      hideViewAllBtn={upComingAppointmentSchedule?.length <= 4}
                      headText={translate(lngKey.UpcomingShifts)}
                      renderComponent={
                        <Carousel
                          loading={!isRefreshing && isFetchingUpcomingAppointments}
                          data={upComingAppointmentSchedule?.slice(0, 4)}
                          renderItem={({ item }: { item: any }) => (
                            <UpcomingSiftCard
                              onPress={() => {
                                dispatch(clearAppointmentDetails());
                                dispatch(setAppointmentId(item.id));
                                navigation.navigate(Screens.PatientDetails);
                              }}
                              mainContainerStyle={{ marginRight: 15 }}
                              item={item}
                              cardWidth={wp(80)}
                              cardHeight={getResponsiveValue(hp(30), hp(70), hp(30), hp(50))}
                              setShowCancelModal={val => setShowRejectModal(val)}
                            />
                          )}
                          itemWidth={wp(80)}
                        />
                      }
                      onPressViewAll={() =>
                        navigation.navigate(Screens.UpcomingShiftScreen)
                      }
                    />
                  </>
                )}

                {certificates.length > 0 && (
                  <View>
                    <BlankSpace height={hp(3)} />
                    <CategoryHeader
                      hideViewAllBtn
                      headText={translate(lngKey.Certificate)}
                      renderComponent={
                        <Carousel
                          data={certificates}
                          itemWidth={wp(80)}
                          space={60}
                          renderItem={({ item }: { item: Certificate }) => (
                            <TouchableOpacity
                              onPress={() => {
                                setModalVisibleForImg(true);
                                setImageUrl(item.certificate_url_image)
                                setCertificateUrl(item?.certificate_url_pdf)
                              }}
                            >
                              <CertificateCard
                                cardWidth={getResponsiveValue(wp(34), wp(34), wp(30), wp(30))}
                                cardHeight={getResponsiveValue(wp(34), wp(34), hp(15), hp(35))}
                                item={item} />
                            </TouchableOpacity>
                          )}
                        />
                      }
                    />
                  </View>
                )}
                <BlankSpace height={getResponsiveValue(hp(2), hp(2), hp(2), hp(5))} />
              </View>
            )}
        </ScrollView>

      </Defaultbackground>

      <ConfirmScheduleModal
        isLoading={isAcceptingOrRejecting}
        visible={showConfirmModal?.status ?? false}
        onClose={() =>
          setShowConfirmModal({ status: false, body: {}, schedule_id: '' })
        }
        onConfirm={() => {
          if (
            showConfirmModal &&
            showConfirmModal.schedule_id &&
            showConfirmModal.body
          ) {
            scheduleAcceptOrReject({
              scheduleId: showConfirmModal.schedule_id,
              body: showConfirmModal.body,
            })
              .then(res => {
                colorLog.green(res);

                dispatch(filterNewAppointment(showConfirmModal.schedule_id));
                dispatch(filterOpenAppointment(showConfirmModal.schedule_id));

                setShowConfirmModal({ status: false, body: {}, schedule_id: '' });
              })
              .catch(err => {
                colorLog.red(err);
              });
          }
        }}
      />

      <RejectScheduleModal
        isLoading={isAcceptingOrRejecting}
        visible={showRejectModal?.status ?? false}
        onClose={() => {
          Keyboard.dismiss();
          setShowRejectModal({ status: false, body: {}, schedule_id: '' });
        }}
        onReject={reason => {
          if (
            showRejectModal &&
            showRejectModal.schedule_id &&
            showRejectModal.body
          ) {
            scheduleAcceptOrReject({
              scheduleId: showRejectModal.schedule_id,
              body: { ...showRejectModal.body, reason: reason },
            })
              .then(res => {
                colorLog.green(res);

                dispatch(rejectNewAppointment(showRejectModal.schedule_id));
                dispatch(
                  rejectUpcomingAppointment(showRejectModal.schedule_id),
                );
                dispatch(rejectOpenAppointment(showRejectModal.schedule_id));

                setShowRejectModal({ status: false, body: {}, schedule_id: '' });
              })
              .catch(err => {
                colorLog.red(err);
              });
          }
        }}
      />

      <ClockOutModal
        isLoading={isDoCheckOut}
        visible={modalVisible?.status ?? false}
        onClose={() =>
          setModalVisible({
            status: false,
            body: {
              lat: 0,
              lon: 0,
              schedule_id: '',
            },
            attendence_id: '',
          })
        }
        onConfirm={() => {
          if (modalVisible && modalVisible.attendence_id && modalVisible.body) {
            doCheckOut({
              body: modalVisible.body,
            })
              .then(res => {
                colorLog.green(res);

                dispatch(
                  updateUserDetails({
                    attendance: {
                      ...userDetails?.attendance,
                      is_logged_in: false,
                    },
                  }),
                );
                //added for after succesfull api call refreshes this -for clockout
                fetchOngoingAppointments({ page: 1, limit: 5 });

                setModalVisible({
                  status: false,
                  body: {
                    lat: 0,
                    lon: 0,
                    schedule_id: '',
                  },
                  attendence_id: '',
                });
              })
              .catch(err => {
                setModalVisible({
                  status: false,
                  body: {
                    lat: 0,
                    lon: 0,
                    schedule_id: '',
                  },
                  attendence_id: '',
                });
                colorLog.red(err);
              });
          }
        }}
      />
    </View>
  );
};

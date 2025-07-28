import { Keyboard, Platform, RefreshControl, ScrollView, View } from 'react-native';
import Defaultbackground from '../../../Components/Defaultbackground';
import { BlankSpace } from '../../../Components/BlankSpace';
import DashboardHeader from '../../../Components/DashboardHeader';
import { useResponsive } from '../../../../Controller/Styles/useResponsive';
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
import { useGetMyCertificates } from '../../../../Utils/apiCommonMethods';
import { useOngoingAppointments, useOpenAppointments, usePendingAppointments, useScheduleAcceptOrRejectAPI, useUpcomingAppointments } from '../../../../Utils/apiAppointmentsMethods';
import { Schedule } from '../../../../Types/AppointmentSchedule';
import ConfirmScheduleModal from './ConfirmScheduleModal';
import { RescheduleRequest } from '../../../../Types/Schedule';
import { colorLog } from '../../../../Utils/colorLog';
import { filterNewAppointment, filterOpenAppointment, rejectNewAppointment, rejectOpenAppointment, rejectUpcomingAppointment, setAppointmentDetails, setAppointmentId } from '../../../../Model/Appointment/appointmentSlice';
import { useAppDispatch } from '../../../../Adapter/Redux/Store/useAppDispatch';
import RejectScheduleModal from './RejectScheduleModal';
import { Certificate } from '../../../../Types/CaregiverType';
import { UserType } from '../../../../Types/AuthTypes';
import ClockOutModal from './ClockOutModal';

export const HomeScreen = () => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();


  const userDetails: UserType = useAppSelector((state) => state.AuthSlice.USER);
  const access_token = useAppSelector((state) => state.AuthSlice.TOKEN);
  const pendingAppointment = useAppSelector((state) => state.AppointmentSlice.NEW_APPOINTMENT);
  const upcomingAppointment = useAppSelector((state) => state.AppointmentSlice.UPCOMING_APPOINTMENT);
  const certificates = useAppSelector((state) => state.AuthSlice.CERTIFICATES);
  const openAppointment = useAppSelector((state) => state.AppointmentSlice.OPEN_APPOINTMENT);



  const { schedules: upComingAppointmentSchedule, pagination: paginationForUpcomingAppointment } = upcomingAppointment
  const { schedules: pendingAppointmentSchedule, pagination: paginationForPendingAppointment } = pendingAppointment
  const { schedules: openAppointmentSchedule, pagination: paginationForOpenAppointment } = openAppointment


  const { fetchPendingAppointments, isFetchingPendingAppointments } = usePendingAppointments(access_token);
  const { fetchUpcomingAppointments, isFetchingUpcomingAppointments } = useUpcomingAppointments(access_token);
  const { scheduleAcceptOrReject, isAcceptingOrRejecting } = useScheduleAcceptOrRejectAPI(access_token);
  const { getMyCertificates, certificateLoding } = useGetMyCertificates(access_token);
  const { fetchOpenAppointments, isFetchingOpenAppointments } = useOpenAppointments(access_token);
  const { fetchOngoingAppointments, isFetchingOngoingAppointments } = useOngoingAppointments(access_token)


  const [modalVisible, setModalVisible] = useState({
    status: false,
    body: {
      lat: 0.0,
      lon: 0.0,
      schedule_id: ""
    }, attendence_id: ""
  });
  const [showConfirmModal, setShowConfirmModal] = useState<{ status: boolean, body: RescheduleRequest, schedule_id: string } | null>({ status: false, body: {}, schedule_id: '' });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState<{ status: boolean, body: RescheduleRequest, schedule_id: string } | null>({ status: false, body: {}, schedule_id: '' });

  const TPIN_INPUTSIZE = 4;

  const [tpin, setTpin] = useState<string[]>(Array(TPIN_INPUTSIZE).fill(''));
  const [confirmTpin, setConfirmTpin] = useState<string[]>(
    Array(TPIN_INPUTSIZE).fill(''),
  );

  const [inputRefs, setInputRefs] = useState(
    Array(TPIN_INPUTSIZE * 2)
      .fill('')
      .map(() => createRef<TextInput>()),
  );

  const renderTPINInput = (isRetype: boolean) => {
    const input_JSX: JSX.Element[] = [];

    let curr_index = 0;
    let max_limit: number = TPIN_INPUTSIZE;

    //if retype tpin continue than
    if (isRetype) {
      curr_index = TPIN_INPUTSIZE;
      max_limit = TPIN_INPUTSIZE * 2;
    }

    for (let i = curr_index; i < max_limit; i++) {
      input_JSX.push(
        <TextInput
          // caretHidden={true}
          ref={inputRefs[i]}
          key={i}
          maxLength={1}
          value={!isRetype ? tpin[i] : confirmTpin[i - TPIN_INPUTSIZE]}
          keyboardType="numeric"
          placeholder="0"
          textAlign="center"
          multiline={true}
          placeholderTextColor={Colors.secondary_004}
          style={{
            width: wp(13.2),
            height: wp(13),
            borderWidth: wp(0.2),
            // borderBottomWidth: wp(0.5),
            borderColor: '#D2CEDA',
            borderRadius: wp(4),
            backgroundColor: Colors.secondary_001,
            color: Colors.secondary_002,
            textAlign: 'center',
            fontSize: textSize.medium_1x,
            fontFamily: FontsVariant.FigtreeRegular,
            marginLeft: i === 4 ? 0 : wp(2),
          }}
          onKeyPress={({ nativeEvent: { key } }) => {
            // update tpin
            !isRetype
              ? setTpin(
                produce(draft => {
                  draft[i] = key === 'Backspace' ? '' : key;
                  return draft;
                }),
              )
              : setConfirmTpin(
                produce(draft => {
                  draft[i - TPIN_INPUTSIZE] = key === 'Backspace' ? '' : key;
                  return draft;
                }),
              );

            //change focus of tpin
            if (key === 'Backspace') {
              inputRefs[i - 1]?.current?.focus();
            } else {
              inputRefs[i + 1]?.current?.focus();
            }
          }}
        />,
      );
    }
    return (
      <View
        style={{
          width: wp(60),
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignSelf: 'center',
        }}>
        {input_JSX}
      </View>
    );
  };

  const renderHeader = () => (
    <DashboardHeader
      userName={userDetails?.full_name || ''}
      isSearch
      onIconPress={() => navigation.navigate(Screens.ProfileDetails)}
      onBellPress={() => navigation.navigate(Screens.Notification)}
      onChatPress={() => navigation.navigate(Screens.ChatList)}
    />
  );


  useEffect(() => {
    console.log('call the useEffect');
    fetchPendingAppointments({ page: 1, limit: 5 });
    fetchUpcomingAppointments({ page: 1, limit: 5 });
    fetchOpenAppointments({ page: 1, limit: 5 });
    fetchOngoingAppointments({ page: 1, limit: 5 });
    getMyCertificates()
  }, []);


  //Pull to refresh
  const onRefresh = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([
        fetchPendingAppointments({ page: 1, limit: 5 }),
        fetchUpcomingAppointments({ page: 1, limit: 5 }),
        fetchOpenAppointments({ page: 1, limit: 5 }),
        fetchOngoingAppointments({ page: 1, limit: 5 }),
        getMyCertificates()
      ]);
    } catch (err) {
      setIsRefreshing(false);
      colorLog.red(err);
    }
  };

  //Pull to refresh end
  useEffect(() => {
    if (isRefreshing && !isFetchingPendingAppointments && !isFetchingUpcomingAppointments && !isFetchingOngoingAppointments && !isFetchingOpenAppointments) {
      setIsRefreshing(false);
    }
  }, [isFetchingPendingAppointments, isFetchingUpcomingAppointments, isRefreshing, isFetchingOngoingAppointments, isFetchingOpenAppointments]);


  return (
    <View style={{ flex: 1 }}>
      <Defaultbackground>
        {renderHeader()}
        <BlankSpace height={hp(2)} />
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1 }}
          refreshControl={
            <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
          }
        >
          <View style={{ width: wp(90) }}>
            {userDetails?.attendance?.is_logged_in &&
              <ClockInCard
                item={userDetails?.attendance}
                showClockModal={modalVisible.status}
                setShowClockModal={setModalVisible}
              />}
            <BlankSpace height={hp(3)} />

            <CategoryHeader
              hideViewAllBtn={openAppointmentSchedule?.length <= 4}
              headText={'Open Shift'}
              renderComponent={
                <Carousel
                  loading={!isRefreshing && isFetchingOpenAppointments}
                  data={openAppointmentSchedule?.slice(0, 4)}
                  renderItem={({ item }: { item: Schedule }) => (
                    <AppointmentCard
                      hideWaiting
                      onPress={() => {
                        dispatch(setAppointmentId(item.id))
                        navigation.navigate(Screens.PatientDetails)
                      }}
                      mainContainerStyle={{ marginRight: 15 }}
                      item={item}
                      cardWidth={wp(80)}
                      setShowConfirmModal={(val) => setShowConfirmModal(val)}
                      setShowRejectModal={(val) => setShowRejectModal(val)}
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

            <BlankSpace height={hp(3)} />
            <CategoryHeader
              hideViewAllBtn={pendingAppointmentSchedule?.length <= 4}
              headText={'New Assigned Shift'}
              renderComponent={
                <Carousel
                  loading={!isRefreshing && isFetchingPendingAppointments}
                  data={pendingAppointmentSchedule?.slice(0, 4)}
                  renderItem={({ item }: { item: Schedule }) => (
                    <AppointmentCard
                      onPress={() => {
                        dispatch(setAppointmentId(item.id))
                        navigation.navigate(Screens.PatientDetails)
                      }}
                      mainContainerStyle={{ marginRight: 15 }}
                      item={item}
                      cardWidth={wp(80)}
                      setShowConfirmModal={(val) => setShowConfirmModal(val)}
                      setShowRejectModal={(val) => setShowRejectModal(val)}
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
            <BlankSpace height={hp(3)} />
            <CustomText
              text={'Current Shift'}
              fontSize={textSize.small_5x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_014}
            />
            <BlankSpace height={hp(2)} />
            <CurrentShiftCard />
            <BlankSpace height={hp(3)} />
            <CategoryHeader
              hideViewAllBtn={upComingAppointmentSchedule?.length <= 4}
              headText={'Upcoming Shifts'}
              renderComponent={
                <Carousel
                  loading={!isRefreshing && isFetchingUpcomingAppointments}
                  data={upComingAppointmentSchedule?.slice(0, 4)}
                  renderItem={({ item }: { item: any }) => (
                    <UpcomingSiftCard
                      onPress={() => {
                        dispatch(setAppointmentId(item.id))
                        navigation.navigate(Screens.PatientDetails)
                      }}
                      mainContainerStyle={{ marginRight: 15 }}
                      item={item}
                      cardWidth={wp(80)}
                      setShowCancelModal={(val) => setShowRejectModal(val)}
                    />
                  )}
                  itemWidth={wp(80)}
                />
              }
              onPressViewAll={() =>
                navigation.navigate(Screens.UpcomingShiftScreen)
              }
            />

            {
              certificates.length > 0 && (
                <View>
                  <BlankSpace height={hp(3)} />
                  <CategoryHeader
                    hideViewAllBtn
                    headText={'Certificates'}
                    renderComponent={
                      <Carousel data={certificates}
                        itemWidth={wp(80)} space={60} renderItem={({ item }: { item: Certificate }) => (
                          <CertificateCard cardWidth={wp(34)} item={item} />
                        )} />
                    }
                  />
                </View>
              )
            }
            <BlankSpace height={hp(2)} />
          </View>

        </ScrollView>
      </Defaultbackground>

      <ConfirmScheduleModal
        isLoading={isAcceptingOrRejecting}
        visible={showConfirmModal?.status ?? false}
        onClose={() => setShowConfirmModal({ status: false, body: {}, schedule_id: '' })}
        onConfirm={() => {
          if (showConfirmModal && showConfirmModal.schedule_id && showConfirmModal.body) {
            scheduleAcceptOrReject({
              scheduleId: showConfirmModal.schedule_id,
              body: showConfirmModal.body,
            }).then((res) => {
              colorLog.green(res);

              dispatch(filterNewAppointment(showConfirmModal.schedule_id));
              dispatch(filterOpenAppointment(showConfirmModal.schedule_id));

              setShowConfirmModal({ status: false, body: {}, schedule_id: '' });

            }).catch((err) => {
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
          setShowRejectModal({ status: false, body: {}, schedule_id: '' })
        }}
        onReject={(reason) => {
          if (showRejectModal && showRejectModal.schedule_id && showRejectModal.body) {
            scheduleAcceptOrReject({
              scheduleId: showRejectModal.schedule_id,
              body: { ...showRejectModal.body, reason: reason },
            }).then((res) => {
              colorLog.green(res);

              dispatch(rejectNewAppointment(showRejectModal.schedule_id));
              dispatch(rejectUpcomingAppointment(showRejectModal.schedule_id));
              dispatch(rejectOpenAppointment(showRejectModal.schedule_id));

              setShowRejectModal({ status: false, body: {}, schedule_id: '' });
            }).catch((err) => {
              colorLog.red(err);
            });
          }
        }}
      />



      <ClockOutModal
        isLoading={isAcceptingOrRejecting}
        visible={modalVisible?.status ?? false}
        onClose={() => setModalVisible({ status: false, body: {
          lat: 0,
          lon: 0,
          schedule_id: ''
        }, attendence_id: '' })}
        onConfirm={() => {
          if (modalVisible && modalVisible.attendence_id && modalVisible.body) {

            console.log('modalVisible',modalVisible)
            // scheduleAcceptOrReject({
            //   scheduleId: showConfirmModal.schedule_id,
            //   body: showConfirmModal.body,
            // }).then((res) => {
            //   colorLog.green(res);

            //   dispatch(filterNewAppointment(showConfirmModal.schedule_id));
            //   dispatch(filterOpenAppointment(showConfirmModal.schedule_id));

            //   setModalVisible({ status: false, body: {
            //     lat: 0,
            //     lon: 0,
            //     schedule_id: ''
            //   }, attendence_id: '' });

            // }).catch((err) => {
            //   colorLog.red(err);
            // });
          }

        }}
      />


    </View>
  );
};

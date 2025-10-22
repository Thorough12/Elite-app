import {FlatList, Keyboard, StatusBar, View} from 'react-native';
import {useResponsive} from '../../../../Controller/Styles/useResponsive';
import {BlankSpace} from '../../../Components/BlankSpace';
import AppointmentCard from '../../../Components/Caregiver/AssignshiftCard';
import CommonHeader from '../../../Components/CommonHeader';
import Defaultbackground from '../../../Components/Defaultbackground';
import UpcomingSiftCard from '../../../Components/Caregiver/UpcomingSiftCard';
import {useAppSelector} from '../../../../Adapter/Redux/Store/useAppSelector';
import {CustomPaginatedFlatList} from '../../../Components/CustomPaginatedFlatList';
import {Schedule} from '../../../../Types/AppointmentSchedule';
import {
  useScheduleAcceptOrRejectAPI,
  useUpcomingAppointments,
} from '../../../../Utils/apiAppointmentsMethods';
import {useEffect, useState} from 'react';
import {RescheduleRequest} from '../../../../Types/Schedule';
import RejectScheduleModal from './RejectScheduleModal';
import {colorLog} from '../../../../Utils/colorLog';
import {useAppDispatch} from '../../../../Adapter/Redux/Store/useAppDispatch';
import {rejectNewAppointment, setAppointmentId} from '../../../../Model/Appointment/appointmentSlice';
import React from 'react';
import {useTranslate} from '../../../../i18n/useTranslate';
import { lngKey } from '../../../../i18n/lngKey';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../../../Types/CommonTypes';
import { Screens } from '../../../../Adapter/Navigation/screenTypes';

const UpcomingShiftScreen = () => {
  const {wp, hp} = useResponsive();
  const dispatch = useAppDispatch();
  const {translate} = useTranslate();
  const navigation = useNavigation<NavigationProp>();
  //Redux State
  const upcomingAppointment = useAppSelector(
    state => state.AppointmentSlice.UPCOMING_APPOINTMENT,
  );
  const access_token = useAppSelector(state => state.AuthSlice.TOKEN);

  const {
    schedules: upComingAppointmentSchedule,
    pagination: paginationForUpcomingAppointment,
  } = upcomingAppointment;

  //API Call hooks
  const {
    fetchUpcomingAppointments,
    isFetchingUpcomingAppointments,
    currentPage,
  } = useUpcomingAppointments(access_token);
  const {scheduleAcceptOrReject, isAcceptingOrRejecting} =
    useScheduleAcceptOrRejectAPI(access_token);

  //UseState
  const [showRejectModal, setShowRejectModal] = useState<{
    status: boolean;
    body: RescheduleRequest;
    schedule_id: string;
  } | null>({status: false, body: {}, schedule_id: ''});
  const [isRefreshing, setIsRefreshing] = useState(false);

  //Handel the refresh
  const handelRefresh = () => {
    setIsRefreshing(true);
    fetchUpcomingAppointments({page: 1, limit: 5});
  };

  //Handel the refresh state change
  useEffect(() => {
    if (!isFetchingUpcomingAppointments && isRefreshing) {
      setIsRefreshing(false);
    }
  }, [isFetchingUpcomingAppointments, isRefreshing]);

  return (
    <>
      <Defaultbackground>
        <StatusBar backgroundColor="white" barStyle="dark-content" />
        {/* <BlankSpace height={hp(2)} /> */}
        <CommonHeader
          title={translate(lngKey.UpcommingShiftList)}
          isBack
          mainContainerStyle={{top: 0, paddingHorizontal: 0}}
        />
        <BlankSpace height={hp(1)} />

        <View style={{flex: 1, width: '100%'}}>
          <CustomPaginatedFlatList
            data={upComingAppointmentSchedule}
            renderItem={({item}: {item: Schedule}) => (
              <View style={{alignItems: 'center', width: '100%'}}>
                <UpcomingSiftCard
                onPress={() => {
                  dispatch(setAppointmentId(item.id));
                  navigation.navigate(Screens.PatientDetails);
                }}
                  cardWidth={wp(90)}
                  item={item}
                  setShowCancelModal={val => setShowRejectModal(val)}
                />
                <BlankSpace height={hp(1.5)} />
              </View>
            )}
            isLoading={isFetchingUpcomingAppointments && !isRefreshing}
            isRefreshing={isRefreshing}
            onRefresh={handelRefresh}
            onEndReached={() => {
              if (isFetchingUpcomingAppointments) return;
              if (currentPage > paginationForUpcomingAppointment.total_pages) {
                return;
              }
              fetchUpcomingAppointments({page: currentPage + 1, limit: 5});
            }}
          />
        </View>
      </Defaultbackground>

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
                setShowRejectModal({status: false, body: {}, schedule_id: ''});
                dispatch(rejectNewAppointment(showRejectModal.schedule_id));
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

export default UpcomingShiftScreen;

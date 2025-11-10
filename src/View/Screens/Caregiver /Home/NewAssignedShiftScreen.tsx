import {
  FlatList,
  Keyboard,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useResponsive } from '../../../../Controller/Styles/useResponsive';
import { BlankSpace } from '../../../Components/BlankSpace';
import AppointmentCard from '../../../Components/Caregiver/AssignshiftCard';
import CommonHeader from '../../../Components/CommonHeader';
import Defaultbackground from '../../../Components/Defaultbackground';
import RBSheetWrapper from '../../../../Adapter/BottomSheet/RBSheetWraper';
import { useEffect, useState } from 'react';
import { CustomImage } from '../../../Components/CustomImage';
import { images } from '../../../../Utils/ImagePath';
import { CustomText } from '../../../Components/CustomText';
import { FontsVariant } from '../../../../Utils/fontsVariant';
import { textSize } from '../../../../Utils/textSize';
import { Colors } from 'react-native/Libraries/NewAppScreen';
import { Button, ButtonVariant } from '../../../Components/Button';
import { SizeType, useSize } from '../../../../Utils/useSize';
import { CustomPaginatedFlatList } from '../../../Components/CustomPaginatedFlatList';
import { useAppSelector } from '../../../../Adapter/Redux/Store/useAppSelector';
import {
  usePendingAppointments,
  useScheduleAcceptOrRejectAPI,
} from '../../../../Utils/apiAppointmentsMethods';
import React from 'react';
import { Schedule } from '../../../../Types/AppointmentSchedule';
import ConfirmScheduleModal from './ConfirmScheduleModal';
import { RescheduleRequest } from '../../../../Types/Schedule';
import {
  filterNewAppointment,
  rejectNewAppointment,
  setAppointmentId,
} from '../../../../Model/Appointment/appointmentSlice';
import { colorLog } from '../../../../Utils/colorLog';
import { useAppDispatch } from '../../../../Adapter/Redux/Store/useAppDispatch';
import RejectScheduleModal from './RejectScheduleModal';
import { useTranslate } from '../../../../i18n/useTranslate';
import { lngKey } from '../../../../i18n/lngKey';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../../../Types/CommonTypes';
import { Screens } from '../../../../Adapter/Navigation/screenTypes';

const NewAssignedShiftScreen = () => {
  const { wp, hp } = useResponsive();
  const { getSize } = useSize();
  const dispatch = useAppDispatch();
  const { translate } = useTranslate();
  const navigation = useNavigation<NavigationProp>();
  //Redux State
  const access_token = useAppSelector(state => state.AuthSlice.TOKEN);
  const pendingAppointment = useAppSelector(
    state => state.AppointmentSlice.NEW_APPOINTMENT,
  );

  const {
    schedules: pendingAppointmentSchedule,
    pagination: paginationForPendingAppointment,
  } = pendingAppointment;

  //API Call hooks
  const { fetchPendingAppointments, isFetchingPendingAppointments, currentPage } =
    usePendingAppointments(access_token);
  const { scheduleAcceptOrReject, isAcceptingOrRejecting } =
    useScheduleAcceptOrRejectAPI(access_token);

  //UseState
  const defaultRescheduleRequest: RescheduleRequest = {
    start_date: '',
    end_date: '',
    schedule_days: {},
    schedule_status: '',
    reason: '',
  };
  const [showRejectModal, setShowRejectModal] = useState<{
    status: boolean;
    body: RescheduleRequest;
    schedule_id: string;
  } | null>({ status: false, body: defaultRescheduleRequest, schedule_id: '' });
  const [modalVisible, setModalVisible] = useState<{
    status: boolean;
    body: RescheduleRequest;
    schedule_id: string;
  } | null>({ status: false, body: defaultRescheduleRequest, schedule_id: '' });
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handelRefresh = () => {
    setIsRefreshing(true);
    fetchPendingAppointments({ page: 1, limit: 5 });
  };

  useEffect(() => {
    if (isRefreshing && !isFetchingPendingAppointments) {
      setIsRefreshing(false);
    }
  }, [isFetchingPendingAppointments, isRefreshing]);

  return (
    <>
      <Defaultbackground isFullWidthEnabled>
        <StatusBar backgroundColor="white" barStyle="dark-content" />
        <BlankSpace height={hp(2)} />
        <CommonHeader
          title={translate(lngKey.NewAssignedShiftListing)}
          isBack
          mainContainerStyle={{ top: 0 }}
        />
        <BlankSpace height={hp(2)} />
        <View style={{ flex: 1, width: '100%' }}>
          <CustomPaginatedFlatList
            data={pendingAppointmentSchedule}
            renderItem={({ item }: { item: Schedule }) => (
              <View style={{ alignItems: 'center', width: '100%' }}>
                <AppointmentCard
                  onPress={() => {
                    dispatch(setAppointmentId(item.id));
                    navigation.navigate(Screens.PatientDetails);
                  }}
                  item={item}
                  cardWidth={wp(90)}
                  setShowConfirmModal={val => setModalVisible(val)}
                  setShowRejectModal={val => setShowRejectModal(val)}
                />
                <BlankSpace height={hp(1.5)} />
              </View>
            )}
            isLoading={isFetchingPendingAppointments && !isRefreshing}
            isRefreshing={isRefreshing}
            onRefresh={handelRefresh}
            onEndReached={() => {
              if (isFetchingPendingAppointments) return;
              if (currentPage > paginationForPendingAppointment.total_pages) {
                return;
              }
              fetchPendingAppointments({ page: currentPage + 1, limit: 5 });
            }}
          />
        </View>
      </Defaultbackground>

      <ConfirmScheduleModal
        visible={modalVisible?.status ?? false}
        onClose={() =>
          setModalVisible({
            status: false,
            body: defaultRescheduleRequest,
            schedule_id: '',
          })
        }
        onConfirm={() => {
          if (modalVisible && modalVisible.schedule_id && modalVisible.body) {
            scheduleAcceptOrReject({
              scheduleId: modalVisible.schedule_id,
              body: modalVisible.body,
            })
              .then(res => {
                colorLog.green(res);
                setModalVisible({
                  status: false,
                  body: defaultRescheduleRequest,
                  schedule_id: '',
                });
                dispatch(filterNewAppointment(modalVisible.schedule_id));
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
          setShowRejectModal({
            status: false,
            body: defaultRescheduleRequest,
            schedule_id: '',
          });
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
                setShowRejectModal({
                  status: false,
                  body: defaultRescheduleRequest,
                  schedule_id: '',
                });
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

export default NewAssignedShiftScreen;

import {
  FlatList,
  Keyboard,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useResponsive} from '../../../../Controller/Styles/useResponsive';
import {BlankSpace} from '../../../Components/BlankSpace';
import AppointmentCard from '../../../Components/Caregiver/AssignshiftCard';
import CommonHeader from '../../../Components/CommonHeader';
import Defaultbackground from '../../../Components/Defaultbackground';
import RBSheetWrapper from '../../../../Adapter/BottomSheet/RBSheetWraper';
import {useEffect, useState} from 'react';
import {CustomImage} from '../../../Components/CustomImage';
import {images} from '../../../../Utils/ImagePath';
import {CustomText} from '../../../Components/CustomText';
import {FontsVariant} from '../../../../Utils/fontsVariant';
import {textSize} from '../../../../Utils/textSize';
import {Colors} from 'react-native/Libraries/NewAppScreen';
import {Button, ButtonVariant} from '../../../Components/Button';
import {SizeType, useSize} from '../../../../Utils/useSize';
import {CustomPaginatedFlatList} from '../../../Components/CustomPaginatedFlatList';
import {useAppSelector} from '../../../../Adapter/Redux/Store/useAppSelector';
import {
  useOpenAppointments,
  usePendingAppointments,
  useScheduleAcceptOrRejectAPI,
} from '../../../../Utils/apiAppointmentsMethods';
import React from 'react';
import {Schedule} from '../../../../Types/AppointmentSchedule';
import ConfirmScheduleModal from './ConfirmScheduleModal';
import {RescheduleRequest} from '../../../../Types/Schedule';
import {
  filterNewAppointment,
  filterOpenAppointment,
  rejectNewAppointment,
  rejectOpenAppointment,
  setAppointmentId,
} from '../../../../Model/Appointment/appointmentSlice';
import {colorLog} from '../../../../Utils/colorLog';
import {useAppDispatch} from '../../../../Adapter/Redux/Store/useAppDispatch';
import RejectScheduleModal from './RejectScheduleModal';
import {useNavigation} from '@react-navigation/native';
import {NavigationProp} from '../../../../Types/CommonTypes';
import {Screens} from '../../../../Adapter/Navigation/screenTypes';
import {useTranslate} from '../../../../i18n/useTranslate';
import {lngKey} from '../../../../i18n/lngKey';

export const OpenShiftScreen = () => {
  const {wp, hp} = useResponsive();
  const {getSize} = useSize();
  const dispatch = useAppDispatch();
  const {translate} = useTranslate();
  const navigation = useNavigation<NavigationProp>();

  //Redux State
  const access_token = useAppSelector(state => state.AuthSlice.TOKEN);
  const openAppointment = useAppSelector(
    state => state.AppointmentSlice.OPEN_APPOINTMENT,
  );

  const {
    schedules: openAppointmentSchedule,
    pagination: paginationForOpenAppointment,
  } = openAppointment;

  //API Call hooks
  const {fetchOpenAppointments, isFetchingOpenAppointments, currentPage} =
    useOpenAppointments(access_token);
  const {scheduleAcceptOrReject, isAcceptingOrRejecting} =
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
  } | null>({status: false, body: defaultRescheduleRequest, schedule_id: ''});
  const [modalVisible, setModalVisible] = useState<{
    status: boolean;
    body: RescheduleRequest;
    schedule_id: string;
  } | null>({status: false, body: defaultRescheduleRequest, schedule_id: ''});
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handelRefresh = () => {
    setIsRefreshing(true);
    fetchOpenAppointments({page: 1, limit: 5});
  };

  useEffect(() => {
    if (isRefreshing && !isFetchingOpenAppointments) {
      setIsRefreshing(false);
    }
  }, [isFetchingOpenAppointments, isRefreshing]);

  return (
    <>
      <Defaultbackground isFullWidthEnabled>
        <StatusBar backgroundColor="white" barStyle="dark-content" />
        <BlankSpace height={hp(2)} />
        <CommonHeader
          title={translate(lngKey.OpenShiftListing)}
          isBack
          mainContainerStyle={{top: 0}}
        />
        <BlankSpace height={hp(2)} />
        <View style={{flex: 1, width: '100%'}}>
          <CustomPaginatedFlatList
            data={openAppointmentSchedule}
            renderItem={({item}: {item: Schedule}) => (
              <View style={{alignItems: 'center', width: '100%'}}>
                <AppointmentCard
                  hideWaiting
                  onPress={() => {
                    dispatch(setAppointmentId(item?.id));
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
            isLoading={isFetchingOpenAppointments && !isRefreshing}
            isRefreshing={isRefreshing}
            onRefresh={handelRefresh}
            onEndReached={() => {
              if (isFetchingOpenAppointments) return;
              if (currentPage > paginationForOpenAppointment?.total_pages) {
                return;
              }
              fetchOpenAppointments({page: currentPage + 1, limit: 5});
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

                // dispatch(filterNewAppointment(modalVisible.schedule_id));
                dispatch(filterOpenAppointment(modalVisible.schedule_id));

                setModalVisible({
                  status: false,
                  body: defaultRescheduleRequest,
                  schedule_id: '',
                });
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
              body: {...showRejectModal.body, reason: reason},
            })
              .then(res => {
                colorLog.green(res);

                // dispatch(rejectNewAppointment(showRejectModal.schedule_id));
                dispatch(rejectOpenAppointment(showRejectModal.schedule_id));

                setShowRejectModal({
                  status: false,
                  body: defaultRescheduleRequest,
                  schedule_id: '',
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

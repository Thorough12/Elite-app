import { Keyboard, StyleSheet, TouchableOpacity, View } from 'react-native';
import React, { useState } from 'react';
import { getOrientationValue, useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { useSize } from '../../../Utils/useSize';
import CommonHeader from '../../Components/CommonHeader';
import { textSize } from '../../../Utils/textSize';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { CustomText } from '../../Components/CustomText';
import Ongoing from './Ongoing';
import Past from './Past';
import { BlankSpace } from '../../Components/BlankSpace';
import { useSafeArea } from '../../../Adapter/SafeAreaView/useSafeArea';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ColorName } from '../../../Model/Color/ColorName';
import RejectScheduleModal from '../Caregiver /Home/RejectScheduleModal';
import { RescheduleRequest } from '../../../Types/Schedule';
import { useScheduleAcceptOrRejectAPI } from '../../../Utils/apiAppointmentsMethods';
import { useAppSelector } from '../../../Adapter/Redux/Store/useAppSelector';
import { colorLog } from '../../../Utils/colorLog';
import { useAppDispatch } from '../../../Adapter/Redux/Store/useAppDispatch';
import {
  rejectNewAppointment,
  rejectOpenAppointment,
  rejectUpcomingAppointment,
} from '../../../Model/Appointment/appointmentSlice';
import { convertToScheduleDaysMap } from '../../../Utils/utilsMethods';
import { RescheduleCard } from '../../Components/Caregiver/RescheduleCard';
import { useTranslate } from '../../../i18n/useTranslate';
import { lngKey } from '../../../i18n/lngKey';
import { getResponsiveValue } from '../../../Controller/Styles/useResponsive';
import { WWAnimatedView } from '../../Components/atoms';

const History = () => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { getSize } = useSize();
  const { translate } = useTranslate();
  const { hasNotch } = useSafeArea();
  const insets = useSafeAreaInsets();
  const [selectedTab, setselectedTab] = useState<'upComing' | 'Past'>(
    'upComing',
  );
  const [showRejectModal, setShowRejectModal] = useState<{
    status: boolean;
    body: RescheduleRequest;
    schedule_id: string;
  } | null>({ status: false, body: {}, schedule_id: '' });
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const access_token = useAppSelector(state => state.AuthSlice.TOKEN);
  const { scheduleAcceptOrReject, isAcceptingOrRejecting } =
    useScheduleAcceptOrRejectAPI(access_token);
  const dispatch = useAppDispatch();
  const [scheduleId, setScheduleId] = useState('');

  const styles = StyleSheet.create({
    tabContainer: {
      marginTop: hp(1),
      flexDirection: 'row',
      backgroundColor: '#F4EEFD',
      borderColor: Colors.secondary_043,
      borderRadius: wp(8),
      paddingVertical: hp(0.8),
      // alignSelf: 'center',
      // width: wp(90),
      marginHorizontal: wp(4),
      borderWidth: wp(0.4),
      elevation: 5,
      //   shadowColor: Colors.default_001,
    },
    tabButton: {
      flex: 1,
      paddingVertical: getOrientationValue(wp(3.5), hp(3.5)),
      borderRadius: wp(7),
      alignItems: 'center',
      justifyContent: 'center',
    },
    activeTabButton: {
      backgroundColor: '#a879ee',
      width: wp(20),
      // marginLeft: wp(2),
      // marginRight: wp(2),
      marginHorizontal: getOrientationValue(wp(2), hp(2)),
      borderRadius: getOrientationValue(wp(7), hp(7)),
      // alignSelf: 'center',
    },
    tabText: {
      color: Colors.default_001,
      fontSize: getResponsiveValue(textSize.small_4x, textSize.small_4x, textSize.medium_5x, textSize.medium_5x),
      fontFamily: FontsVariant.FigtreeSemiBold,
    },
    activeTabText: {
      color: 'white',
    },
    contentContainer: {
      paddingHorizontal: wp(5),
      flex: 1,
      //   marginTop: hp(5),
    },
  });

  const handleTabPress = (tabName: 'upComing' | 'Past') => {
    setselectedTab(tabName);
  };

  const renderTopTab = () => {
    return (
      <WWAnimatedView type="zoomIn" duration={300} delay={200}>
        <View style={styles.tabContainer}>
          <TouchableOpacity
            onPress={() => handleTabPress('upComing')}
            style={[
              styles.tabButton,
              selectedTab === 'upComing' && styles.activeTabButton,
            ]}>
            <WWAnimatedView key={`upcoming-${selectedTab === 'upComing'}`} type={selectedTab === 'upComing' ? 'zoomIn' : 'fadeIn'} duration={200}>
              <CustomText
                text={translate(lngKey.Upcomming)}
                fontSize={textSize.small_3x}
                style={[
                  styles.tabText,
                  selectedTab === 'upComing' && styles.activeTabText,
                ]}
              />
            </WWAnimatedView>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleTabPress('Past')}
            style={[
              styles.tabButton,
              selectedTab === 'Past' && styles.activeTabButton,
            ]}>
            <WWAnimatedView key={`past-${selectedTab === 'Past'}`} type={selectedTab === 'Past' ? 'zoomIn' : 'fadeIn'} duration={200}>
              <CustomText
                text={translate(lngKey.Past)}
                fontSize={textSize.small_3x}
                style={[
                  styles.tabText,
                  selectedTab === 'Past' && styles.activeTabText,
                ]}
              />
            </WWAnimatedView>
          </TouchableOpacity>
        </View>
      </WWAnimatedView>
    );
  };

  const renderContent = () => {
    switch (selectedTab) {
      case 'upComing':
        return (
          <Ongoing
            onCancel={(item: any) => onCancelItem(item)}
            onReschedule={(item: any) => onRescheduleItem(item)}
          />
        );
      case 'Past':
        return (
          <Past />
        );
      default:
        return null;
    }
  };

  // for calcel the item
  const onCancelItem = (item: any) => {
    setShowRejectModal({
      status: true,
      body: {
        start_date: item?.start_date,
        end_date: item?.end_date,
        schedule_days: convertToScheduleDaysMap(item?.schedule_days),
        schedule_status: 'Reject',
      },
      schedule_id: item?.id,
    });
  };

  // for reschedule the data
  const onRescheduleItem = (item: any) => {
    setScheduleId(item?.id);
    setShowRescheduleModal(true);
  };

  // for rendering the cancel modal
  const renderCancelModal = () => {
    return (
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
    );
  };
  const renderHeader = () => {
    return (
      <>
        <WWAnimatedView type="zoomIn" duration={400} delay={100}>
          <CommonHeader
            title={translate(lngKey.AppointmentHistory)}
            isBack={true}
          />
        </WWAnimatedView>
      </>
    );
  };

  return (
    <View
      style={{
        flex: 1,
        paddingTop: hasNotch() ? insets.top / 2 : 0,
        backgroundColor: Colors?.[ColorName.secondary_001],
      }}>
      {renderHeader()}
      <BlankSpace height={hp(1)} />
      {renderTopTab()}
      <View style={styles.contentContainer}>{renderContent()}</View>
      {renderCancelModal()}
      <RescheduleCard
        scheduleId={scheduleId}
        visible={showRescheduleModal}
        onClose={() => setShowRescheduleModal(false)}
      />
    </View>
  );
};

export default History;

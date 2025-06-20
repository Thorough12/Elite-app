import { FlatList, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import { useResponsive } from '../../../../Controller/Styles/useResponsive';
import { BlankSpace } from '../../../Components/BlankSpace';
import AppointmentCard from '../../../Components/Caregiver/AssignshiftCard';
import CommonHeader from '../../../Components/CommonHeader';
import Defaultbackground from '../../../Components/Defaultbackground';
import RBSheetWrapper from '../../../../Adapter/BottomSheet/RBSheetWraper';
import { useState } from 'react';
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
import { usePendingAppointments } from '../../../../Utils/apiCommonMethods';
import React from 'react';
import { Schedule } from '../../../../Types/AppointmentSchedule';
import ConfirmScheduleModal from './ConfirmScheduleModal';

const NewAssignedShiftScreen = () => {
  const { wp, hp } = useResponsive();
  const { getSize } = useSize();
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const access_token = useAppSelector((state) => state.AuthSlice.TOKEN);
  const pendingAppointment = useAppSelector((state) => state.AppointmentSlice.NEW_APPOINTMENT);
  const { fetchPendingAppointments, isFetchingPendingAppointments, currentPage } = usePendingAppointments(access_token);

  console.log('currentPage', pendingAppointment);
  return (
    <>
      <Defaultbackground>
        <StatusBar backgroundColor="white" barStyle="dark-content" />
        <BlankSpace height={hp(2)} />
        <CommonHeader
          title={'New Assigned Shift Listing'}
          isBack
          mainContainerStyle={{ top: 0 }}
        />
        <BlankSpace height={hp(2)} />
        <CustomPaginatedFlatList
          data={pendingAppointment}
          renderItem={({ item }: { item: Schedule }) => (
            <>
              <AppointmentCard
                item={item}
                cardWidth={wp(90)}
                setShowConfirmModal={(val) => setModalVisible(val)}
              />
              <BlankSpace height={hp(1.5)} />
            </>
          )}
          isLoading={isFetchingPendingAppointments}
          onRefresh={() => fetchPendingAppointments({ page: 1, limit: 5 })}
          onEndReached={() => fetchPendingAppointments({ page: currentPage + 1, limit: 5 })}
        />
      </Defaultbackground>
      <ConfirmScheduleModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onConfirm={() => {
          // handle confirm action
          setModalVisible(false);
        }}
      />
    </>
  );
};

export default NewAssignedShiftScreen;

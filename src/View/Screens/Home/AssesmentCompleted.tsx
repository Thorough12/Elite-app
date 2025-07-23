import { StyleSheet, View } from 'react-native';
import React, { useEffect, useState } from 'react';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { useSize } from '../../../Utils/useSize';
import { BlankSpace } from '../../Components/BlankSpace';
import AssesmentComp from '../../Components/AssesmentComp';
import { CustomPaginatedFlatList } from '../../Components/CustomPaginatedFlatList';
import { useAppSelector } from '../../../Adapter/Redux/Store/useAppSelector';
import { Schedule } from '../../../Types/AppointmentSchedule';
import { useCompleteAppointments } from '../../../Utils/apiAppointmentsMethods';

const AssesmentCompleted = () => {
  const { hp } = useResponsive();
  const Colors = useColor();
  const { getSize } = useSize();

  //Redux State
  const completedAppointment = useAppSelector((state) => state.AppointmentSlice.COMPLETED_APPOINTMENT);
  const access_token = useAppSelector((state) => state.AuthSlice.TOKEN);

  const { schedules: completedAppointmentSchedule, pagination: paginationForCompletedAppointment } = completedAppointment

  //API Call hooks
  const { fetchCompleteAppointments, isFetchingCompleteAppointments, currentPage } = useCompleteAppointments(access_token);
  const [isRefreshing, setIsRefreshing] = useState(false);

  //Call the api at the initial
  useEffect(() => {
    fetchCompleteAppointments({ page: 1, limit: 5 })
  }, [])

  //Handle the refresh
  const handleRefresh = () => {
    setIsRefreshing(true)
    fetchCompleteAppointments({ page: 1, limit: 5 })
  }

  //Handle the refresh state change
  // useEffect(() => {
  //   if (!isFetchingCompleteAppointments && isRefreshing) {
  //     setIsRefreshing(false);
  //   }
  // }, [isFetchingCompleteAppointments, isRefreshing]);

  return (
    <View style={{ flex: 1, width: '100%', height: '100%' }}>
      <CustomPaginatedFlatList
        data={[1,2,3]}
        renderItem={({ item }: { item: Schedule }) => (
          <View style={{ alignItems: 'center', width: '100%' }}>
            <AssesmentComp title={'Fall Risk Assessment'}/>
            <BlankSpace height={hp(1)} />
          </View>
        )}
        // isLoading={isFetchingCompleteAppointments && !isRefreshing}
        // isRefreshing={isRefreshing}
        // onRefresh={handleRefresh}
        // onEndReached={() => {
        //   if (isFetchingCompleteAppointments) return;
        //   if (currentPage > paginationForCompletedAppointment.total_pages) {
        //     return;
        //   }
        //   fetchCompleteAppointments({ page: currentPage + 1, limit: 5 })
        // }}
      />
    </View>
  );
};

export default AssesmentCompleted;

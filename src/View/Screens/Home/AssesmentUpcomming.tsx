import { ScrollView, StyleSheet, Text, View } from 'react-native';
import React, { useEffect, useState } from 'react';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { useSize } from '../../../Utils/useSize';
import { BlankSpace } from '../../Components/BlankSpace';
import AssesmentComp from '../../Components/AssesmentComp';
import { CustomPaginatedFlatList } from '../../Components/CustomPaginatedFlatList';
import { useAppDispatch } from '../../../Adapter/Redux/Store/useAppDispatch';
import { useAppSelector } from '../../../Adapter/Redux/Store/useAppSelector';
import { useUpcomingAppointments } from '../../../Utils/apiAppointmentsMethods';
import { Schedule } from '../../../Types/AppointmentSchedule';

const AssesmentUpcomming = () => {
  const { hp } = useResponsive();


  //Redux State
  const upcomingAppointment = useAppSelector((state) => state.AppointmentSlice.UPCOMING_APPOINTMENT);
  const access_token = useAppSelector((state) => state.AuthSlice.TOKEN);


  const { schedules: upComingAppointmentSchedule, pagination: paginationForUpcomingAppointment } = upcomingAppointment


  //API Call hooks
  const { fetchUpcomingAppointments, isFetchingUpcomingAppointments, currentPage } = useUpcomingAppointments(access_token);
  const [isRefreshing, setIsRefreshing] = useState(false);

  //Call the api at the initial
  useEffect(() => {
    fetchUpcomingAppointments({ page: 1, limit: 5 })
  }, [])

  //Handel the refresh
  const handelRefresh = () => {
    setIsRefreshing(true)
    fetchUpcomingAppointments({ page: 1, limit: 5 })
  }

  //Handel the refresh state change
  // useEffect(() => {
  //   if (!isFetchingUpcomingAppointments && isRefreshing) {
  //     setIsRefreshing(false);
  //   }
  // }, [isFetchingUpcomingAppointments, isRefreshing]);

  console.log('upcomingAppointment', upcomingAppointment)
  return (
    <View style={{ flex: 1, width: '100%', height: '100%' }}>
      <CustomPaginatedFlatList
        data={[1,2]}
        renderItem={({ item }: { item: Schedule }) => (
          <View style={{ alignItems: 'center', width: '100%' }}>
            <AssesmentComp title={'Fall Risk Assessment'}/>
            <BlankSpace height={hp(1)} />
          </View>
        )}
        // isLoading={isFetchingUpcomingAppointments && !isRefreshing}
        // isRefreshing={isRefreshing}
        // onRefresh={handelRefresh}
        // onEndReached={() => {
        //   if (isFetchingUpcomingAppointments) return;
        //   if (currentPage > paginationForUpcomingAppointment.total_pages) {
        //     return;
        //   }
        //   fetchUpcomingAppointments({ page: currentPage + 1, limit: 5 })
        // }}
      />
    </View>

  );
};

export default AssesmentUpcomming;

import {ScrollView, StyleSheet, Text, View} from 'react-native';
import React, {useEffect, useState} from 'react';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {useColor} from '../../../Model/Color/useColor';
import {useSize} from '../../../Utils/useSize';
import {BlankSpace} from '../../Components/BlankSpace';
import AssesmentComp from '../../Components/AssesmentComp';
import {useOngoingAppointments} from '../../../Utils/apiAppointmentsMethods';
import {useAppSelector} from '../../../Adapter/Redux/Store/useAppSelector';
import {CustomPaginatedFlatList} from '../../Components/CustomPaginatedFlatList';
import {Schedule} from '../../../Types/AppointmentSchedule';
import {useTranslate} from '../../../i18n/useTranslate';
import {lngKey} from '../../../i18n/lngKey';

const AssesmentOngoing = () => {
  const {hp} = useResponsive();
  const {translate} = useTranslate();

  //Redux State
  const ongoingAppointment = useAppSelector(
    state => state.AppointmentSlice.ONGOING_APPOINTMENT,
  );
  const access_token = useAppSelector(state => state.AuthSlice.TOKEN);

  const {
    schedules: ongoingAppointmentSchedule,
    pagination: paginationForOngoingAppointment,
  } = ongoingAppointment;

  //API Call hooks
  const {fetchOngoingAppointments, isFetchingOngoingAppointments, currentPage} =
    useOngoingAppointments(access_token);
  const [isRefreshing, setIsRefreshing] = useState(false);

  //Call the api at the initial
  useEffect(() => {
    fetchOngoingAppointments({page: 1, limit: 5});
  }, []);

  //Handel the refresh
  const handelRefresh = () => {
    setIsRefreshing(true);
    fetchOngoingAppointments({page: 1, limit: 5});
  };

  //Handel the refresh state change
  // useEffect(() => {
  //   if (!isFetchingOngoingAppointments && isRefreshing) {
  //     setIsRefreshing(false);
  //   }
  // }, [isFetchingOngoingAppointments, isRefreshing]);

  return (
    <View style={{flex: 1, width: '100%', height: '100%'}}>
      <CustomPaginatedFlatList
        data={[1, 2, 3]}
        renderItem={({item}: {item: Schedule}) => (
          <View style={{alignItems: 'center', width: '100%'}}>
            <AssesmentComp title={translate(lngKey.FallRiskAssessment)} />
            <BlankSpace height={hp(1.5)} />
          </View>
        )}
        // isLoading={isFetchingOngoingAppointments && !isRefreshing}
        // isRefreshing={isRefreshing}
        // onRefresh={handelRefresh}
        // onEndReached={() => {
        //   if (isFetchingOngoingAppointments) return;
        //   if (currentPage > paginationForOngoingAppointment.total_pages) {
        //     return;
        //   }
        //   fetchOngoingAppointments({ page: currentPage + 1, limit: 5 })
        // }}
      />
    </View>
  );
};

export default AssesmentOngoing;

import { View } from 'react-native';
import React, { useEffect, useState } from 'react';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { useUpcomingAssessmentList } from '../../../Utils/apiComplainsForm';
import { useAppSelector } from '../../../Adapter/Redux/Store/useAppSelector';
import { BlankSpace } from '../../Components/BlankSpace';
import AssesmentComp from '../../Components/AssesmentComp';
import { CustomPaginatedFlatList } from '../../Components/CustomPaginatedFlatList';
import { Schedule } from '../../../Types/AppointmentSchedule';
import { AssessmentItem } from '../../../Types/NotificationType';
import { useTranslate } from '../../../i18n/useTranslate';
import { WWAnimatedView } from '../../Components/atoms';

const AssesmentUpcomming = () => {
  const { hp } = useResponsive();
  const { translate } = useTranslate();
  const access_token = useAppSelector(state => state.AuthSlice.TOKEN);
  const upcomingAppointment = useAppSelector(
    state => state.NotificationSlice.UPCOMING_ASSESSMENT_LIST,
  );

  const { fetchUpcomingAssessments, isFetchingAssessmentList } =
    useUpcomingAssessmentList(access_token);

  const [isRefreshing, setIsRefreshing] = useState(false);

  // Initial fetch
  useEffect(() => {
    fetchUpcomingAssessments();
  }, []);

  // Handle pull-to-refresh
  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchUpcomingAssessments();
  };

  useEffect(() => {
    if (!isFetchingAssessmentList && isRefreshing) {
      setIsRefreshing(false);
    }
  }, [isFetchingAssessmentList, isRefreshing]);

  return (
    <View style={{ flex: 1, width: '100%', height: '100%' }}>
      <CustomPaginatedFlatList
        data={upcomingAppointment || []}
        contentContainerStyle={{ paddingBottom: hp(45) }}
        renderItem={({ item, index }: { item: AssessmentItem, index: number }) => (
          <WWAnimatedView key={index} type="slideScale" duration={200} delay={index * 50}>
            <View style={{ alignItems: 'center', width: '100%' }}>
              <AssesmentComp
                title={item.title}
                date={item?.date}
                time={item?.date}
              />
              <BlankSpace height={hp(1)} />
            </View>
          </WWAnimatedView>
        )}
        isLoading={isFetchingAssessmentList && !isRefreshing}
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
      />
    </View>
  );
};

export default AssesmentUpcomming;

import { StyleSheet, View } from 'react-native';
import React, { useEffect, useState } from 'react';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { useSize } from '../../../Utils/useSize';
import { BlankSpace } from '../../Components/BlankSpace';
import AssesmentComp from '../../Components/AssesmentComp';
import { CustomPaginatedFlatList } from '../../Components/CustomPaginatedFlatList';
import { useAppSelector } from '../../../Adapter/Redux/Store/useAppSelector';
import { useComplainsListGet } from '../../../Utils/apiComplainsForm';
import { Screens } from '../../../Adapter/Navigation/screenTypes';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../../Types/types';
import { useAppDispatch } from '../../../Adapter/Redux/Store/useAppDispatch';
import { setTheFormDetails } from '../../../Model/Notification/notificationSlice';
import { useTranslate } from '../../../i18n/useTranslate';
import { WWAnimatedView } from '../../Components/atoms';

const AssesmentCompleted = () => {
  const { hp } = useResponsive();
  const Colors = useColor();
  const { translate } = useTranslate();
  const { getSize } = useSize();
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();

  // Redux State
  const completedAppointment = useAppSelector(
    state => state.NotificationSlice.COMPLIANCE_FORM_LIST,
  );
  const access_token = useAppSelector(state => state.AuthSlice.TOKEN);
  const userDetails = useAppSelector(state => state.AuthSlice.USER);

  const {
    form_submission: completedAppointmentSchedule,
    pagination: paginationForCompletedAppointment,
  } = completedAppointment;

  const {
    fetchComplainsList: fetchCompleteAppointments,
    isFetchingComplainsList: isFetchingCompleteAppointments,
    currentPage,
  } = useComplainsListGet(access_token, userDetails?.id);

  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    fetchCompleteAppointments({ page: 1, limit: 5 });
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchCompleteAppointments({ page: 1, limit: 5 });
  };

  useEffect(() => {
    if (!isFetchingCompleteAppointments && isRefreshing) {
      setIsRefreshing(false);
    }
  }, [isFetchingCompleteAppointments, isRefreshing]);

  const handleLoadMore = () => {
    if (isFetchingCompleteAppointments) return;
    if (currentPage < paginationForCompletedAppointment.total_pages) {
      fetchCompleteAppointments({ page: currentPage + 1, limit: 5 });
    }
  };

  const onAssessmentDetails = (item: any) => {
    dispatch(setTheFormDetails(item));
    navigation.navigate(Screens.ComplianceFormDetails);
  };

  return (
    <View style={{ flex: 1, width: '100%', height: '100%' }}>
      <CustomPaginatedFlatList
        data={(completedAppointmentSchedule || []).filter(
          (item: any) =>
            item?.is_agreed === true &&
            typeof item?.sign_url === 'string' &&
            item.sign_url.trim().length > 0,
        )}
        renderItem={({ item, index }) => (
          <WWAnimatedView key={index} type="slideScale" duration={200} delay={index * 50}>
            <View style={{ alignItems: 'center', width: '100%' }}>
              <AssesmentComp
                title={item?.form_title}
                date={item?.created_at}
                time={item?.created_at}
                onViewDetails={() => onAssessmentDetails(item)}
              />
              <BlankSpace height={hp(1)} />
            </View>
          </WWAnimatedView>
        )}
        isLoading={isFetchingCompleteAppointments && !isRefreshing}
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
        onEndReached={handleLoadMore}
        keyExtractor={(item, index) =>
          item?.form_filled_data_id?.toString?.() || index.toString()
        }
      />
    </View>
  );
};

export default AssesmentCompleted;

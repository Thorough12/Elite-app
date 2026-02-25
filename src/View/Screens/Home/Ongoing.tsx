import {
  View,
} from 'react-native';
import React, { PropsWithChildren, useCallback, useEffect, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { useSize } from '../../../Utils/useSize';
import { useAppSelector } from '../../../Adapter/Redux/Store/useAppSelector';
import { useUpcomingAppointments } from '../../../Utils/apiAppointmentsMethods';
import { NavigationProp } from '../../../Types/types';
import { useAppDispatch } from '../../../Adapter/Redux/Store/useAppDispatch';
import { setAppointmentId } from '../../../Model/Appointment/appointmentSlice';
import { Screens } from '../../../Adapter/Navigation/screenTypes';
import { BlankSpace } from '../../Components/BlankSpace';
import { CustomPaginatedFlatList } from '../../Components/CustomPaginatedFlatList';
import { OngoingComp } from '../../Components/OngoingComp';
import { WWAnimatedView } from '../../Components/atoms';

type CareGiverServiceHistory = {
  islocation?: boolean;
  onCancel?: (item: any) => void;
  onReschedule?: (item: any) => void;
};

const PAGE_LIMIT = 5;

const Ongoing: React.FC<PropsWithChildren<CareGiverServiceHistory>> = ({ islocation, onCancel, onReschedule }) => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { getSize } = useSize();

  const access_token = useAppSelector((state) => state.AuthSlice.TOKEN);
  const { fetchUpcomingAppointments } = useUpcomingAppointments(access_token);

  const upcomingAppointment = useAppSelector((state) => state.AppointmentSlice.UPCOMING_APPOINTMENT);
  const appointments = upcomingAppointment?.schedules || [];

  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();

  // Initial fetch
  useEffect(() => {
    fetchUpcomingAppointments(
      { page: 1, limit: PAGE_LIMIT },
      {
        onSuccess: () => {
          setIsInitialLoading(false);
        },
        onError: () => {
          setIsInitialLoading(false);
        },
      }
    );
  }, []);

  // Pull to refresh
  const handleRefresh = useCallback(() => {
    console.log('handleRefresh');
    setRefreshing(true);
    setPage(1);
    fetchUpcomingAppointments(
      { page: 1, limit: PAGE_LIMIT },
      {
        onSuccess: () => {
          setRefreshing(false);
        },
        onError: () => {
          setRefreshing(false);
        },
      }
    );
  }, []);

  // Fetch more when scrolled to bottom
  const handleLoadMore = () => {
    console.log('handleLoadMore');
    if (isLoadingMore || appointments.length % PAGE_LIMIT !== 0) return;

    const nextPage = page + 1;
    setIsLoadingMore(true);
    fetchUpcomingAppointments(
      { page: nextPage, limit: PAGE_LIMIT },
      {
        onSuccess: () => {
          setPage(nextPage);
          setIsLoadingMore(false);
        },
        onError: () => {
          setIsLoadingMore(false);
        },
      }
    );
  };

  // for on View details
  const onViewDetails = (item: any) => {
    dispatch(setAppointmentId(item.id));
    navigation.navigate(Screens.PatientDetails);
  }

  // for render the card items
  const renderCard = ({ item, index }: { item: any, index: number }) => (
    <WWAnimatedView key={item?.id || index} type="slideScale" duration={200} delay={index * 50}>
      <OngoingComp
        item={item}
        isLocation={islocation}
        onViewDetails={() => onViewDetails(item)}
        onCancel={() => onCancel && onCancel(item)}
        onReschedule={() => onReschedule && onReschedule(item)}
      />
    </WWAnimatedView>
  );

  return (
    <View style={{ flex: 1 }}>
      <BlankSpace height={hp(2)} />
      <CustomPaginatedFlatList
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: hp(45) }}
        data={appointments || []}
        renderItem={renderCard}
        isLoading={isInitialLoading}
        isRefreshing={refreshing}
        onRefresh={handleRefresh}
        onEndReached={handleLoadMore}
      />
    </View>
  );
};

export default Ongoing;

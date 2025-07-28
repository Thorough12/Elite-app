import {
  FlatList,
  RefreshControl,
  View,
} from 'react-native';
import React, { PropsWithChildren, useCallback, useEffect, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useResponsive } from '../../Controller/Styles/useResponsive';
import { useColor } from '../../Model/Color/useColor';
import { useSize } from '../../Utils/useSize';
import { BlankSpace } from './BlankSpace';
import { Screens } from '../../Adapter/Navigation/screenTypes';
import { useAppSelector } from '../../Adapter/Redux/Store/useAppSelector';
import { useUpcomingAppointments } from '../../Utils/apiAppointmentsMethods';
import { AppointmentItemCard } from './Caregiver/AppointmentCard';
import { NavigationProp } from '../../Types/types';
import { useAppDispatch } from '../../Adapter/Redux/Store/useAppDispatch';
import { setAppointmentId } from '../../Model/Appointment/appointmentSlice';

type CareGiverServiceHistory = {
  islocation?: boolean;
  onCancel?: (item: any) => void;
  onReschedule?: (item: any) => void;
};

const PAGE_LIMIT = 5;

const OngoingComp: React.FC<PropsWithChildren<CareGiverServiceHistory>> = ({ islocation, onCancel, onReschedule }) => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { getSize } = useSize();

  const access_token = useAppSelector((state) => state.AuthSlice.token);
  const { fetchUpcomingAppointments, isFetchingUpcomingAppointments } = useUpcomingAppointments(access_token);

  const upcomingAppointment = useAppSelector((state) => state.AppointmentSlice.UPCOMING_APPOINTMENT);
  const appointments = upcomingAppointment?.schedules || [];

  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();

  // Initial fetch
  useEffect(() => {
    fetchUpcomingAppointments({ page: 1, limit: PAGE_LIMIT });
  }, []);

  // Pull to refresh
  const handleRefresh = useCallback(() => {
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
  const renderCard = ({ item }: { item: any }) => (
    <AppointmentItemCard
      item={item}
      isLocation={islocation}
      onViewDetails={() => onViewDetails(item)}
      onCancel={() => onCancel && onCancel(item)}
      onReschedule={() => onReschedule && onReschedule(item)}
    />
  );


  return (
    <View>
      <BlankSpace height={hp(2)} />
      <FlatList
        data={appointments}
        keyExtractor={(item, index) => item.id || index.toString()}
        renderItem={renderCard}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ alignItems: 'center', paddingBottom: hp(10) }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.2}
      />
    </View>
  );
};

export default OngoingComp;

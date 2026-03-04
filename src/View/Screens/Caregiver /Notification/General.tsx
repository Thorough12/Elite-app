/* eslint-disable react-native/no-inline-styles */
import {
  ActivityIndicator,
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getResponsiveValue, useResponsive } from '../../../../Controller/Styles/useResponsive';
import { useColor } from '../../../../Model/Color/useColor';
import { BlankSpace } from '../../../Components/BlankSpace';
import { textSize } from '../../../../Utils/textSize';
import { FontsVariant } from '../../../../Utils/fontsVariant';
import { CustomImage } from '../../../Components/CustomImage';
import { images } from '../../../../Utils/ImagePath';
import { useAppSelector } from '../../../../Adapter/Redux/Store/useAppSelector';
import { UserType } from '../../../../Types/AuthTypes';
import { useNotification, useReadNotification } from '../../../../Utils/apiCommonMethods';
import {
  NofificationDetails,
  Notification,
} from '../../../../Types/NotificationType';
import NotificationScreenSkeleton from '../../../../Model/Skeleton/NotificationScreenSkeleton';
import { useTranslate } from '../../../../i18n/useTranslate';
import { lngKey } from '../../../../i18n/lngKey';
import {
  formatTime,
  groupNotificationsByDate,
} from '../../../../Utils/notificationHelpers';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../../../Types/CommonTypes';
import { useAppDispatch } from '../../../../Adapter/Redux/Store/useAppDispatch';
import { setAppointmentId } from '../../../../Model/Appointment/appointmentSlice';
import { Screens } from '../../../../Adapter/Navigation/screenTypes';

const General = () => {
  const { wp, hp } = useResponsive();
  const { translate } = useTranslate();
  const Colors = useColor();
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const pageRef = useRef(1);
  const [hasMore, setHasMore] = useState(true);

  const token = useAppSelector(state => state.AuthSlice.TOKEN);
  const notification: NofificationDetails = useAppSelector(
    state => state.NotificationSlice.NOTIFICATION,
  );

  const { fetchNotification, isFetchingNotification } =
    useNotification(token);
  const { readNotification } = useReadNotification(token);
  const { notifications, pagination } = notification;

  // Group notifications into sections by date
  const sections = useMemo(
    () => groupNotificationsByDate(notifications || []),
    [notifications],
  );

  useEffect(() => {
    if (isRefreshing && !isFetchingNotification) {
      setIsRefreshing(false);
    }
  }, [isFetchingNotification, isRefreshing]);

  // Update hasMore when pagination data changes
  useEffect(() => {
    if (pagination?.total_pages) {
      setHasMore(pageRef.current < pagination.total_pages);
    }
  }, [pagination?.total_pages, pagination?.page]);

  // GET NOTIFICATION
  useEffect(() => {
    pageRef.current = 1;
    fetchNotification({ page: 1, limit: 10 });
  }, []);

  const handelRefresh = () => {
    setIsRefreshing(true);
    pageRef.current = 1;
    setHasMore(true);
    fetchNotification({ page: 1, limit: 10 });
  };

  const handleEndReached = () => {
    if (isFetchingNotification) return;
    if (!hasMore) return;
    if (pageRef.current >= (pagination?.total_pages ?? 1)) {
      setHasMore(false);
      return;
    }
    const nextPage = pageRef.current + 1;
    pageRef.current = nextPage;
    fetchNotification({ page: nextPage, limit: 10 });
  };

  const handleNotificationPress = (item: Notification) => {
    if (!item.is_read) {
      readNotification(item.id);
    }
    if (item.schedule_id) {
      dispatch(setAppointmentId(item.schedule_id));
      navigation.navigate(Screens.PatientDetails);
    }
  };

  const renderSectionHeader = ({ section }: { section: { title: string } }) => (
    <View
      style={{
        paddingVertical: hp(1),
        paddingHorizontal: wp(1),
        marginTop: hp(0.5),
      }}>
      <Text
        style={{
          fontSize: getResponsiveValue(
            textSize.small_4x,
            textSize.small_5xl,
            textSize.medium_1x,
            textSize.medium_2x,
          ),
          fontFamily: FontsVariant.FigtreeSemiBold,
          color: Colors.secondary_006,
        }}>
        {section.title}
      </Text>
    </View>
  );

  const renderItem = ({ item }: { item: Notification }) => (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => handleNotificationPress(item)}
    >
      <View style={styles.itemContainer}>
        <View style={styles.leftContent}>
          {/* Unread dot */}
          {!item.is_read && (
            <View
              style={{
                width: getResponsiveValue(wp(2.2), wp(1.5), wp(2), wp(1.2)),
                height: getResponsiveValue(wp(2.2), wp(1.5), wp(2), wp(1.2)),
                borderRadius: wp(50),
                backgroundColor: '#A879EE',
                position: 'absolute',
                left: wp(-1),
                top: hp(0.3),
              }}
            />
          )}
          <View style={styles.iconContainer}>
            <CustomImage
              source={images.alarm}
              resizeMode="contain"
              height={getResponsiveValue(wp(6), wp(3.8), wp(4.5), wp(3))}
              width={getResponsiveValue(wp(6), wp(3.8), wp(4.5), wp(3))}
            />
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.description} numberOfLines={2}>
              {item.description}
            </Text>
          </View>
        </View>
        {/* Time */}
        <Text style={styles.timeText}>{formatTime(item.created_at)}</Text>
      </View>
    </TouchableOpacity>
  );

  const styles = StyleSheet.create({
    itemContainer: {
      backgroundColor: Colors.secondary_001,
      paddingVertical: getResponsiveValue(hp(2), hp(1.7), hp(1), hp(1.5)),
      paddingHorizontal: wp(5),
      marginBottom: getResponsiveValue(hp(1.5), hp(2.2), hp(1), hp(1.4)),
      borderWidth: getResponsiveValue(wp(0.1), wp(0.05), wp(0.06), wp(0.05)),
      borderColor: Colors.default_001,
      borderRadius: getResponsiveValue(wp(5), wp(2), wp(3), wp(2)),
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    leftContent: { flexDirection: 'row', alignItems: 'center', flex: 1 },
    iconContainer: {
      width: getResponsiveValue(wp(12), wp(6.8), wp(9), wp(6)),
      height: getResponsiveValue(wp(12), wp(6.8), wp(9), wp(6)),
      borderRadius: wp(50),
      backgroundColor: Colors.default_001,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: wp(3),
    },
    textContainer: { flex: 1 },
    title: {
      fontSize: getResponsiveValue(
        textSize.small_3x,
        textSize.small_5xl,
        textSize.medium_1x,
        textSize.medium_4x,
      ),
      fontFamily: FontsVariant.FigtreeSemiBold,
      color: Colors.secondary_006,
    },
    description: {
      fontSize: getResponsiveValue(
        textSize.small_3x,
        textSize.small_4x,
        textSize.small_4x,
        textSize.medium_1x,
      ),
      fontFamily: FontsVariant.FigtreeRegular,
      color: Colors.secondary_004,
      marginTop: hp(0.5),
    },
    timeText: {
      fontSize: getResponsiveValue(
        textSize.small_1x,
        textSize.small_4x,
        textSize.small_3x,
        textSize.medium_1x,
      ),
      fontFamily: FontsVariant.FigtreeRegular,
      color: Colors.secondary_004,
      marginLeft: wp(2),
    },
  });

  const showInitialLoading =
    isFetchingNotification && (!notifications || notifications.length === 0);
  const showPaginating =
    isFetchingNotification && notifications && notifications.length > 0;

  return (
    <View style={{ flex: 1, paddingHorizontal: wp(5) }}>
      {showInitialLoading ? (
        <NotificationScreenSkeleton />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item, index) => item.id || index.toString()}
          renderItem={renderItem}
          renderSectionHeader={renderSectionHeader}
          showsVerticalScrollIndicator={false}
          stickySectionHeadersEnabled={false}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.3}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handelRefresh}
            />
          }
          ListFooterComponent={
            showPaginating && !isRefreshing ? (
              <View style={{ paddingVertical: 16, alignItems: 'center' }}>
                <ActivityIndicator size="small" color={Colors.default_001} />
              </View>
            ) : null
          }
          ListEmptyComponent={
            !isFetchingNotification && !isRefreshing ? (
              <View
                style={{
                  flex: 1,
                  justifyContent: 'center',
                  alignItems: 'center',
                  paddingVertical: 40,
                }}>
                <Text
                  style={{
                    fontSize: getResponsiveValue(
                      textSize.small_4x,
                      textSize.small_4x,
                      textSize.large_1x,
                      textSize.small_1x,
                    ),
                    color: '#888',
                    textAlign: 'center',
                  }}>
                  {translate(lngKey.NoDataFound)}
                </Text>
              </View>
            ) : null
          }
        />
      )}
    </View>
  );
};

export default General;

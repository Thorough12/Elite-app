/* eslint-disable react-native/no-inline-styles */
import {
  ScrollView,
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { getResponsiveValue, useResponsive } from '../../../../Controller/Styles/useResponsive';
import { useColor } from '../../../../Model/Color/useColor';
import { SizeType, useSize } from '../../../../Utils/useSize';
import EmergencyCard from '../../../Components/Caregiver/EmergencyCard';
import { BlankSpace } from '../../../Components/BlankSpace';
import EmergencyCardNotification from '../../../Components/EmergencyCardNotification';
import { textSize } from '../../../../Utils/textSize';
import { FontsVariant } from '../../../../Utils/fontsVariant';
import { CustomImage } from '../../../Components/CustomImage';
import { images } from '../../../../Utils/ImagePath';
import OpenShiftComp from '../../../Components/OpenShiftComp';
import { CustomText } from '../../../Components/CustomText';
import { useMutation } from '@tanstack/react-query';
import { END_POINTS } from '../../../../Utils/constants';
import { apiServices } from '../../../../Adapter/Axios/axiosService';
import { useAppSelector } from '../../../../Adapter/Redux/Store/useAppSelector';
import { colorLog } from '../../../../Utils/colorLog';
import { errorTypes } from '../../../../Types/types';
import { Button, ButtonVariant } from '../../../Components/Button';
import { UserType } from '../../../../Types/AuthTypes';
import { useNotification } from '../../../../Utils/apiCommonMethods';
import { CustomPaginatedFlatList } from '../../../Components/CustomPaginatedFlatList';
import {
  NofificationDetails,
  Notification,
} from '../../../../Types/NotificationType';
import { isCaregiver } from '../../../../Utils/utilsMethods';
import NotificationScreenSkeleton from '../../../../Model/Skeleton/NotificationScreenSkeleton';
import { useTranslate } from '../../../../i18n/useTranslate';
import { lngKey } from '../../../../i18n/lngKey';
import { WWAnimatedView } from '../../../Components/atoms';

const General = () => {
  const { wp, hp } = useResponsive();
  const { translate } = useTranslate();
  const Colors = useColor();
  const [showOpenShift, setShowOpenShift] = useState<boolean>(false);
  const { getSize } = useSize();

  const [isRefreshing, setIsRefreshing] = useState(false);

  const token = useAppSelector(state => state.AuthSlice.TOKEN);
  const userDetails: UserType = useAppSelector(state => state.AuthSlice.USER);
  const notification: NofificationDetails = useAppSelector(
    state => state.NotificationSlice.NOTIFICATION,
  );

  const { fetchNotification, isFetchingNotification, currentPage } =
    useNotification(token);
  const { notifications, pagination } = notification;
  const styles = StyleSheet.create({
    itemContainer: {
      backgroundColor: Colors.secondary_001,
      paddingVertical: getResponsiveValue(hp(2), hp(1.7), hp(1), hp(1.5)),
      paddingHorizontal: wp(5),
      // marginHorizontal: wp(3),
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
      fontSize: getResponsiveValue(textSize.small_3x, textSize.small_5xl, textSize.medium_1x, textSize.medium_4x),
      fontFamily: FontsVariant.FigtreeSemiBold,
      color: Colors.secondary_006,
    },
    description: {
      fontSize: getResponsiveValue(textSize.small_3x, textSize.small_4x, textSize.small_4x, textSize.medium_1x),
      fontFamily: FontsVariant.FigtreeRegular,
      color: Colors.secondary_004,
      marginTop: hp(0.5),
    },
    sectionHeader: {
      paddingVertical: hp(1.5),
      paddingHorizontal: wp(5),
      fontSize: textSize.small_3x,
      fontFamily: FontsVariant.FigtreeRegular,
      color: Colors.secondary_004,
    },
    icon: {
      fontSize: textSize.small_4x,
      color: '#A879EE',
    },
    optionsIcon: { fontSize: textSize.small_5x, color: Colors.default_001 },
  });

  console.log(
    isFetchingNotification && (!notifications || notifications.length === 0),
  );

  useEffect(() => {
    if (isRefreshing && !isFetchingNotification) {
      setIsRefreshing(false);
    }
  }, [isFetchingNotification, isRefreshing]);

  //GET NOTIFICATION
  useEffect(() => {
    fetchNotification({ page: 1, limit: 7 });
  }, []);

  const handelRefresh = () => {
    setIsRefreshing(true);
    fetchNotification({ page: 1, limit: 7 });
  };

  const renderItem = ({ item, index }: { item: Notification, index: number }) => (
    <WWAnimatedView key={`notification-${item?.id || index}`} type="slideScale" duration={200} delay={index * 50}>
      <View style={styles.itemContainer}>
        <View style={styles.leftContent}>
          <View style={styles.iconContainer}>
            <CustomImage
              source={images.alarm}
              resizeMode="contain"
              height={getResponsiveValue(wp(6), wp(3.8), wp(4.5), wp(3))}
              width={getResponsiveValue(wp(6), wp(3.8), wp(4.5), wp(3))}
            // style={styles.icon}
            />
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.description}>{item.description}</Text>
          </View>
        </View>
        {/* <CustomImage
          source={item.threedots}
          resizeMode="contain"
          height={wp(5)}
          width={wp(5)}
          style={{ bottom: hp(2), marginLeft: wp(5) }}
        /> */}
      </View>
    </WWAnimatedView>
  );

  const renderCard = () => {
    return (
      <>
        <CustomText
          text={translate(lngKey.ScheduleRequest)}
          fontFamily={FontsVariant.FigtreeSemiBold}
          fontSize={textSize.small_5x}
          color={Colors.secondary_006}
        />

        <BlankSpace height={hp(2)} />
        <View
          style={{
            width: wp(90),
            borderWidth: wp(0.1),
            borderColor: Colors.default_001,
            backgroundColor: '#F4EEFD',
            borderRadius: wp(5),
            borderLeftWidth: wp(1.5),
            borderLeftColor: Colors.default_001,
          }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row' }}>
              <View
                style={{
                  borderRadius: wp(50),
                  borderWidth: wp(0.5),
                  borderColor: Colors.default_001,
                  height: wp(10),
                  width: wp(10),
                  marginTop: hp(2),
                  marginLeft: wp(5),
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <CustomImage
                  source={images.staticuser5}
                  resizeMode="contain"
                  height={wp(8)}
                  width={wp(8)}
                  style={{ borderRadius: wp(50) }}
                />
              </View>
              <BlankSpace width={wp(2)} />
              <CustomText
                text={'Lucy Zain'}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={textSize.small_4x}
                color={Colors.secondary_003}
                style={{ marginTop: hp(2) }}
              />
            </View>
            <TouchableOpacity
              style={{
                borderRadius: wp(50),
                height: wp(8),
                width: wp(8),
                backgroundColor: '#9667E01A',
                borderWidth: wp(0.2),
                borderColor: Colors.secondary_043,
                marginTop: hp(1.5),
                marginRight: wp(3),
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <CustomImage
                source={images.cross}
                resizeMode="contain"
                height={wp(3)}
                width={wp(3)}
              />
            </TouchableOpacity>
          </View>
          <CustomText
            text={'Home Health Aide'}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_2xl}
            color={Colors.default_001}
            style={{ bottom: hp(2.1), marginLeft: wp(17) }}
          />
          <View style={{ flexDirection: 'row', paddingHorizontal: wp(5) }}>
            <CustomImage
              source={images.calender}
              resizeMode="contain"
              height={wp(6)}
              width={wp(6)}
            />
            <BlankSpace width={wp(2)} />
            <CustomText
              text={'8th Jan, 2025'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
              style={{ marginTop: hp(0.5) }}
            />
            <BlankSpace width={wp(4)} />
            <View
              style={{
                backgroundColor: Colors.secondary_004,
                height: wp(0.2),
                width: wp(4),
                marginTop: hp(1.5),
              }}
            />
            <BlankSpace width={wp(4)} />
            <CustomImage
              source={images.calender}
              resizeMode="contain"
              height={wp(6)}
              width={wp(6)}
            />
            <BlankSpace width={wp(2)} />
            <CustomText
              text={'8th Jan, 2025'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
              style={{ marginTop: hp(0.5) }}
            />
          </View>
          <BlankSpace height={hp(2)} />

          <View style={{ flexDirection: 'row', paddingHorizontal: wp(5) }}>
            <CustomImage
              source={images.clock}
              resizeMode="contain"
              height={wp(6)}
              width={wp(6)}
            />
            <BlankSpace width={wp(2)} />
            <CustomText
              text={'2:00 PM'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
              style={{ marginTop: hp(0.5) }}
            />
            <BlankSpace width={wp(4)} />
            <View
              style={{
                backgroundColor: Colors.secondary_004,
                height: wp(0.2),
                width: wp(4),
                marginTop: hp(1.5),
              }}
            />
            <BlankSpace width={wp(4)} />
            <CustomImage
              source={images.clock}
              resizeMode="contain"
              height={wp(6)}
              width={wp(6)}
            />
            <BlankSpace width={wp(2)} />
            <CustomText
              text={'2:00 PM'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
              style={{ marginTop: hp(0.5) }}
            />
          </View>
          <BlankSpace height={hp(2)} />
          <BlankSpace
            width={wp(80)}
            backgroundColor={Colors.secondary_002}
            height={hp(0.1)}
            style={{ marginLeft: wp(5) }}
          />
          <BlankSpace height={hp(2)} />

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
              width: '100%',
            }}>
            <Button
              titleSize={getSize(SizeType.small_4x)}
              height={hp(6)}
              width={wp(40)}
              title={'Approve'}
              onPress={() => console.log('test1')}
              variant={ButtonVariant.defaultBackground}
              isButtonDisabled={false}
            />
            <BlankSpace width={wp(4)} />
            <Button
              titleSize={getSize(SizeType.small_4x)}
              height={hp(6)}
              width={wp(40)}
              title={'Reschedule'}
              onPress={() => console.log('test1')}
              variant={ButtonVariant.blueTransparent}
              isButtonDisabled={false}
            />
          </View>
          <BlankSpace height={hp(2)} />
        </View>
      </>
    );
  };

  return (
    <View style={{ flex: 1, paddingHorizontal: wp(5), }}>
      {isFetchingNotification &&
        (!notifications || notifications?.length === 0) ? (
        <NotificationScreenSkeleton />
      ) : (
        <CustomPaginatedFlatList
          data={notifications}
          renderItem={renderItem}
          isLoading={
            isFetchingNotification && notifications && notifications?.length > 0
          }
          isRefreshing={isRefreshing}
          onRefresh={handelRefresh}
          onEndReached={() => {
            if (isFetchingNotification) return;
            if (currentPage > pagination.total_pages) {
              return;
            }
            fetchNotification({ page: currentPage + 1, limit: 5 });
          }}
        />
      )}
    </View>
  );
};

export default General;

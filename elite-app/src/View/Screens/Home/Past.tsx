import { FlatList, StyleSheet, Text, View } from 'react-native';
import React, { useEffect, useState } from 'react';
import { useColor } from '../../../Model/Color/useColor';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { useSize } from '../../../Utils/useSize';
import { PastAppointmentData } from '../../Components/Const';
import { BlankSpace } from '../../Components/BlankSpace';
import { CustomText } from '../../Components/CustomText';
import { CustomImage } from '../../Components/CustomImage';
import { images } from '../../../Utils/ImagePath';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { textSize } from '../../../Utils/textSize';
import { useAppSelector } from '../../../Adapter/Redux/Store/useAppSelector';
import { useCompleteAppointments } from '../../../Utils/apiAppointmentsMethods';
import { CustomPaginatedFlatList } from '../../Components/CustomPaginatedFlatList';
import { Schedule } from '../../../Types/AppointmentSchedule';
import { useTranslate } from '../../../i18n/useTranslate';
import { lngKey } from '../../../i18n/lngKey';
import { formatDateToMMDDYYYY, isCaregiver } from '../../../Utils/utilsMethods';

const Past = () => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { translate } = useTranslate();
  const { getSize } = useSize();

  //Redux State
  const completedAppointment = useAppSelector(
    state => state.AppointmentSlice.COMPLETED_APPOINTMENT,
  );
  const access_token = useAppSelector(state => state.AuthSlice.TOKEN);
  const userDetails = useAppSelector(state => state.AuthSlice.USER);
  const {
    schedules: completedAppointmentSchedule,
    pagination: paginationForCompletedAppointment,
  } = completedAppointment;

  //API Call hooks
  const {
    fetchCompleteAppointments,
    isFetchingCompleteAppointments,
    currentPage,
  } = useCompleteAppointments(access_token);
  const [isRefreshing, setIsRefreshing] = useState(false);

  //Call the api at the initial
  useEffect(() => {
    fetchCompleteAppointments({ page: 1, limit: 5 });
  }, []);

  //Handle the refresh
  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchCompleteAppointments({ page: 1, limit: 5 });
  };

  //  Handle the refresh state change
  useEffect(() => {
    if (!isFetchingCompleteAppointments && isRefreshing) {
      setIsRefreshing(false);
    }
  }, [isFetchingCompleteAppointments, isRefreshing]);
  return (
    <View style={{ flex: 1, width: '100%', height: '100%' }}>
      <CustomPaginatedFlatList
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: hp(15) }}
        // data={PastAppointmentData}
        data={completedAppointmentSchedule}
        renderItem={({ item }: { item: Schedule }) => {
          const image = isCaregiver(userDetails?.role)
            ? item.client_photo
            : item.caregiver_photo;
          return (
            <>
              <View
                style={{
                  width: wp(90),
                  height: wp(50),
                  backgroundColor: '#F4EEFD',
                  borderRadius: wp(5),
                  marginTop: hp(3),
                  borderWidth: wp(0.1),
                  borderColor: Colors.default_001,
                }}>
                {(item?.status === 'Finished' ||
                  item?.status === 'Canceled') && (
                    <View
                      style={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        backgroundColor:
                          item?.status === 'Finished' ? '#4CAF50' : '#F44336',
                        paddingHorizontal: wp(4),
                        paddingVertical: hp(0.5),
                        borderTopRightRadius: wp(5),
                        borderBottomLeftRadius: wp(5),
                        zIndex: 1,
                      }}>
                      <CustomText
                        text={
                          item?.status === 'Finished' ? 'Completed' : 'Cancel'
                        }
                        fontFamily={FontsVariant.FigtreeSemiBold}
                        fontSize={textSize.small_2x}
                        color={'white'}
                      />
                    </View>
                  )}

                <View style={{ flexDirection: 'row' }}>
                  <View
                    style={{
                      borderRadius: wp(50),
                      height: wp(10),
                      width: wp(10),
                      marginTop: hp(2),
                      marginLeft: wp(5),
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    <CustomImage
                      source={
                        image != ''
                          ? { uri: image }
                          : images.emptyProfile
                      }
                      resizeMode="cover"
                      height={wp(12)}
                      width={wp(12)}
                      style={{ borderRadius: wp(12) / 2 }}
                    />
                  </View>
                  <BlankSpace width={wp(3)} />
                  <CustomText
                    text={isCaregiver(userDetails?.role) ? item.client_name : item.caregiver_name}
                    fontFamily={FontsVariant.FigtreeSemiBold}
                    fontSize={textSize.small_4x}
                    color={Colors.secondary_003}
                    style={{ marginTop: hp(2) }}
                  />
                </View>
                <CustomText
                  text={isCaregiver(userDetails?.role) ? item.client_description : item.caregiver_description}
                  fontFamily={FontsVariant.FigtreeRegular}
                  fontSize={textSize.small_2xl}
                  color={Colors.secondary_003}
                  numberOfLines={1}
                  style={{ bottom: hp(2), marginLeft: wp(18), width: wp(65) }}
                />

                {item?.schedule_days?.length > 0 && (
                  <View
                    style={{
                      width: wp(85),
                      alignSelf: 'center',
                      height: wp(20),
                      borderRadius: wp(4),
                      backgroundColor: '#F1EAFD',
                    }}>
                    <View style={{ flexDirection: 'row' }}>
                      <CustomText
                        text={translate(lngKey.StartTreatment)}
                        fontFamily={FontsVariant.FigtreeSemiBold}
                        fontSize={textSize.small_2x}
                        color={Colors.secondary_003}
                        style={{ paddingHorizontal: wp(5), marginTop: hp(2) }}
                      />
                      <BlankSpace width={wp(5)} />
                      <CustomText
                        text={translate(lngKey.EndTreatment)}
                        fontFamily={FontsVariant.FigtreeSemiBold}
                        fontSize={textSize.small_2x}
                        color={Colors.secondary_003}
                        style={{ paddingHorizontal: wp(10), marginTop: hp(2) }}
                      />
                    </View>
                    <BlankSpace height={hp(2)} />
                    <View style={{ flexDirection: 'row' }}>
                      <CustomImage
                        source={images.calender}
                        // tintColor={Colors.default_001}
                        resizeMode="contain"
                        height={wp(5.5)}
                        width={wp(5.5)}
                        style={{ marginLeft: wp(8), marginBottom: hp(2) }}
                      />
                      <BlankSpace width={wp(6)} />
                      <CustomText
                        text={formatDateToMMDDYYYY(item?.schedule_days?.[0]?.date)}
                        fontFamily={FontsVariant.FigtreeSemiBold}
                        fontSize={textSize.small_4x}
                        color={Colors.secondary_004}
                        style={{ bottom: hp(0.5) }}
                      />
                      <View
                        style={{
                          backgroundColor: Colors.secondary_004,
                          height: wp(0.5),
                          width: wp(3),
                          marginLeft: wp(3),
                        }}
                      />
                      <BlankSpace width={wp(5)} />
                      <CustomImage
                        source={images.calender}
                        // tintColor={Colors.default_001}
                        resizeMode="contain"
                        height={wp(5.5)}
                        width={wp(5.5)}
                        style={{ marginBottom: hp(2), paddingHorizontal: wp(4) }}
                      />
                      <BlankSpace width={wp(7)} />
                      <CustomText
                        text={formatDateToMMDDYYYY(item?.schedule_days?.[item?.schedule_days_total - 1]?.date)}
                        fontFamily={FontsVariant.FigtreeSemiBold}
                        fontSize={textSize.small_4x}
                        color={Colors.secondary_004}
                        style={{ bottom: hp(0.5), right: wp(7) }}
                      />
                    </View>
                  </View>
                )}
                <BlankSpace height={hp(1.5)} />
                <View style={{ flexDirection: 'row', paddingHorizontal: wp(5) }}>
                  <CustomText
                    text={translate(lngKey.ServiceType)}
                    fontFamily={FontsVariant.FigtreeRegular}
                    fontSize={textSize.small_4x}
                    color={Colors.secondary_003}
                  />
                  <BlankSpace width={wp(2)} />
                  <CustomText
                    text={item.service_type}
                    fontFamily={FontsVariant.FigtreeSemiBold}
                    fontSize={textSize.small_4x}
                    color={Colors.secondary_003}
                  />
                </View>
              </View>
            </>
          );
        }}
        isLoading={isFetchingCompleteAppointments && !isRefreshing}
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
        onEndReached={() => {
          if (isFetchingCompleteAppointments) return;
          if (currentPage > paginationForCompletedAppointment?.total_pages) {
            return;
          }
          fetchCompleteAppointments({ page: currentPage + 1, limit: 5 });
        }}
      />
    </View>
  );
};

export default Past;

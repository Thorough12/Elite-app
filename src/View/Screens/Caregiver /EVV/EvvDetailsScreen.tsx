import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
  Alert,
  Text,
} from 'react-native';
import Defaultbackground from '../../../Components/Defaultbackground';
import { BlankSpace } from '../../../Components/BlankSpace';
import { getResponsiveValue, useResponsive } from '../../../../Controller/Styles/useResponsive';
import CommonHeader from '../../../Components/CommonHeader';
import { CustomImage } from '../../../Components/CustomImage';
import { useColor } from '../../../../Model/Color/useColor';
import LinearGradient from 'react-native-linear-gradient';
import { CustomText } from '../../../Components/CustomText';
import { textSize } from '../../../../Utils/textSize';
import { FontsVariant } from '../../../../Utils/fontsVariant';
import { ColorObject } from '../../../../Model/Color/ColorName';
import RBSheetWrapper from '../../../../Adapter/BottomSheet/RBSheetWraper';
import { useAppSelector } from '../../../../Adapter/Redux/Store/useAppSelector';
import { useGetCaregiverEVV, useToClockOut } from '../../../../Utils/apiCheckInAndOut';
import { CustomPaginatedFlatList } from '../../../Components/CustomPaginatedFlatList';
import { useIsFocused } from '@react-navigation/native';
import CustomLoader from '../../../Components/CustomLoader';
import { AttendanceEntry } from '../../../../Types/AppointmentSchedule';
import moment from 'moment';
import EvvDetailsSkeleton from '../../../../Model/Skeleton/EvvDetailsSkeleton';
import { useTranslate } from '../../../../i18n/useTranslate';
import { lngKey } from '../../../../i18n/lngKey';
import Background from '../../../Components/Background';
import { convertUTCToLocal, handleGetCoordinates } from '../../../../Utils/utilsMethods';
import ClockOutModal from '../Home/ClockOutModal';
import { UserType } from '../../../../Types/AuthTypes';
import { colorLog } from '../../../../Utils/colorLog';
import { useOngoingAppointments } from '../../../../Utils/apiAppointmentsMethods';
import { useAppDispatch } from '../../../../Adapter/Redux/Store/useAppDispatch';
import { updateUserDetails } from '../../../../Model/Auth/authSlice';
import { useApiCheckinTimer } from '../../../../Utils/useCheckInOutTimer';

const handleDate = (date: Date) => {
  const formattedDate = moment(date).format('YYYY-MM-DD');
  return formattedDate
    ? formattedDate
    : moment(new Date()).format('YYYY-MM-DD');
};

import { WWAnimatedView } from '../../../Components/atoms';

const EvvDetailsScreen = () => {
  const { hp, wp } = useResponsive();
  const Colors = useColor();
  const { translate } = useTranslate();
  const styles = makeStyles(Colors, hp, wp);
  const dispatch = useAppDispatch();
  const isFocused = useIsFocused();

  const [pageLoading, setPageLoading] = useState(false);

  useEffect(() => {
    if (isFocused) {
      setPageLoading(true);
      setTimeout(() => {
        setPageLoading(false);
      }, 100);
    }
  }, [isFocused]);

  // State management
  const [modalVisible, setModalVisible] = useState(false);
  const [clockOutModalVisible, setClockOutModalVisible] = useState({
    status: false,
    body: {
      lat: 0.0,
      lon: 0.0,
      schedule_id: '',
    },
    attendence_id: '',
  });
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [evvData, setEvvData] = useState<any>([]);
  const [loader, setLoader] = useState(false)

  // Redux selectors
  const {
    evvListData = [],
    start_date,
    end_date,
  } = useAppSelector(state => state.AppointmentSlice.EVV_DATA);
  const access_token = useAppSelector(state => state.AuthSlice.TOKEN);
  const userDetails: UserType = useAppSelector(state => state.AuthSlice.USER);
  const [currentStartDate, setCurrentStartDate] = useState(
    start_date ? start_date : handleDate(new Date()),
  );
  const [currentEndDate, setCurrentEndDate] = useState(
    end_date
      ? end_date
      : handleDate(new Date(new Date().setDate(new Date().getDate() + 6))),
  );

  // API hook
  const { getCaregiverEvv, isFetchingEvv } = useGetCaregiverEVV(
    access_token,
    currentStartDate,
    currentEndDate,
  );
  const { doCheckOut, isDoCheckOut } = useToClockOut(
    access_token,
    userDetails?.attendance?.checkin_id,
  );
  const { fetchOngoingAppointments, isFetchingOngoingAppointments } =
    useOngoingAppointments(access_token);

  const {
    formattedTime,           // { hours: '00', minutes: '15', seconds: '30' }
    localCheckinTime,        // "10:05 PM" (converted to local)
    elapsedTime,            // 930 seconds
    timezoneInfo,           // { timezone: "Asia/Kolkata", offset: "UTC+05:30" }
    isRunning               // true/false
  } = useApiCheckinTimer(userDetails?.attendance);

  // Date utility functions
  const formatDateRange = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);

    const formatDate = (date: any) => {
      const day = date.getDate();
      const month = date.toLocaleString('default', { month: 'short' });
      const year = date.getFullYear();
      const suffix =
        day === 1 || day === 21 || day === 31
          ? 'st'
          : day === 2 || day === 22
            ? 'nd'
            : day === 3 || day === 23
              ? 'rd'
              : 'th';
      return `${month} ${day}${suffix}, ${year}`;
    };

    return `${formatDate(start)}   -   ${formatDate(end)}`;
  };

  // Navigation handlers
  const handlePreviousDateRange = () => {
    const newStart = new Date(currentStartDate); // ✅ parse from string
    const newEnd = new Date(currentEndDate);

    newStart.setDate(newStart.getDate() - 6);
    newEnd.setDate(newEnd.getDate() - 6);

    setCurrentStartDate(handleDate(newStart));
    setCurrentEndDate(handleDate(newEnd));
  };

  const handleNextDateRange = () => {
    const newStart = new Date(currentStartDate); // ✅ parse from string
    const newEnd = new Date(currentEndDate);

    newStart.setDate(newStart.getDate() + 6);
    newEnd.setDate(newEnd.getDate() + 6);

    setCurrentStartDate(handleDate(newStart));
    setCurrentEndDate(handleDate(newEnd));
  };

  // Calculate total working hours (only for days with data, not "Off" days)
  const calculateTotalHours = () => {
    if (!evvData || evvData.length === 0) return '0:00';

    let totalMinutes = 0;
    evvData.forEach(item => {
      // Only count days that are not marked as "Off" and have actual hours worked
      if (!item.isOff && item.hoursWorked) {
        const [hours, minutes] = item.hoursWorked.split(':').map(Number);
        totalMinutes += hours * 60 + (minutes || 0);
      }
    });

    const totalHours = Math.floor(totalMinutes / 60);
    const remainingMinutes = totalMinutes % 60;
    return `${totalHours}:${remainingMinutes.toString().padStart(2, '0')}`;
  };

  // Handle show tasks button press
  const handleShowTasks = (item: AttendanceEntry) => {
    setSelectedItem(item);
    setModalVisible(true);
  };

  // Generate date range with default "Off" status
  const generateDateRangeData = (
    startDate: string,
    endDate: string,
    evvListData: {
      attendance: {
        id?: string;
        date: string;
        is_present: boolean;
        checkin?: string;
        checkout?: string;
        total_hour?: number;
      };
      careplan: any[];
    }[] = [],
  ) => {
    if (!Array.isArray(evvListData)) {
      console.warn('evvListData is not an array:', evvListData);
      return [];
    }

    const dateRange = [];
    const start = moment(startDate);
    const end = moment(endDate);

    for (let d = moment(start); d.isSameOrBefore(end, 'day'); d.add(1, 'day')) {
      const isoDate = d.format('YYYY-MM-DD');
      const dayName = d.format('ddd');
      const displayDate = d.format('DD MMM');

      const entry = evvListData.find(item =>
        moment(item.attendance?.date).isSame(d, 'day'),
      );

      if (entry?.attendance?.is_present) {
        const attendance = entry.attendance;

        const formatTime = (time?: string) => {
          if (!time) return '--:--';
          const parsed = moment(time, 'HH:mm:ss.SSS');
          return parsed.isValid() ? parsed.format('HH:mm') : '--:--';
        };

        const totalMinutes = Math.round((attendance.total_hour ?? 0) * 60);
        const hoursWorked = `${Math.floor(totalMinutes / 60)}:${(
          totalMinutes % 60
        )
          .toString()
          .padStart(2, '0')}`;

        dateRange.push({
          day: dayName,
          dateName: displayDate,
          isOff: false,
          startTime: formatTime(attendance.checkin),
          endTime: formatTime(attendance.checkout),
          hoursWorked,
          careplan: entry.careplan,
          rawDate: isoDate,
          ...attendance,
        });
      } else {
        dateRange.push({
          day: dayName,
          date: isoDate,
          dateName: displayDate,
          isOff: true,
          startTime: null,
          endTime: null,
          hoursWorked: null,
          careplan: entry?.careplan ?? [],
          rawDate: isoDate,
        });
      }
    }

    return dateRange;
  };

  // Effects
  useEffect(() => {
    getCaregiverEvv();
  }, [currentStartDate, currentEndDate, userDetails?.attendance]);

  useEffect(() => {
    const safeData = Array.isArray(evvListData) ? evvListData : [];
    const newData = generateDateRangeData(
      currentStartDate,
      currentEndDate,
      safeData,
    );
    setEvvData(newData);
  }, [evvListData, currentStartDate, currentEndDate]);

  // Render item for FlatList
  const renderEvvItem = ({ item, index }: { item: any, index: number }) => (

    <WWAnimatedView
      key={`evv-item-${index}`}
      type="zoomIn"
      duration={200}
      delay={index * 50}
      style={styles.dayRow}
    >
      <View style={styles.dayInfo}>
        <CustomText
          text={item.day}
          fontSize={getResponsiveValue(textSize.small_4x, textSize.small_4x, textSize.small_4x, textSize.extraSmall_4x)}
          fontFamily={FontsVariant.FigtreeMedium}
          color={Colors.secondary_006}
        />
        <CustomText
          text={item.dateName}
          fontSize={getResponsiveValue(textSize.small_4x, textSize.small_4x, textSize.small_4x, textSize.extraSmall_4x)}
          fontFamily={FontsVariant.FigtreeMedium}
          color={Colors.secondary_006}
        />
      </View>
      {!item.is_present ? (
        <View style={
          [styles.offCard]}>
          <CustomText
            text={translate(lngKey.Off)}
            fontSize={getResponsiveValue(textSize.small_4x, textSize.small_4x, textSize.small_4x, textSize.extraSmall_4x)}
            fontFamily={FontsVariant.FigtreeMedium}
            color={Colors.secondary_006}
          />
        </View>
      ) : (
        <View style={styles.detailsContainer}>
          <View style={styles.timeRangeCard}>
            <View style={styles.timeBlock}>
              <Text style={styles.timeText}>{item?.checkin ? convertUTCToLocal(item.checkin, item.rawDate) : '--:--'}</Text>
              <BlankSpace height={hp(0.5)} />
              <Text style={styles.timeTextInd}>{translate(lngKey.Start)}</Text>
            </View>
            <View style={styles.dashWrapper}>
              <View style={styles.dash} />
            </View>
            <View style={styles.timeBlock}>
              <Text style={styles.timeText}>{item?.checkout ? convertUTCToLocal(item.checkout, item.rawDate) : '--:--'}</Text>
              <BlankSpace height={hp(0.5)} />
              <Text style={styles.timeTextInd}>{translate(lngKey.End)}</Text>
            </View>
          </View>

          <BlankSpace width={wp(2)} />
          <View style={styles.hoursWorkedCard}>
            <Text style={styles.timeText}>{item.hoursWorked || '--:--'}</Text>
            <BlankSpace height={hp(0.5)} />
            <Text style={styles.timeTextInd}>
              {translate(lngKey.HrsWorked)}
            </Text>
          </View>
          <BlankSpace width={wp(2)} />
          <TouchableOpacity
            onPress={() => handleShowTasks(item)}
            style={[
              styles.showTasksButton,
              !item.startTime && styles.disabledButton,
            ]}
            disabled={!item.startTime}>
            <CustomText
              text={translate(lngKey.Showtask)}
              fontSize={textSize.small_1x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={
                !item.startTime ? Colors.secondary_004 : Colors.default_001
              }
            />
          </TouchableOpacity>
        </View>
      )}
    </WWAnimatedView>
  );

  // Render service item for modal
  const renderServiceItem = ({ item }) => (
    <View style={styles.serviceItemContainer}>
      <CustomText
        text={item?.careplan_name}
        fontSize={textSize.small_1x}
        fontFamily={FontsVariant.FigtreeMedium}
        color={Colors.default_001}
      />
    </View>
  );

  return (
    // <View style={styles.container}>
    // <StatusBar backgroundColor={Colors.secondary_050} barStyle="dark-content" />
    <Background isFullWidthEnabled={true}>
      {pageLoading ? null : <WWAnimatedView type="zoomIn" >
        <CommonHeader
          title={translate(lngKey.EVVDetails)}
          isBack
          mainContainerStyle={{ top: 0 }}
        />
      </WWAnimatedView>}
      <BlankSpace height={hp(1)} />

      {pageLoading ? <EvvDetailsSkeleton /> : (
        <View style={styles.scrollContent}>
          <WWAnimatedView type="zoomIn">
            <View style={styles.dateCard}>
              <View style={styles.dateCardIcons}>
                <TouchableOpacity onPress={handlePreviousDateRange}>
                  <CustomImage
                    source={require('../../../../Assets/Images/backarrow.png')}
                    resizeMode="contain"
                    height={getResponsiveValue(hp(5), hp(5), hp(5), hp(5))}
                    width={getResponsiveValue(wp(5), wp(5), wp(5), wp(5))}
                  />
                </TouchableOpacity>
                <BlankSpace width={wp(2)} />
                <View>
                  <CustomImage
                    source={require('../../../../Assets/Images/calender.png')}
                    resizeMode="contain"
                    height={getResponsiveValue(hp(5), hp(5), hp(5), hp(7))}
                    width={getResponsiveValue(wp(5), wp(5), wp(5), wp(5))}
                  />
                </View>
                <BlankSpace width={wp(2)} />
                <TouchableOpacity onPress={handleNextDateRange}>
                  <CustomImage
                    source={require('../../../../Assets/Images/rightarrow.png')}
                    resizeMode="contain"
                    height={getResponsiveValue(hp(5), hp(5), hp(5), hp(5))}
                    width={getResponsiveValue(wp(5), wp(5), wp(5), wp(5))}
                  />
                </TouchableOpacity>
              </View>
              <View style={styles.dateRangeWrapper}>
                <CustomText
                  text={formatDateRange(currentStartDate, currentEndDate)}
                  fontSize={getResponsiveValue(textSize.small_2xl, textSize.small_4x, textSize.small_2x, textSize.small_2x)}
                  fontFamily={FontsVariant.FigtreeMedium}
                  color={Colors.secondary_006}
                />
              </View>
            </View>
          </WWAnimatedView>

          <BlankSpace height={hp(2)} />

          {/* EVV Data List */}
          {isFetchingEvv ? (
            <EvvDetailsSkeleton />
          ) : evvData.length === 0 ? (
            <View style={styles.noDataContainer}>
              <WWAnimatedView type="zoomIn">
                <CustomText
                  text={translate(lngKey.NoEVVdataavailablefor)}
                  fontSize={textSize.small_3x}
                  fontFamily={FontsVariant.FigtreeRegular}
                  color={Colors.secondary_004}
                />
              </WWAnimatedView>
            </View>
          ) : (
            <WWAnimatedView type="fadeIn" duration={300}>
              <CustomPaginatedFlatList
                data={evvData}
                keyExtractor={(item, index) =>
                  `evv-${index}-${item.date || index}`
                }
                isLoading={isFetchingEvv}
                onRefresh={() => getCaregiverEvv()}
                renderItem={renderEvvItem}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContainer}
              />
              <BlankSpace height={hp(1)} />

              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>

                <WWAnimatedView type="slideScale" duration={400} delay={300} style={styles.shadowWrapper}>
                  <LinearGradient
                    colors={[Colors.secondary_031, Colors.secondary_032]}
                    style={styles.card}>
                    <BlankSpace height={hp(1)} />
                    <CustomText
                      text={translate(lngKey.TotalWorkinghrs)}
                      fontSize={textSize.small_1x}
                      fontFamily={FontsVariant.FigtreeMedium}
                      color={Colors.secondary_001}
                    />
                    <BlankSpace height={getResponsiveValue(hp(0.5), hp(0.5), hp(0.5), hp(0))} />
                    <CustomText
                      text={`${calculateTotalHours()} Hrs`}
                      fontSize={getResponsiveValue(textSize.small_2x, textSize.small_2x, textSize.small_2x, textSize.small_1x)}
                      fontFamily={FontsVariant.FigtreeMedium}
                      color={Colors.secondary_001}
                    />
                  </LinearGradient>
                </WWAnimatedView>

                {userDetails?.attendance?.is_logged_in && (<TouchableOpacity
                  activeOpacity={0.8}
                  onPress={async () => {
                    setLoader(true)
                    const location = await handleGetCoordinates();
                    if (location) {

                      const body = {
                        lat: location.lat,
                        lon: location.lon,
                        schedule_id: userDetails?.attendance?.schedule_id

                      }

                      setClockOutModalVisible({
                        status: true, body, attendence_id: userDetails?.attendance?.checkin_id
                      })

                      setLoader(false)
                    } else {
                      setLoader(false)
                    }

                  }}
                >
                  <WWAnimatedView type="slideScale" duration={400} delay={400} style={Object.assign({}, styles.shadowWrapper, { width: '100%' })}>
                    <LinearGradient
                      colors={[Colors.secondary_031, Colors.secondary_032]}
                      style={styles.card}>
                      <BlankSpace height={hp(1)} />

                      <CustomText
                        text={`Tap to ${translate(lngKey.ClockOut)}`}
                        fontSize={textSize.small_1x}
                        fontFamily={FontsVariant.FigtreeMedium}
                        color={Colors.secondary_001}
                        style={{
                          textAlign: 'center',
                        }}
                      />
                      <BlankSpace height={getResponsiveValue(hp(0.3), hp(0.3), hp(0.3), hp(0))} />
                      {loader && <ActivityIndicator color={'white'} size={'small'} />}
                      {!loader && <View style={styles.timerContainer}>
                        {/* <View style={styles.timeBox}> */}
                        <CustomText
                          text={formattedTime?.hours || '00'}
                          fontSize={textSize.small_5x}
                          fontFamily={FontsVariant.FigtreeMedium}
                          color={Colors.secondary_001}
                        />
                        {/* </View> */}

                        <BlankSpace width={wp(1)} />
                        <Text style={{ color: Colors.secondary_035, fontFamily: FontsVariant.FigtreeMedium, fontSize: textSize.medium_3x, marginBottom: 5 }} >:</Text>
                        <BlankSpace width={wp(1)} />

                        {/* Minutes */}
                        {/* <View style={styles.timeBox}> */}
                        <CustomText
                          text={formattedTime?.minutes || '00'}
                          fontSize={textSize.small_5x}
                          fontFamily={FontsVariant.FigtreeMedium}
                          color={Colors.secondary_001}
                        />
                        {/* </View> */}

                        <BlankSpace width={wp(1)} />
                        <Text style={{ color: Colors.secondary_035, fontFamily: FontsVariant.FigtreeMedium, fontSize: textSize.medium_3x, marginBottom: 5 }} >:</Text>
                        <BlankSpace width={wp(1)} />

                        {/* Seconds */}
                        {/* <View style={styles.timeBox}> */}
                        <CustomText
                          text={formattedTime?.seconds || '00'}
                          fontSize={textSize.small_5x}
                          fontFamily={FontsVariant.FigtreeMedium}
                          color={Colors.secondary_001}
                        />
                        {/* </View> */}
                      </View>}
                    </LinearGradient>
                  </WWAnimatedView>
                </TouchableOpacity>)}

              </View>
            </WWAnimatedView>
          )
          }
          <BlankSpace height={hp(3)} />
        </View >
      )}

      {/* Services Modal */}
      <RBSheetWrapper
        height={hp(30)}
        visible={modalVisible}
        onClose={() => setModalVisible(false)}>
        <View style={styles.modalContainer}>
          <BlankSpace height={hp(0.5)} />
          <View style={styles.modalHeaderContainer}>
            <CustomText
              text={translate(lngKey.Servicesofcareplans)}
              fontSize={textSize.medium_3x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_014}
            />
            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              style={styles.closeButton}>
              <CustomImage
                source={require('../../../../Assets/Images/cross_fill_background.png')}
                resizeMode="contain"
                height={wp(8)}
                width={wp(8)}
              />
            </TouchableOpacity>
          </View>
          <CustomPaginatedFlatList
            data={selectedItem?.careplan || []}
            numColumns={2}

            isLoading={false}
            onRefresh={() => { }}
            contentContainerStyle={styles.modalListContainer}
            // columnWrapperStyle={styles.modalRow}
            renderItem={renderServiceItem}
            keyExtractor={(item, index) => `service-${index}`}
          />
        </View>
      </RBSheetWrapper >

      <ClockOutModal
        isLoading={isDoCheckOut}
        visible={clockOutModalVisible?.status ?? false}
        onClose={() =>
          setClockOutModalVisible({
            status: false,
            body: {
              lat: 0,
              lon: 0,
              schedule_id: '',
            },
            attendence_id: '',
          })
        }
        onConfirm={() => {
          if (clockOutModalVisible && clockOutModalVisible.attendence_id && clockOutModalVisible.body) {
            doCheckOut({
              body: clockOutModalVisible.body,
            })
              .then(res => {
                colorLog.green(res);

                dispatch(
                  updateUserDetails({
                    attendance: {
                      ...userDetails?.attendance,
                      is_logged_in: false,
                    },
                  }),
                );
                //added for after succesfull api call refreshes this -for clockout
                fetchOngoingAppointments({ page: 1, limit: 5 });

                setClockOutModalVisible({
                  status: false,
                  body: {
                    lat: 0,
                    lon: 0,
                    schedule_id: '',
                  },
                  attendence_id: '',
                });
              })
              .catch(err => {
                setClockOutModalVisible({
                  status: false,
                  body: {
                    lat: 0,
                    lon: 0,
                    schedule_id: '',
                  },
                  attendence_id: '',
                });
                colorLog.red(err);
              });
          }
        }}
      />
    </Background >
  );
};

export default EvvDetailsScreen;

const makeStyles = (
  Colors: ColorObject,
  hp: (i: number) => number,
  wp: (i: number) => number,
) =>
  StyleSheet.create({
    container: {
      backgroundColor: Colors.secondary_050,
      flex: 1,
    },
    scrollContent: {
      flex: 1,
      paddingHorizontal: wp(4.5),
    },
    listContainer: {
      paddingBottom: hp(1),
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingTop: hp(10),
    },
    noDataContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingTop: hp(10),
    },
    dateCard: {
      height: getResponsiveValue(hp(8), hp(8), hp(8), hp(10)),
      width: '100%',
      borderRadius: 15,
      borderWidth: 1,
      borderColor: Colors.secondary_040,
      shadowColor: Colors.default_001,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.1,
      shadowRadius: 5,
      elevation: 5,
      backgroundColor: Colors.secondary_050,
      flexDirection: 'row',
      alignItems: 'center',
      padding: 15,
    },
    dateCardIcons: {
      flexDirection: 'row',
      flex: 0.6,
      alignItems: 'center',
    },
    dateRangeWrapper: {
      flexDirection: 'row',
      flex: 1.4,
      justifyContent: 'center',
      alignItems: 'center',

    },
    dayRow: {
      height: hp(6.3),
      width: '100%',

      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: hp(1.5),
    },
    dayInfo: {
      flex: 0.3,
      paddingLeft: wp(1),
    },
    offCard: {
      flex: 1.6,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: Colors.secondary_040,
      backgroundColor: Colors.secondary_050,
      height: getResponsiveValue(hp(6.3), hp(6.3), hp(6.3), hp(7)),
      justifyContent: 'center',
      alignItems: 'center',
    },
    detailsContainer: {
      flex: 1.6,
      height: hp(6.3),
      flexDirection: 'row',
      alignItems: 'center',
    },
    timeRangeCard: {
      flex: 0.8,
      borderWidth: 1,
      flexDirection: 'row',
      borderRadius: 10,
      borderColor: Colors.secondary_040,
      backgroundColor: Colors.secondary_050,
      padding: wp(2),
      height: '100%',
    },
    timeBlock: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    timeText: {
      fontFamily: FontsVariant.FigtreeMedium,
      fontSize: textSize.small_1x,
      color: Colors.secondary_003,
    },
    timeTextInd: {
      fontFamily: FontsVariant.FigtreeMedium,
      fontSize: textSize.small_2x,
      color: Colors.secondary_004,
    },
    dashWrapper: {
      flex: 0.3,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dash: {
      width: wp(3),
      height: 1,
      backgroundColor: Colors.secondary_004,
    },
    hoursWorkedCard: {
      flex: 0.5,
      borderWidth: 1,
      borderRadius: 10,
      borderColor: Colors.secondary_040,
      backgroundColor: Colors.secondary_050,
      padding: wp(2),
      height: '100%',
      justifyContent: 'center',
      alignItems: 'center',
    },
    showTasksButton: {
      flex: 0.6,
      borderWidth: 1,
      borderRadius: 10,
      borderColor: Colors.default_001,
      backgroundColor: Colors.secondary_050,
      alignItems: 'center',
      justifyContent: 'center',
      height: hp(4),
      alignSelf: 'center',
    },
    disabledButton: {
      borderColor: Colors.secondary_004,
      backgroundColor: Colors.secondary_040,
    },
    shadowWrapper: {
      borderRadius: 10,
      width: '40%',
      backgroundColor: Colors.secondary_052,
      shadowColor: Colors.default_001,
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.2,
      shadowRadius: 4,
      elevation: 3,
    },
    card: {
      width: '100%',
      borderRadius: 10,
      height: getResponsiveValue(hp(6.3), hp(6.3), hp(6.3), hp(10)),
      // padding: hp(1.5),
      alignItems: 'center',
    },
    modalContainer: {
      flex: 1,
      backgroundColor: Colors.secondary_001,
      width: '100%',
    },
    modalHeaderContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: hp(1),
      paddingHorizontal: wp(4),
      position: 'relative',
    },
    closeButton: {
      position: 'absolute',
      top: hp(1),
      right: wp(4),
    },
    modalListContainer: {
      paddingHorizontal: wp(4),
      paddingTop: hp(1),
      gap: hp(1),
    },
    modalRow: {
      justifyContent: 'space-around',
      gap: wp(2),
    },
    serviceItemContainer: {
      flex: 0.48,
      borderWidth: 0.6,
      padding: hp(1.5),
      backgroundColor: Colors.secondary_051,
      borderColor: Colors.default_001,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: hp(5),
      marginRight: 2

    },
    timerContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    timeBox: {
      height: 54,
      width: 62,
      backgroundColor: Colors.secondary_035,
      borderRadius: 15,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });

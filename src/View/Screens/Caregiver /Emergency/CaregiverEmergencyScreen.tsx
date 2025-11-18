/* eslint-disable react/react-in-jsx-scope */
import { ScrollView, StatusBar, StyleSheet, View, Image } from 'react-native';
import Defaultbackground from '../../../Components/Defaultbackground';
import { BlankSpace } from '../../../Components/BlankSpace';
import { useResponsive } from '../../../../Controller/Styles/useResponsive';
import CommonHeader from '../../../Components/CommonHeader';
import { CustomImage } from '../../../Components/CustomImage';
import { useColor } from '../../../../Model/Color/useColor';
import LinearGradient from 'react-native-linear-gradient';
import { CustomText } from '../../../Components/CustomText';
import { textSize } from '../../../../Utils/textSize';
import { FontsVariant } from '../../../../Utils/fontsVariant';
import { ColorObject } from '../../../../Model/Color/ColorName';
import { Button, ButtonVariant } from '../../../Components/Button';
import { SizeType, useSize } from '../../../../Utils/useSize';
import { images } from '../../../../Utils/ImagePath';
import LinearGradientWrapper from '../../../../Utils/LinearGradientWrapper';
import EmergencyCard from '../../../Components/Caregiver/EmergencyCard';
import { useAppSelector } from '../../../../Adapter/Redux/Store/useAppSelector';
import {
  useEmergencyAppointments,
  useScheduleAcceptOrRejectAPI,
} from '../../../../Utils/apiAppointmentsMethods';
import { useEffect, useState } from 'react';
import { CustomPaginatedFlatList } from '../../../Components/CustomPaginatedFlatList';
import { Schedule, ScheduleDetails } from '../../../../Types/AppointmentSchedule';
import { convertToScheduleDaysMap } from '../../../../Utils/utilsMethods';
import { colorLog } from '../../../../Utils/colorLog';
import { useTranslate } from '../../../../i18n/useTranslate';
import { lngKey } from '../../../../i18n/lngKey';
import EmergencyScreenSkeleton from '../../../../Model/Skeleton/EmergencyScreenSkeleton';
import { UserType } from '../../../../Types/AuthTypes';
import { getResponsiveValue } from '../../../../Controller/Styles/useResponsive';

const CaregiverEmergencyScreen = () => {
  const { hp, wp } = useResponsive();
  const Colors = useColor();
  const { translate } = useTranslate();
  const styles = makeStyles(Colors, hp, wp);
  const { getSize } = useSize();

  //Redux
  const access_token = useAppSelector(state => state.AuthSlice.TOKEN);
  const emergencyAppointment = useAppSelector(
    state => state.AppointmentSlice.EMERGENCY_APPOINTMENT,
  );
  const userDetails: UserType = useAppSelector(state => state.AuthSlice.USER);
  const {
    schedules: emergencyAppointmentSchedule,
    pagination: paginationForEmergencyAppointment,
  } = emergencyAppointment;

  //Fetching
  const {
    fetchEmergencyAppointments,
    isFetchingEmergencyAppointments,
    currentPage,
  } = useEmergencyAppointments(access_token);

  const { scheduleAcceptOrReject, isAcceptingOrRejecting } =
    useScheduleAcceptOrRejectAPI(access_token);
  //State
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    if (userDetails?.is_conn_to_agency) {
      console.log('call the fetchEmergencyAppointments 1st...........................................');
      fetchEmergencyAppointments({ page: 1, limit: 5 });
    }
  }, []);

  //Handel the refresh
  const handelRefresh = () => {

    setIsRefreshing(true);
    fetchEmergencyAppointments({ page: 1, limit: 5 });
  };

  //Handel the refresh state change
  useEffect(() => {
    if (!isFetchingEmergencyAppointments && isRefreshing) {
      setIsRefreshing(false);
    }
  }, [isFetchingEmergencyAppointments, isRefreshing]);

  return (
    

      <View style={{ flex:1, width: '100%', alignItems: 'center' }}>
        {isFetchingEmergencyAppointments && (emergencyAppointmentSchedule?.length ?? 0) === 0 ? (
          <EmergencyScreenSkeleton />
        ) : (
          <CustomPaginatedFlatList
            data={emergencyAppointmentSchedule}
            renderItem={({ item }: { item: ScheduleDetails }) => (
              <View>
                <EmergencyCard
                  isLoading={isAcceptingOrRejecting}
                  item={item}
                  onPress={() => {
                    scheduleAcceptOrReject({
                      scheduleId: item.id,
                      body: {
                        start_date: item?.start_date,
                        end_date: item?.end_date,
                        schedule_days: convertToScheduleDaysMap(
                          item?.schedule_days,
                        ),
                        schedule_status: 'Accept',
                        reason: '',
                      },
                    })
                      .then(res => {
                        colorLog.green(res);
                        // navigation.goBack();
                      })
                      .catch(err => {
                        colorLog.red(err);
                      });
                  }}
                />
                <BlankSpace height={hp(1.5)} />
              </View>
            )}
            contentContainerStyle={{
              flexGrow: 1,
              minWidth: '90%',

              backgroundColor: 'red'
            }}
            isLoading={isFetchingEmergencyAppointments && emergencyAppointmentSchedule?.length === 0}
            isPaginating={isFetchingEmergencyAppointments && (paginationForEmergencyAppointment?.page ?? 1) > 1}
            isRefreshing={isRefreshing}
            onRefresh={handelRefresh}
            onEndReached={() => {
              console.log('call the fetchEmergencyAppointments 2nd...........................................',isFetchingEmergencyAppointments && emergencyAppointmentSchedule?.length === 0,isFetchingEmergencyAppointments && (paginationForEmergencyAppointment?.page ?? 1) > 1,isRefreshing);
              console.log('isFetchingEmergencyAppointments',isFetchingEmergencyAppointments)

              // return;
              
              if (isFetchingEmergencyAppointments) return;
              console.log('call the fetchEmergencyAppointments 3st...........................................');
              if (currentPage > paginationForEmergencyAppointment?.total_pages) {
                return;
              }
              console.log('call the fetchEmergencyAppointments 4st...........................................');
              if (userDetails?.is_conn_to_agency) { fetchEmergencyAppointments({ page: currentPage + 1, limit: 5 }); }
            }}
          />
        )}
      </View>
   
  );
};

export default CaregiverEmergencyScreen;

const makeStyles = (Colors: ColorObject, hp: any, wp: any) =>
  StyleSheet.create({
    scrollContent: {
      flexGrow: 1,
      alignItems: 'center',
      width: '100%',
      paddingHorizontal: wp(4.5),
    },
    headerWrapper: {
      marginTop: 0,
    },
    emergencyIconWrapper: {
      alignItems: 'center',
      justifyContent: 'center',
      height: wp(25),
      width: wp(25),
      padding: wp(2),
      shadowColor: 'rgba(180, 146, 234, 0.9)',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 1,
      shadowRadius: 10,
      elevation: 20,
    },
    gradientContainer: {
      width: '100%',
      borderRadius: 20,
      alignItems: 'center',
    },
    userImage: {
      borderRadius: 9999,
    },
    userImageContainer: {
      position: 'absolute',
      top: -45,
    },
    rowWrapper: {
      flexDirection: 'row',
    },
    dateTimeContainer: {
      height: hp(5.3),
      backgroundColor: Colors.secondary_049,
      marginHorizontal: 15,
      borderRadius: 12,
      flexDirection: 'row',
    },
    dateRow: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      paddingLeft: 15,
    },
    timeRow: {
      flex: 0.9,
      flexDirection: 'row',
      alignItems: 'center',
    },
    infoBox: {
      backgroundColor: Colors.secondary_046,
      borderRadius: 20,
      borderColor: Colors.secondary_047,
      borderWidth: 1,
      width: wp(90),
    },
    infoRow: {
      padding: 20,
    },
    divider: {
      backgroundColor: Colors.secondary_023,
      height: 1,
      width: '100%',
    },
  });

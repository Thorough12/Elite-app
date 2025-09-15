import {
    FlatList,
    Keyboard,
    StatusBar,
    Text,
    TouchableOpacity,
    View,
  } from 'react-native';
  import {useResponsive} from '../../../Controller/Styles/useResponsive';
  import {BlankSpace} from '../../Components/BlankSpace';
  import AppointmentCard from '../../Components/Caregiver/AssignshiftCard';
  import CommonHeader from '../../Components/CommonHeader';
  import Defaultbackground from '../../Components/Defaultbackground';
  import {useEffect, useState} from 'react';
  import {SizeType, useSize} from '../../../Utils/useSize';
  import {CustomPaginatedFlatList} from '../../Components/CustomPaginatedFlatList';
  import {useAppSelector} from '../../../Adapter/Redux/Store/useAppSelector';
  import {
    usePendingAppointments,
    useScheduleAcceptOrRejectAPI,
  } from '../../../Utils/apiAppointmentsMethods';
  import React from 'react';
  import {Schedule} from '../../../Types/AppointmentSchedule';
//   import ConfirmScheduleModal from './ConfirmScheduleModal';
  import {RescheduleRequest} from '../../../Types/Schedule';
  import {
    filterNewAppointment,
    rejectNewAppointment,
  } from '../../../Model/Appointment/appointmentSlice';
  import {colorLog} from '../../../Utils/colorLog';
  import {useAppDispatch} from '../../../Adapter/Redux/Store/useAppDispatch';
//   import RejectScheduleModal from './RejectScheduleModal';
  import {useTranslate} from '../../../i18n/useTranslate';
  import {lngKey} from '../../../i18n/lngKey';
import { useToGetMyEmergencySchedule } from '../../../Utils/ClientApi/Emergency';
import EmergencyCard from '../../Components/Caregiver/EmergencyCard';
import EmergencyCardForClient from '../../Components/EmergencyCardForClient';
import { MyEmergencyContent, MyEmergencyDetails } from '../../../Types/MyEmergencyType';
  
  const MyEmergencyList = () => {
    const {wp, hp} = useResponsive();
    const {translate} = useTranslate();
  
    //Redux State
    const access_token = useAppSelector(state => state.AuthSlice.TOKEN);
   
    const MyEmergencyList:MyEmergencyContent = useAppSelector(
        state => state.EmergencySlice.MY_EMERGENCY,
      );
  
    const {
      emergency,
      pagination
    } = MyEmergencyList;
  
    //API Call hooks
    const {fetchMyEmergencyList, isFetchingMyEmergencyList, currentPage} =
    useToGetMyEmergencySchedule(access_token);
    

    const [isRefreshing, setIsRefreshing] = useState(false);
  
    const handelRefresh = () => {
      setIsRefreshing(true);
      fetchMyEmergencyList({page: 1, limit: 5});
    };
  
    useEffect(() => {
      if (isRefreshing && !isFetchingMyEmergencyList) {
        setIsRefreshing(false);
      }
    }, [isFetchingMyEmergencyList, isRefreshing]);

    useEffect(()=>{
        fetchMyEmergencyList({page: 1, limit: 5});
    },[])
  
    return (
      <>
        <Defaultbackground isFullWidthEnabled>
          <StatusBar backgroundColor="white" barStyle="dark-content" />
          <BlankSpace height={hp(2)} />
          <CommonHeader
            title={translate(lngKey.EmergencyList)}
            isBack
            mainContainerStyle={{top: 0}}
          />
          <BlankSpace height={hp(2)} />


          <View style={{flex: 1, width: '100%', alignItems:'center',}}>
            <CustomPaginatedFlatList
              data={emergency}
              renderItem={({item}: {item: MyEmergencyDetails}) => (
                <View>
                <EmergencyCardForClient
                  item={item}
                  
                />
                <BlankSpace height={hp(3)} />
              </View>
              )}
              isLoading={isFetchingMyEmergencyList && !isRefreshing}
              isRefreshing={isRefreshing}
              onRefresh={handelRefresh}
              onEndReached={() => {
                if (isFetchingMyEmergencyList) return;
                if (currentPage > pagination.total_pages) {
                  return;
                }
                fetchMyEmergencyList({page: currentPage + 1, limit: 5});
              }}
            />
          </View>
        </Defaultbackground>
      </>
    );
  };
  
  export default MyEmergencyList;
  
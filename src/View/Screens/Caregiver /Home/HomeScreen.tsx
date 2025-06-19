import { ScrollView, View } from 'react-native';
import Defaultbackground from '../../../Components/Defaultbackground';
import { BlankSpace } from '../../../Components/BlankSpace';
import DashboardHeader from '../../../Components/DashboardHeader';
import { useResponsive } from '../../../../Controller/Styles/useResponsive';
import { useColor } from '../../../../Model/Color/useColor';
import { CustomText } from '../../../Components/CustomText';
import { textSize } from '../../../../Utils/textSize';
import { FontsVariant } from '../../../../Utils/fontsVariant';
import { Button, ButtonVariant } from '../../../Components/Button';
import { SizeType, useSize } from '../../../../Utils/useSize';
import ClockInCard from '../../../Components/Caregiver/ClockInCard';
import EmergencyCard from '../../../Components/Caregiver/EmergencyCard';
import AppointmentCard from '../../../Components/Caregiver/AssignshiftCard';
import Carousel from '../../../Components/Carousel';
import CategoryHeader from '../../../Components/CategoryHeader';
import UpcomingSiftCard from '../../../Components/Caregiver/UpcomingSiftCard';
import CurrentShiftCard from '../../../Components/Caregiver/CurrentShiftCard';
import CertificateCard from '../../../Components/Caregiver/CertificateCard';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../../../Types/CommonTypes';
import { Screens } from '../../../../Adapter/Navigation/screenTypes';
import RBSheetWrapper from '../../../../Adapter/BottomSheet/RBSheetWraper';
import { createRef, useEffect, useState } from 'react';
import { getHeightPercentage } from '../../../../Utils/PercentageCalculator';
import { TextInput } from 'react-native-gesture-handler';
import { produce } from 'immer';
import { END_POINTS } from '../../../../Utils/constants';
import { useMutation } from '@tanstack/react-query';
import { apiServices } from '../../../../Adapter/Axios/axiosService';
import { errorTypes } from '../../../../Model/Types/types';
import { useAppSelector } from '../../../../Adapter/Redux/Store/useAppSelector';
import { ScheduleResponse } from '../../../../Types/AppointmentSchedule';

export const HomeScreen = () => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const navigation = useNavigation<NavigationProp>();

  const userDetails = useAppSelector((state) => state.AuthSlice.USER);

  const access_token = useAppSelector((state) => state.AuthSlice.TOKEN);

  const [pendingAppointment, setPendingAppointment] = useState<any[]>([]);
  const [upcomingAppointment, setUpcomingAppointment] = useState<any[]>([]);


  console.log('pendingAppointment', pendingAppointment);
  console.log('upcomingAppointment', upcomingAppointment);
  const [modalVisible, setModalVisible] = useState(false);

  const TPIN_INPUTSIZE = 4;

  const [tpin, setTpin] = useState<string[]>(Array(TPIN_INPUTSIZE).fill(''));
  const [confirmTpin, setConfirmTpin] = useState<string[]>(
    Array(TPIN_INPUTSIZE).fill(''),
  );

  const [inputRefs, setInputRefs] = useState(
    Array(TPIN_INPUTSIZE * 2)
      .fill('')
      .map(() => createRef<TextInput>()),
  );

  const renderTPINInput = (isRetype: boolean) => {
    const input_JSX: JSX.Element[] = [];

    let curr_index = 0;
    let max_limit: number = TPIN_INPUTSIZE;

    //if retype tpin continue than
    if (isRetype) {
      curr_index = TPIN_INPUTSIZE;
      max_limit = TPIN_INPUTSIZE * 2;
    }

    for (let i = curr_index; i < max_limit; i++) {
      input_JSX.push(
        <TextInput
          // caretHidden={true}
          ref={inputRefs[i]}
          key={i}
          maxLength={1}
          value={!isRetype ? tpin[i] : confirmTpin[i - TPIN_INPUTSIZE]}
          keyboardType="numeric"
          placeholder="0"
          textAlign="center"
          multiline={true}
          placeholderTextColor={Colors.secondary_004}
          style={{
            width: wp(13.2),
            height: wp(13),
            borderWidth: wp(0.2),
            // borderBottomWidth: wp(0.5),
            borderColor: '#D2CEDA',
            borderRadius: wp(4),
            backgroundColor: Colors.secondary_001,
            color: Colors.secondary_002,
            textAlign: 'center',
            fontSize: textSize.medium_1x,
            fontFamily: FontsVariant.FigtreeRegular,
            marginLeft: i === 4 ? 0 : wp(2),
          }}
          onKeyPress={({ nativeEvent: { key } }) => {
            // update tpin
            !isRetype
              ? setTpin(
                produce(draft => {
                  draft[i] = key === 'Backspace' ? '' : key;
                  return draft;
                }),
              )
              : setConfirmTpin(
                produce(draft => {
                  draft[i - TPIN_INPUTSIZE] = key === 'Backspace' ? '' : key;
                  return draft;
                }),
              );

            //change focus of tpin
            if (key === 'Backspace') {
              inputRefs[i - 1]?.current?.focus();
            } else {
              inputRefs[i + 1]?.current?.focus();
            }
          }}
        />,
      );
    }
    return (
      <View
        style={{
          width: wp(60),
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignSelf: 'center',
        }}>
        {input_JSX}
      </View>
    );
  };

  const renderHeader = () => (
    <DashboardHeader
      userName={userDetails?.full_name || ''}
      isSearch
      onIconPress={() => navigation.navigate(Screens.ProfileDetails)}
      onBellPress={() => navigation.navigate(Screens.CareGiverNotification)}
      hideChatIcon
    />
  );



  const { mutate: getPendingAppointment, isPending: isPendingPendingAppointment } = useMutation({
    mutationKey: [END_POINTS.PENDING_APPOINTMENT],
    mutationFn: async (): Promise<any> => {
      return await apiServices.getCall(END_POINTS.PENDING_APPOINTMENT, {}, {
        Authorization: `Bearer ${access_token}`,
      });
    },
    onSuccess: async (data: ScheduleResponse) => {
      console.log('data pending', data);
      setPendingAppointment(data?.data?.schedules);
    },
    onError: (error: errorTypes) => {

    },
  });

  const { mutate: getUpcomingAppointment, isPending: isPendingUpcomingAppointment } = useMutation({
    mutationKey: [END_POINTS.UPCOMING_APPOINTMENT],
    mutationFn: async (): Promise<any> => {
      return await apiServices.getCall(END_POINTS.UPCOMING_APPOINTMENT, {}, {
        Authorization: `Bearer ${access_token}`,
      });
    },
    onSuccess: async (data: ScheduleResponse) => {

      console.log('data upcoming', data);
      setUpcomingAppointment(data?.data?.schedules);
    },
    onError: (error: errorTypes) => {

    },
  });


  useEffect(() => {
    getPendingAppointment();
    getUpcomingAppointment();
  }, []);


  return (
    <View style={{ flex: 1 }}>
      <Defaultbackground>
        {renderHeader()}
        <BlankSpace height={hp(2)} />
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1 }}>
          <View style={{ width: wp(90) }}>
            <ClockInCard
              showClockModal={modalVisible}
              setShowClockModal={setModalVisible}
            />
            <BlankSpace height={hp(3)} />
            <EmergencyCard />
            <BlankSpace height={hp(3)} />
            <CategoryHeader
              headText={'New Assigned Shift'}
              renderComponent={
                <Carousel
                  loading={isPendingPendingAppointment}
                  data={pendingAppointment}
                  renderItem={({ item }: { item: any }) => (
                    <AppointmentCard
                      cardWidth={wp(80)} />
                  )}
                  itemWidth={wp(80)}
                  space={60}
                />

                // <View style={{
                //   height:hp(30),
                //   flex:1, justifyContent:'center', alignItems:'center'

                // }}>
                //   <CustomText text={'No data found'} />
                // </View>
              }
              onPressViewAll={() =>
                navigation.navigate(Screens.NewAssignedShiftScreen)
              }
            />
            <BlankSpace height={hp(3)} />
            <CustomText
              text={'Current Shift'}
              fontSize={textSize.small_5x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_014}
            />
            <BlankSpace height={hp(2)} />
            <CurrentShiftCard />
            <BlankSpace height={hp(3)} />
            <CategoryHeader
              headText={'Upcoming Shifts'}
              renderComponent={
                <Carousel
                  loading={isPendingUpcomingAppointment}
                  data={upcomingAppointment}
                  renderItem={({ item }: { item: any }) => (
                    <UpcomingSiftCard cardWidth={wp(80)} />
                  )}
                  itemWidth={wp(80)}
                />
              }
              onPressViewAll={() =>
                navigation.navigate(Screens.UpcomingShiftScreen)
              }
            />
            <BlankSpace height={hp(3)} />
            <CategoryHeader
              headText={'Certificate'}
              hideViewAllBtn
              renderComponent={
                <Carousel
                  data={[1, 3, 4, 5]}
                  renderItem={({ item }: { item: any }) => (
                    <CertificateCard cardWidth={wp(37)} />
                  )}
                  itemWidth={wp(37)}
                />
              }
            />
          </View>
          <BlankSpace height={hp(3)} />
        </ScrollView>
      </Defaultbackground>

      <RBSheetWrapper
        height={hp(30)}
        visible={modalVisible}
        onClose={() => setModalVisible(false)}>
        <View>
          <CustomText
            text={'Enter Verification Code'}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={textSize.medium_3x}
            color={'black'}
            style={{ textAlign: 'center', marginTop: hp(2) }}
          />
          <BlankSpace height={hp(4)} />
          <CustomText
            text={'Verification code'}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={textSize.small_4x}
            color={Colors.secondary_003}
            style={{ textAlign: 'center' }}
          />
          <BlankSpace height={hp(1)} />
          {renderTPINInput(true)}
          <BlankSpace height={hp(3)} />
          <Button
            title={'Verify'}
            width={wp(90)}
            height={hp(6.9)}
            variant={ButtonVariant.defaultBackground}
            onPress={() => setModalVisible(false)}
            titleSize={useSize().getSize(SizeType.small_4x)}
            style={{ alignSelf: 'center' }}
          />
        </View>
      </RBSheetWrapper>
    </View>
  );
};

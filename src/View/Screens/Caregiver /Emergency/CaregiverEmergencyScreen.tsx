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
import { useEmergencyAppointments } from '../../../../Utils/apiAppointmentsMethods';
import { useEffect, useState } from 'react';
import { CustomPaginatedFlatList } from '../../../Components/CustomPaginatedFlatList';
import { Schedule } from '../../../../Types/AppointmentSchedule';
// import { Image } from 'react-native-reanimated/lib/typescript/Animated';

const CaregiverEmergencyScreen = () => {
  const { hp, wp } = useResponsive();
  const Colors = useColor();
  const styles = makeStyles(Colors, hp, wp);
  const { getSize } = useSize();

  //Redux
  const access_token = useAppSelector((state) => state.AuthSlice.TOKEN);
  const emergencyAppointment = useAppSelector((state) => state.AppointmentSlice.EMERGENCY_APPOINTMENT);


  const { schedules: emergencyAppointmentSchedule, pagination: paginationForEmergencyAppointment } = emergencyAppointment;

  //Fetching
  const { fetchEmergencyAppointments, isFetchingEmergencyAppointments, currentPage } = useEmergencyAppointments(access_token);

  //State
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    fetchEmergencyAppointments({ page: 1, limit: 5 })
  }, [])




  //Handel the refresh
  const handelRefresh = () => {
    setIsRefreshing(true)
    fetchEmergencyAppointments({ page: 1, limit: 5 })
  }

  //Handel the refresh state change
  useEffect(() => {
    if (!isFetchingEmergencyAppointments && isRefreshing) {
      setIsRefreshing(false);
    }
  }, [isFetchingEmergencyAppointments, isRefreshing]);

  return (
    <Defaultbackground isFullWidthEnabled>
      <StatusBar backgroundColor="white" barStyle="dark-content" />
      {/* <BlankSpace height={hp(2)} /> */}
      <View style={styles.headerWrapper}>
        <CommonHeader title={'Emergency'} isBack mainContainerStyle={{ top: 0 }} />
      </View>
      <BlankSpace height={hp(3)} />
      {/* <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>


        <CustomImage
          source={images.emergencyShadowIcon}
          height={wp(40)}
          width={wp(40)}
          resizeMode="stretch"
          onPress={() => { }}
        />



        <View style={{ paddingTop: hp(10) }}>

          <View style={{ position: 'absolute', alignSelf: 'center', zIndex: 90 }}>
            <CustomImage
              source={images.emptyProfile}
              height={hp(9.4)}
              width={hp(9.4)}
              resizeMode="cover"
              onPress={() => { }}
              style={{ position: 'absolute', top: 40, }}
            />
         
          </View>




          <LinearGradientWrapper
            colors={[Colors.secondary_031, Colors.secondary_032]}
            style={{
              borderRadius: wp(5),
              padding: wp(5), alignItems: 'center'
            }}>



            <BlankSpace height={hp(6)} />

            <CustomText
              text="Denim Zain"
              fontSize={textSize.small_4x}
              fontFamily={FontsVariant.FigtreeBold}
              color={Colors.secondary_001}
            />

            <BlankSpace height={hp(1.5)} />

            <View style={styles.rowWrapper}>
              <CustomText
                text="Service Type:"
                fontSize={textSize.small_4x}
                fontFamily={FontsVariant.FigtreeMedium}
                color={Colors.secondary_001}
              />
              <BlankSpace width={wp(2)} />
              <CustomText
                text="Home Therapy"
                fontSize={textSize.small_4x}
                fontFamily={FontsVariant.FigtreeBold}
                color={Colors.secondary_001}
              />
            </View>

            <BlankSpace height={hp(1.5)} />

            <View style={styles.dateTimeContainer}>
              <View style={styles.dateRow}>
                <CustomImage
                  source={require('../../../../Assets/Images/fill_calender_white.png')}
                  height={wp(5.5)}
                  width={wp(5.5)}
                  resizeMode="contain"
                />
                <BlankSpace width={wp(2)} />
                <CustomText
                  text="23rd Mar, 2025"
                  fontSize={textSize.small_3x}
                  fontFamily={FontsVariant.FigtreeRegular}
                  color={Colors.secondary_001}
                />
              </View>

              <View style={styles.timeRow}>
               
                <Image
                  source={require('../../../../Assets/Images/clock.png')}
                  style={{
                    height: wp(5.5),
                    width: wp(5.5),
                  }}
                  resizeMode="contain"
                  tintColor={Colors.secondary_001}
                />
                <BlankSpace width={wp(2)} />
                <CustomText
                  text="2:00 PM"
                  fontSize={textSize.small_3x}
                  fontFamily={FontsVariant.FigtreeRegular}
                  color={Colors.secondary_001}
                />
              </View>
            </View>

            <BlankSpace height={hp(1.5)} />

            <Button
              titleSize={getSize(SizeType.small_4x)}
              height={hp(6.2)}
              width={wp(82)}
              isButtonDisabled={false}
              title={'Accept'}
              variant={ButtonVariant.whiteBackground}
              onPress={() => { }}
            />

            <BlankSpace height={hp(2)} />
          </LinearGradientWrapper>


        </View>

        <BlankSpace height={hp(2)} />

        <View style={styles.infoBox}>
          {[{ label: 'Gender', value: 'Female' }, { label: 'Patient Age', value: '56' }, { label: 'Location', value: 'Indore, Madhya pradesh' }, { label: 'Phone No.', value: '5465212584' }, { label: 'Phone No.', value: '5465212584' }].map((item, index) => (
            <View key={index}>
              <View style={styles.infoRow}>
                <CustomText
                  text={item.label}
                  fontSize={textSize.small_3x}
                  fontFamily={FontsVariant.FigtreeRegular}
                  color={Colors.secondary_004}
                />
                <BlankSpace height={hp(1)} />
                <CustomText
                  text={item.value}
                  fontSize={textSize.small_4x}
                  fontFamily={FontsVariant.FigtreeMedium}
                  color={Colors.secondary_006}
                />
              </View>
              {index < 4 && <View style={styles.divider} />}
            </View>
          ))}
        </View>

        <BlankSpace height={hp(2)} />
      </ScrollView> */}


      <CustomPaginatedFlatList
        data={emergencyAppointmentSchedule}
        renderItem={({ item }: { item: Schedule }) => (
          <View style={{ width: '100%', alignItems: 'center' }}>
            <EmergencyCard />
            <BlankSpace height={hp(1.5)} />
          </View>
        )}
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          alignItems: 'center',
          paddingVertical: hp(2),
        }}
        isLoading={isFetchingEmergencyAppointments && !isRefreshing}
        isRefreshing={isRefreshing}
        onRefresh={handelRefresh}
        onEndReached={() => {
          if (isFetchingEmergencyAppointments) return;
          if (currentPage > paginationForEmergencyAppointment.total_pages) {
            return;
          }
          fetchEmergencyAppointments({ page: currentPage + 1, limit: 5 })
        }}
      />


    </Defaultbackground>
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

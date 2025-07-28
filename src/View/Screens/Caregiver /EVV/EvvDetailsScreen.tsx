import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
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
import RBSheetWrapper from '../../../../Adapter/BottomSheet/RBSheetWraper';
import { useEffect, useState } from 'react';
// import { useGetEVVAPI } from '../../../../Utils/apiAppointmentsMethods';
import { useAppSelector } from '../../../../Adapter/Redux/Store/useAppSelector';

const EvvDetailsScreen = () => {
  const { hp, wp } = useResponsive();
  const Colors = useColor();
  const styles = makeStyles(Colors, hp, wp);
  const [modalVisible, setModalVisible] = useState(false);

  const access_token = useAppSelector((state) => state.AuthSlice.TOKEN);
  // const { getCaregiverEvv, isCaregiverEvv } = useGetEVVAPI();

  const [evvData, setEvvData] = useState<any[]>([]); // Adjust type based on ScheduleResponse["data"]

  const start_date = '2025-01-08';
  const end_date = '2025-01-23';

  // useEffect(() => {
  //   const fetchEvvDetails = async () => {
  //     try {
  //       const startDate = '2025-08-01';
  //       const endDate = '2025-09-01';

  //       await getCaregiverEvv({
  //         accessToken: access_token,
  //         start_date: startDate,
  //         end_date: endDate,
  //         body: {},
  //       });
  //     } catch (error) {
  //       console.error('EVV API Error:', error);
  //     }
  //   };

  //   fetchEvvDetails();
  // }, [access_token]);

  const serviceItem = [
    'Bathing & Grooming',
    'Light Housekeeping',
    'Dressing',
    'Bathing',
  ];

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={Colors.secondary_050} barStyle="dark-content" />
      <BlankSpace height={hp(2)} />
      <CommonHeader title="EVV Details" isBack mainContainerStyle={{ top: 0 }} />
      <BlankSpace height={hp(3)} />

      <View style={styles.scrollContent}>
        <View style={styles.dateCard}>
          <View style={styles.dateCardIcons}>
            <CustomImage source={require('../../../../Assets/Images/backarrow.png')} resizeMode="contain" height={wp(5)} width={wp(5)} />
            <BlankSpace width={wp(2)} />
            <CustomImage source={require('../../../../Assets/Images/calender.png')} resizeMode="contain" height={wp(5)} width={wp(5)} />
            <BlankSpace width={wp(2)} />
            <CustomImage source={require('../../../../Assets/Images/rightarrow.png')} resizeMode="contain" height={wp(5)} width={wp(5)} />
          </View>
          <View style={styles.dateRangeWrapper}>
            <CustomText
              text={`8th Jan, 2025   -   23rd Jan, 2025`}
              fontSize={textSize.small_4x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_006}
            />
          </View>
        </View>

        <BlankSpace height={hp(2)} />

        {/* {isCaregiverEvv ? (
          <ActivityIndicator size="large" color={Colors.secondary_065} />
        ) : ( */}
          <FlatList
            data={evvData}
            keyExtractor={(_, index) => index.toString()}
            renderItem={({ item }) => (
              <View style={styles.dayRow}>
                <View style={styles.dayInfo}>
                  <CustomText
                    text={item.day}
                    fontSize={textSize.small_4x}
                    fontFamily={FontsVariant.FigtreeMedium}
                    color={Colors.secondary_006}
                  />
                  <CustomText
                    text={item.date}
                    fontSize={textSize.small_4x}
                    fontFamily={FontsVariant.FigtreeMedium}
                    color={Colors.secondary_006}
                  />
                </View>

                {item.isOff ? (
                  <View style={styles.offCard}>
                    <CustomText
                      text={'Off'}
                      fontSize={textSize.small_4x}
                      fontFamily={FontsVariant.FigtreeMedium}
                      color={Colors.secondary_006}
                    />
                  </View>
                ) : (
                  <View style={styles.detailsContainer}>
                    <View style={styles.timeRangeCard}>
                      <View style={styles.timeBlock}>
                        <CustomText
                          text={item.startTime}
                          fontSize={textSize.small_2x}
                          fontFamily={FontsVariant.FigtreeMedium}
                          color={Colors.secondary_003}
                        />
                        <BlankSpace height={hp(0.5)} />
                        <CustomText
                          text={'Start'}
                          fontSize={textSize.small_2x}
                          fontFamily={FontsVariant.FigtreeRegular}
                          color={Colors.secondary_004}
                        />
                      </View>
                      <View style={styles.dashWrapper}>
                        <View style={styles.dash} />
                      </View>
                      <View style={styles.timeBlock}>
                        <CustomText
                          text={item.endTime}
                          fontSize={textSize.small_2x}
                          fontFamily={FontsVariant.FigtreeMedium}
                          color={Colors.secondary_003}
                        />
                        <BlankSpace height={hp(0.5)} />
                        <CustomText
                          text={'End'}
                          fontSize={textSize.small_2x}
                          fontFamily={FontsVariant.FigtreeRegular}
                          color={Colors.secondary_004}
                        />
                      </View>
                    </View>

                    <BlankSpace width={wp(2)} />
                    <View style={styles.hoursWorkedCard}>
                      <CustomText
                        text={item.hoursWorked}
                        fontSize={textSize.small_2x}
                        fontFamily={FontsVariant.FigtreeMedium}
                        color={Colors.default_001}
                      />
                      <BlankSpace height={hp(0.5)} />
                      <CustomText
                        text={'Hrs Worked'}
                        fontSize={textSize.small_2x}
                        fontFamily={FontsVariant.FigtreeRegular}
                        color={Colors.secondary_004}
                      />
                    </View>
                    <BlankSpace width={wp(2)} />
                    <TouchableOpacity onPress={() => setModalVisible(true)} style={styles.showTasksButton}>
                      <CustomText
                        text={'Show tasks'}
                        fontSize={textSize.small_1x}
                        fontFamily={FontsVariant.FigtreeMedium}
                        color={Colors.default_001}
                      />
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            )}
          />
        {/* )} */}

        <BlankSpace height={hp(1)} />
        <View style={styles.shadowWrapper}>
          <LinearGradient colors={[Colors.secondary_031, Colors.secondary_032]} style={styles.card}>
            <CustomText
              text={'Total Working hrs'}
              fontSize={textSize.extraSmall_4x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_001}
            />
            <BlankSpace height={hp(0.5)} />
            <CustomText
              text={'22:00 Hrs'}
              fontSize={textSize.small_2x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_001}
            />
          </LinearGradient>
        </View>
      </View>

      <RBSheetWrapper height={hp(25)} visible={modalVisible} onClose={() => setModalVisible(false)}>
        <View style={{ flex: 1, backgroundColor: Colors.secondary_001, width: '100%' }}>
          <BlankSpace height={hp(0.5)} />
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10 }}>
            <CustomText
              text={'Services of care plans'}
              fontSize={textSize.medium_3x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_014}
            />
            <TouchableOpacity onPress={() => setModalVisible(false)} style={{ position: 'absolute', top: 10, right: 15 }}>
              <CustomImage
                source={require('../../../../Assets/Images/cross_fill_background.png')}
                resizeMode="contain"
                height={wp(8)}
                width={wp(8)}
              />
            </TouchableOpacity>
          </View>

          <FlatList
            data={serviceItem}
            numColumns={3}
            contentContainerStyle={{ paddingHorizontal: wp(4), paddingTop: 10, gap: 10 }}
            columnWrapperStyle={{ justifyContent: 'flex-start', gap: wp(4) }}
            renderItem={({ item }) => (
              <View
                style={{
                  borderWidth: 1,
                  padding: 10,
                  backgroundColor: Colors.secondary_051,
                  borderColor: Colors.default_001,
                  borderRadius: 8,
                }}>
                <CustomText
                  text={item}
                  fontSize={textSize.small_1x}
                  fontFamily={FontsVariant.FigtreeMedium}
                  color={Colors.default_001}
                />
              </View>
            )}
          />
        </View>
      </RBSheetWrapper>
    </View>
  );
};

export default EvvDetailsScreen;

const makeStyles = (
  Colors: ColorObject,
  hp: (i: number) => number,
  wp: (i: number) => number,
) =>
  StyleSheet.create({
    shadowWrapper: {
      borderRadius: 10,
      width: '30%',
      backgroundColor: Colors.secondary_052,
    },
    card: {
      width: '100%',
      borderRadius: 10,
      padding: 13,
      bottom: 5,
    },
    container: {
      backgroundColor: Colors.secondary_050,
      flex: 1,
    },
    headerWrapper: {
      marginTop: 0,
    },
    scrollContent: {
      width: '100%',
      paddingHorizontal: wp(4.5),
    },
    dateCard: {
      height: hp(8),
      width: '100%',
      borderRadius: 15,
      borderWidth: 1,
      borderColor: Colors.secondary_040,
      shadowColor: Colors.default_001,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 1,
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
    },
    dateRangeWrapper: {
      flexDirection: 'row',
      flex: 1.4,
    },
    dayRow: {
      height: hp(6.3),
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 10,
    },
    dayInfo: {
      flex: 0.3,
      paddingLeft: 5,
    },
    offCard: {
      flex: 1.6,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: Colors.secondary_040,
      height: hp(6.3),
      justifyContent: 'center',
      alignItems: 'center',
    },
    detailsContainer: {
      flex: 1.6,
      height: hp(6.3),
      flexDirection: 'row',
    },
    timeRangeCard: {
      flex: 0.8,
      borderWidth: 1,
      flexDirection: 'row',
      borderRadius: 10,
      borderColor: Colors.secondary_040,
      padding: 8,
    },
    timeBlock: {
      flex: 1,
    },
    dashWrapper: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dash: {
      width: wp(5),
      height: 1,
      backgroundColor: Colors.secondary_004,
      // marginRight: wp(5),
    },
    hoursWorkedCard: {
      flex: 0.5,
      borderWidth: 1,
      borderRadius: 10,
      borderColor: Colors.secondary_040,
      padding: 8,
    },
    showTasksButton: {
      flex: 0.6,
      borderWidth: 1,
      borderRadius: 10,
      borderColor: Colors.default_001,
      alignItems: 'center',
      justifyContent: 'center',
      height: 30,
      alignSelf: 'center',
    },
  });

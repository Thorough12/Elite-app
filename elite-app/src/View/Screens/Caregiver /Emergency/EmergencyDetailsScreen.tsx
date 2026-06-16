/* eslint-disable react-native/no-inline-styles */
/* eslint-disable react/react-in-jsx-scope */
import { Image, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { useResponsive } from '../../../../Controller/Styles/useResponsive';
import { useColor } from '../../../../Model/Color/useColor';
import { ColorObject } from '../../../../Model/Color/ColorName';
import Defaultbackground from '../../../Components/Defaultbackground';
import { SizeType, useSize } from '../../../../Utils/useSize';
import CommonHeader from '../../../Components/CommonHeader';
import { BlankSpace } from '../../../Components/BlankSpace';
import { CustomImage } from '../../../Components/CustomImage';
import { images } from '../../../../Utils/ImagePath';
import LinearGradientWrapper from '../../../../Utils/LinearGradientWrapper';
import { CustomText } from '../../../Components/CustomText';
import { textSize } from '../../../../Utils/textSize';
import { FontsVariant } from '../../../../Utils/fontsVariant';
import { Button, ButtonVariant } from '../../../Components/Button';
import { useAppSelector } from '../../../../Adapter/Redux/Store/useAppSelector';
import { ScheduleDay } from '../../../../Types/AppointmentSchedule';
import {
  capitalizeFirstLetter,
  convertToFancyDate,
  convertToScheduleDaysMap,
  formatToAmPm,
  formatToAmPmFromUTC,
  formatToMMDDYYYY,
  getAgeFromDOB,
} from '../../../../Utils/utilsMethods';
import { ProfileDetailsListCard } from '../../../Components/ProfileDetailsListCard';
import { useScheduleAcceptOrRejectAPI } from '../../../../Utils/apiAppointmentsMethods';
import { colorLog } from '../../../../Utils/colorLog';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../../../Types/types';
import { useTranslate } from '../../../../i18n/useTranslate';
import { lngKey } from '../../../../i18n/lngKey';
import { getResponsiveValue } from '../../../../Controller/Styles/useResponsive';
import { WWAnimatedView } from '../../../Components/atoms';

export const EmergencyDetailsScreen = () => {
  const { hp, wp } = useResponsive();
  const Colors = useColor();
  const styles = makeStyles(Colors, hp, wp);
  const { getSize } = useSize();
  const { translate } = useTranslate();
  const navigation = useNavigation<NavigationProp>();

  const appointmentDetails = useAppSelector(
    state => state.AppointmentSlice.APPOINTMENT_DETAILS,
  );
  const access_token = useAppSelector(state => state.AuthSlice.access_token);

  const { schedule, care_plan } = appointmentDetails;

  const { scheduleAcceptOrReject, isAcceptingOrRejecting } =
    useScheduleAcceptOrRejectAPI(access_token);

  return (
    <Defaultbackground isFullWidthEnabled>
      <StatusBar backgroundColor="white" barStyle="dark-content" />

      <View style={styles.headerWrapper}>
        <CommonHeader
          title={translate(lngKey.Emergency)}
          isBack
          mainContainerStyle={{ top: 0 }}
        />
      </View>
      <BlankSpace height={hp(2)} />
      <ScrollView
        style={{ width: wp(100) }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <WWAnimatedView type="zoomIn">
          <CustomImage
            source={images.emergencyShadowIcon}
            height={wp(40)}
            width={wp(40)}
            resizeMode="stretch"
            onPress={() => { }}
          />
        </WWAnimatedView>

        <View style={{ paddingTop: hp(10) }}>
          <View style={{ position: 'absolute', alignSelf: 'center', zIndex: 90 }}>
            <WWAnimatedView type="zoomIn" delay={200}>
              <CustomImage
                source={
                  schedule?.client_photo != ''
                    ? { uri: schedule?.client_photo }
                    : images.emptyProfile
                }
                height={hp(9.4)}
                width={hp(9.4)}
                resizeMode="cover"
                onPress={() => { }}
                style={{ position: 'absolute', top: 40, borderRadius: hp(9.4) / 2 }}
              />
            </WWAnimatedView>
          </View>

          <WWAnimatedView type="fadeIn" delay={300}>
            <LinearGradientWrapper
              colors={[Colors.secondary_031, Colors.secondary_032]}
              style={{
                borderRadius: wp(5),
              }}>
              <View style={{ padding: wp(5), alignItems: 'center', }}>
                <BlankSpace height={hp(5)} />

                <CustomText
                  text={schedule?.client_name || translate(lngKey.NoDataFound)}
                  fontSize={textSize.small_4x}
                  fontFamily={FontsVariant.FigtreeBold}
                  color={Colors.secondary_001}
                />

                <BlankSpace height={hp(1.5)} />

                <View style={styles.rowWrapper}>
                  <CustomText
                    text={translate(lngKey.ServiceType)}
                    fontSize={textSize.small_4x}
                    fontFamily={FontsVariant.FigtreeMedium}
                    color={Colors.secondary_001}
                  />
                  <BlankSpace width={wp(2)} />
                  <CustomText
                    text={schedule?.service_type || translate(lngKey.NoDataFound)}
                    fontSize={textSize.small_4x}
                    fontFamily={FontsVariant.FigtreeBold}
                    color={Colors.secondary_001}
                  />
                </View>

                <BlankSpace height={hp(1.5)} />

                {schedule?.schedule_days?.map((item: ScheduleDay) => {
                  return (
                    <View style={styles.dateTimeContainer}>
                      <View style={styles.dateRow}>
                        <CustomImage
                          source={require('../../../../Assets/Images/fill_calender_white.png')}
                          height={wp(5.5)}
                          width={wp(5.5)}
                          resizeMode="contain"
                        />
                        <BlankSpace width={wp(2)} />

                        {
                          schedule?.type === 'Recurring Schedule' ? (
                            <CustomText
                              text={`${item?.day}`}
                              fontSize={getResponsiveValue(textSize.small_3x, textSize.small_3x, textSize.small_3x, textSize.small_3x)}
                              fontFamily={FontsVariant.FigtreeRegular}
                              color={Colors.secondary_001}
                            />
                          ) : (
                            <CustomText
                              text={formatToMMDDYYYY(item?.date)}
                              fontSize={getResponsiveValue(textSize.small_3x, textSize.small_3x, textSize.small_1x, textSize.small_1x)}
                              fontFamily={FontsVariant.FigtreeRegular}
                              color={Colors.secondary_001}
                            />
                          )
                        }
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
                          text={formatToAmPmFromUTC(item?.start_time)}
                          fontSize={getResponsiveValue(textSize.small_3x, textSize.small_3x, textSize.small_1x, textSize.small_1x)}
                          fontFamily={FontsVariant.FigtreeRegular}
                          color={Colors.secondary_001}
                        />
                        <CustomText
                          text={` - ${formatToAmPmFromUTC(item?.end_time)}`}
                          fontSize={getResponsiveValue(textSize.small_3x, textSize.small_3x, textSize.small_1x, textSize.small_1x)}
                          fontFamily={FontsVariant.FigtreeRegular}
                          color={Colors.secondary_001}
                        />
                      </View>
                    </View>
                  );
                })}

                <BlankSpace height={hp(1.5)} />

                <Button
                  isButtonLoading={isAcceptingOrRejecting}
                  isButtonDisabled={isAcceptingOrRejecting}
                  titleSize={getResponsiveValue(getSize(SizeType.small_4x), getSize(SizeType.medium_1x), getSize(SizeType.small_4x), getSize(SizeType.medium_3x))}
                  height={getResponsiveValue(hp(6.2), hp(10), hp(6.2), hp(8))}
                  width={wp(82)}
                  title={translate(lngKey.Accept)}
                  variant={ButtonVariant.whiteBackground}
                  onPress={() => {
                    scheduleAcceptOrReject({
                      scheduleId: schedule.id,
                      body: {
                        start_date: schedule?.start_date,
                        end_date: schedule?.end_date,
                        schedule_days: convertToScheduleDaysMap(
                          schedule?.schedule_days,
                        ),
                        schedule_status: 'Accept',
                        reason: '',
                      },
                    })
                      .then(res => {
                        colorLog.green(res);
                        navigation.goBack();
                      })
                      .catch(err => {
                        colorLog.red(err);
                      });
                  }}
                />
                <BlankSpace height={hp(0.5)} />
              </View>
            </LinearGradientWrapper>
          </WWAnimatedView>
        </View>

        <BlankSpace height={hp(2)} />

        <WWAnimatedView type="slideScale" delay={400}>
          <View
            style={{
              backgroundColor: Colors.secondary_060,
              width: wp(90),
              borderRadius: wp(5),
              borderWidth: wp(0.3),
              borderColor: Colors.secondary_022,
              alignSelf: 'center',
            }}>
            <ProfileDetailsListCard
              heading={translate(lngKey.Gender)}
              details={
                capitalizeFirstLetter(schedule?.client_gender) ||
                translate(lngKey.NoDataFound)
              }
            />
            <ProfileDetailsListCard
              heading={translate(lngKey.PatientAge)}
              details={
                getAgeFromDOB(schedule?.client_dob) ||
                translate(lngKey.NoDataFound)
              }
            />
            <ProfileDetailsListCard
              heading={translate(lngKey.Location)}
              details={schedule?.address || translate(lngKey.NoDataFound)}
            />
            <ProfileDetailsListCard
              heading={translate(lngKey.PhoneNo)}
              details={schedule?.client_phone || translate(lngKey.NoDataFound)}
            />
            <ProfileDetailsListCard
              heading={translate(lngKey.Description)}
              details={
                schedule?.client_description || translate(lngKey.NoDataFound)
              }
            />
            <ProfileDetailsListCard
              heading={translate(lngKey.SpecialNote)}
              details={schedule?.special_note || translate(lngKey.NoDataFound)}
            />
          </View>
        </WWAnimatedView>

        <BlankSpace height={hp(2)} />
      </ScrollView>
    </Defaultbackground>
  );
};

const makeStyles = (Colors: ColorObject, hp: any, wp: any) =>
  StyleSheet.create({
    scrollContent: {
      flexGrow: 1,
      alignItems: 'center',
      width: '100%',
      justifyContent: 'center',
      // paddingHorizontal: wp(4.5),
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
      height: getResponsiveValue(hp(5.3), hp(5.3), hp(6), hp(5.3)),
      backgroundColor: Colors.secondary_049,
      // marginHorizontal: 1,
      borderRadius: 12,
      flexDirection: 'row',
      marginBottom: wp(2),
      padding: wp(3.5),
    },
    dateRow: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      // paddingLeft: 15,
    },
    timeRow: {
      flex: 1.2,
      flexDirection: 'row',
      alignItems: 'center',
    },
  });

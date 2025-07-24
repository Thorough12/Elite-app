import { Image, ScrollView, StatusBar, StyleSheet, View } from "react-native";
import { useResponsive } from "../../../../Controller/Styles/useResponsive";
import { useColor } from "../../../../Model/Color/useColor";
import { ColorObject } from "../../../../Model/Color/ColorName";
import Defaultbackground from "../../../Components/Defaultbackground";
import { SizeType, useSize } from "../../../../Utils/useSize";
import CommonHeader from "../../../Components/CommonHeader";
import { BlankSpace } from "../../../Components/BlankSpace";
import { CustomImage } from "../../../Components/CustomImage";
import { images } from "../../../../Utils/ImagePath";
import LinearGradientWrapper from "../../../../Utils/LinearGradientWrapper";
import { CustomText } from "../../../Components/CustomText";
import { textSize } from "../../../../Utils/textSize";
import { FontsVariant } from "../../../../Utils/fontsVariant";
import { Button, ButtonVariant } from "../../../Components/Button";
import { useAppSelector } from "../../../../Adapter/Redux/Store/useAppSelector";
import { ScheduleDay } from "../../../../Types/AppointmentSchedule";
import { capitalizeFirstLetter, convertToFancyDate, convertToScheduleDaysMap, formatToAmPm, getAgeFromDOB } from "../../../../Utils/utilsMethods";
import { ProfileDetailsListCard } from "../../../Components/ProfileDetailsListCard";
import { useScheduleAcceptOrRejectAPI } from "../../../../Utils/apiAppointmentsMethods";
import { colorLog } from "../../../../Utils/colorLog";
import { useNavigation } from "@react-navigation/native";
import { NavigationProp } from "../../../../Types/types";

export const EmergencyDetailsScreen = () => {

    const { hp, wp } = useResponsive();
    const Colors = useColor();
    const styles = makeStyles(Colors, hp, wp);
    const { getSize } = useSize();
    const navigation = useNavigation<NavigationProp>();


    const appointmentDetails = useAppSelector((state) => state.AppointmentSlice.APPOINTMENT_DETAILS);
    const access_token = useAppSelector((state) => state.AuthSlice.access_token);

    const { schedule, care_plan } = appointmentDetails

    const { scheduleAcceptOrReject, isAcceptingOrRejecting } = useScheduleAcceptOrRejectAPI(access_token);

    return (
        <Defaultbackground isFullWidthEnabled>
            <StatusBar backgroundColor="white" barStyle="dark-content" />

            <View style={styles.headerWrapper}>
                <CommonHeader title={'Emergency'} isBack mainContainerStyle={{ top: 0 }} />
            </View>
            <BlankSpace height={hp(2)} />
            <ScrollView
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
                            source={schedule?.client_photo != "" ? { uri: schedule?.client_photo } : images.emptyProfile}
                            height={hp(9.4)}
                            width={hp(9.4)}
                            resizeMode="cover"
                            onPress={() => { }}
                            style={{ position: 'absolute', top: 40, borderRadius: hp(9.4) / 2 }}
                        />

                    </View>

                    <LinearGradientWrapper
                        colors={[Colors.secondary_031, Colors.secondary_032]}
                        style={{
                            borderRadius: wp(5),
                            padding: wp(5), alignItems: 'center'
                        }}>

                        <BlankSpace height={hp(5)} />

                        <CustomText
                            text={schedule?.client_name || ""}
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
                                text={schedule?.service_type || ""}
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
                                        <CustomText
                                            text={convertToFancyDate(item?.date)}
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
                                            text={formatToAmPm(item?.start_time)}
                                            fontSize={textSize.small_3x}
                                            fontFamily={FontsVariant.FigtreeRegular}
                                            color={Colors.secondary_001}
                                        />
                                        <CustomText
                                            text={` - ${formatToAmPm(item?.end_time)}`}
                                            fontSize={textSize.small_3x}
                                            fontFamily={FontsVariant.FigtreeRegular}
                                            color={Colors.secondary_001}
                                        />
                                    </View>
                                </View>
                            )
                        })}

                        <BlankSpace height={hp(1.5)} />

                        <Button
                            isButtonLoading={isAcceptingOrRejecting}
                            isButtonDisabled={isAcceptingOrRejecting}
                            titleSize={getSize(SizeType.small_4x)}
                            height={hp(6.2)}
                            width={wp(82)}
                            title={'Accept'}
                            variant={ButtonVariant.whiteBackground}
                            onPress={() => {
                                scheduleAcceptOrReject({
                                    scheduleId: schedule.id,
                                    body: {
                                        start_date: schedule?.start_date,
                                        end_date: schedule?.end_date,
                                        schedule_days: convertToScheduleDaysMap(schedule?.schedule_days),
                                        schedule_status: 'Accept',
                                        reason: ''
                                    },
                                }).then((res) => {
                                    colorLog.green(res);
                                    navigation.goBack();

                                }).catch((err) => {
                                    colorLog.red(err);
                                    
                                });
                            }}
                        />

                        <BlankSpace height={hp(0.5)} />
                    </LinearGradientWrapper>


                </View>

                <BlankSpace height={hp(2)} />



                <View style={{
                    backgroundColor: Colors.secondary_060,
                    width: wp(90),
                    borderRadius: wp(5),
                    borderWidth: wp(0.3),
                    borderColor: Colors.secondary_022,
                    alignSelf: 'center',
                }}>
                    <ProfileDetailsListCard
                        heading={'Gender'}
                        details={capitalizeFirstLetter(schedule?.client_gender) || ''}
                    />
                    <ProfileDetailsListCard
                        heading={'Patient Age'}
                        details={getAgeFromDOB(schedule?.client_dob) || ''}
                    />
                    <ProfileDetailsListCard
                        heading={'Location'}
                        details={schedule?.address || ''}
                    />
                    <ProfileDetailsListCard
                        heading={'Phone No.'}
                        details={schedule?.client_phone || ''}
                    />
                    <ProfileDetailsListCard
                        heading={'Description'}
                        details={schedule?.client_description || ''}
                    />
                    <ProfileDetailsListCard
                        heading={'Special Note'}
                        details={schedule?.special_note || ''}
                    />
                </View>

                <BlankSpace height={hp(2)} />
            </ScrollView>





        </Defaultbackground>
    );
}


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
            // marginHorizontal: 1,
            borderRadius: 12,
            flexDirection: 'row',
            marginBottom: wp(2),
            padding: wp(3.5)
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
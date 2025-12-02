import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useResponsive } from '../../Controller/Styles/useResponsive';
import { ColorObject } from '../../Model/Color/ColorName';
import { useColor } from '../../Model/Color/useColor';
import { textSize } from '../../Utils/textSize';
import { FontsVariant } from '../../Utils/fontsVariant';
import { SizeType, useSize } from '../../Utils/useSize';
import { images } from '../../Utils/ImagePath';
import { Screens } from '../../Adapter/Navigation/screenTypes';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../Types/types';
import { useAppDispatch } from '../../Adapter/Redux/Store/useAppDispatch';
import { setAppointmentDetails } from '../../Model/Appointment/appointmentSlice';
import { ScheduleDay, ScheduleDetails } from '../../Types/AppointmentSchedule';
import { useTranslate } from '../../i18n/useTranslate';
import { lngKey } from '../../i18n/lngKey';
import { CustomText } from './CustomText';
import { BlankSpace } from './BlankSpace';
import { CustomImage } from './CustomImage';
import { Button, ButtonVariant } from './Button';
import { formatDate, formatToAmPm } from '../../Utils/utilsMethods';
import { MyEmergencyContent, MyEmergencyDetails } from '../../Types/MyEmergencyType';
import { getResponsiveValue } from '../../Controller/Styles/useResponsive';

const EmergencyCardForClient = ({
    item,
}: {
    item: MyEmergencyDetails;
}) => {
    const { wp, hp } = useResponsive();
    const Colors = useColor();
    const styles = makeStyles(Colors, hp, wp);
    const { translate } = useTranslate();

    // State to control showing all items or just first 2
    const [showAllItems, setShowAllItems] = useState(false);

    // Determine which items to show
    const scheduleItems = item?.schedule_days || [];
    const displayItems = showAllItems ? scheduleItems : scheduleItems.slice(0, 2);
    const hasMoreItems = scheduleItems.length > 2;

    const renderScheduleItem = (scheduleItem: ScheduleDay, index: number) => (
        <View key={index} style={styles.dateTimeContainer}>
            <View style={styles.dateRow}>
                <CustomImage
                    source={require('../../Assets/Images/calender.png')}
                    height={getResponsiveValue(wp(5.5), wp(5.5), hp(5.5), hp(5.5))}
                    width={getResponsiveValue(wp(5.5), wp(5.5), wp(5.5), wp(5.5))}
                    resizeMode="contain"
                />
                <BlankSpace width={getResponsiveValue(wp(2), wp(2), wp(2), wp(2))} />
                <CustomText
                    text={formatDate(scheduleItem?.date)}
                    fontSize={getResponsiveValue(textSize.small_3x, textSize.small_3x, textSize.small_3x, textSize.small_1x)}
                    fontFamily={FontsVariant.FigtreeRegular}
                    color={Colors.secondary_004}
                />
            </View>

            <View style={styles.timeRow}>
                <CustomImage
                    source={require('../../Assets/Images/clock.png')}
                    height={getResponsiveValue(wp(5.5), wp(5.5), hp(5.5), hp(5.5))}
                    width={getResponsiveValue(wp(5.5), wp(5.5), wp(5.5), wp(5.5))}
                    resizeMode="contain"
                />
                <BlankSpace width={wp(2)} />
                <CustomText
                    text={formatToAmPm(scheduleItem?.start_time)}
                    fontSize={getResponsiveValue(textSize.small_3x, textSize.small_3x, textSize.small_3x, textSize.small_1x)}
                    fontFamily={FontsVariant.FigtreeRegular}
                    color={Colors.secondary_004}
                />
            </View>

            <View style={styles.timeRow}>
                <CustomImage
                    source={require('../../Assets/Images/clock.png')}
                    height={getResponsiveValue(wp(5.5), wp(5.5), hp(5.5), hp(5.5))}
                    width={getResponsiveValue(wp(5.5), wp(5.5), wp(5.5), wp(5.5))}
                    resizeMode="contain"
                />
                <BlankSpace width={wp(2)} />
                <CustomText
                    text={formatToAmPm(scheduleItem?.end_time)}
                    fontSize={getResponsiveValue(textSize.small_3x, textSize.small_3x, textSize.small_3x, textSize.small_1x)}
                    fontFamily={FontsVariant.FigtreeRegular}
                    color={Colors.secondary_004}
                />
            </View>
        </View>
    );

    return (
        <LinearGradient
            colors={[Colors.secondary_037, Colors.secondary_038]}
            style={[styles.cardContainer]}>

            <View style={{ padding: wp(3) }}>
                <BlankSpace height={hp(1)} />
                <View style={styles.locationRow}>
                    <CustomImage
                        source={require('../../Assets/Images/map-pin-fill.png')}
                        height={getResponsiveValue(wp(5), wp(5), wp(5), hp(6))}
                        width={getResponsiveValue(wp(5), wp(5), wp(5), wp(5))}
                        resizeMode="contain"
                    />
                    <BlankSpace width={wp(2)} />
                    <CustomText
                        numberOfLines={2}
                        text={item?.address || ''}
                        fontSize={getResponsiveValue(textSize.small_3x, textSize.small_3x, textSize.small_3x, textSize.small_1x)}
                        fontFamily={FontsVariant.FigtreeRegular}
                        color={Colors.secondary_004}
                        style={{ width: '90%' }}
                    />
                </View>


                <BlankSpace height={hp(2)} />

                <View style={{ flexDirection: 'row', paddingHorizontal: 6, alignItems: 'center' }}>
                    <View style={{ flex: 1.1 }}>
                        <CustomText
                            text={`${translate(lngKey.EmergencyCreatedAt)}:`}
                            fontSize={getResponsiveValue(textSize.small_4x, textSize.small_4x, textSize.small_4x, textSize.small_1x)}
                            fontFamily={FontsVariant.FigtreeRegular}
                            color={Colors.secondary_004}
                        />
                    </View>
                    <BlankSpace width={wp(2)} />
                    <View style={{ flex: 1.5 }}>
                        <CustomText
                            numberOfLines={2}
                            text={formatDate(item?.created_at)}
                            fontSize={getResponsiveValue(textSize.small_3x, textSize.small_3x, textSize.small_3x, textSize.small_1x)}
                            fontFamily={FontsVariant.FigtreeRegular}
                            color={Colors.secondary_004}
                            style={{ width: '90%' }}
                        />
                    </View>
                </View>

                <BlankSpace height={hp(2)} />

                {scheduleItems.length > 0 ? (
                    <View style={{ width: getResponsiveValue(wp(88), wp(88), wp(88), wp(90)) }}>
                        {displayItems.map((scheduleItem: ScheduleDay, index: number) =>
                            renderScheduleItem(scheduleItem, index)
                        )}

                        {/* See More/See Less Button */}
                        {hasMoreItems && (
                            <View style={styles.seeMoreContainer}>
                                <TouchableOpacity
                                    style={styles.seeMoreButton}
                                    onPress={() => setShowAllItems(!showAllItems)}
                                >
                                    <CustomText
                                        text={showAllItems
                                            ? translate(lngKey.SeeLess)
                                            : `${translate(lngKey.SeeMore)} (${scheduleItems.length - 2})`
                                        }
                                        fontSize={getResponsiveValue(textSize.small_3x, textSize.small_3x, textSize.small_3x, textSize.small_1x)}
                                        fontFamily={FontsVariant.FigtreeMedium}
                                        color={Colors.secondary_004}
                                    />

                                </TouchableOpacity>
                            </View>
                        )}
                    </View>
                ) : (
                    <View style={[styles.dateTimeContainer, { justifyContent: 'center' }]}>
                        <CustomText
                            text={translate(lngKey.Noscheduleavailable)}
                            fontSize={getResponsiveValue(textSize.small_3x, textSize.small_3x, textSize.small_3x, textSize.small_1x)}
                            fontFamily={FontsVariant.FigtreeRegular}
                            color={Colors.secondary_004}
                            style={{ alignSelf: 'center' }}
                        />
                    </View>
                )}

                <BlankSpace height={hp(1)} />
            </View>
        </LinearGradient>
    );
};

export default EmergencyCardForClient;

const makeStyles = (
    Colors: ColorObject,
    hp: (i: number) => number,
    wp: (i: number) => number,
) =>
    StyleSheet.create({
        dateTimeContainer: {
            height: getResponsiveValue(hp(5.3), hp(5.3), hp(5.3), hp(10)),
            backgroundColor: Colors.secondary_030,
            borderRadius: 12,
            flexDirection: 'row',
            marginBottom: 5
        },
        dateRow: {
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            paddingLeft: 15,
        },
        timeRow: {
            flex: 0.8,
            flexDirection: 'row',
            alignItems: 'center',
        },
        cardContainer: {
            alignSelf: 'center',
            backgroundColor: 'white',
            borderRadius: 20,
            borderBottomRightRadius: 30,
            borderBottomLeftRadius: 30,
            overflow: 'hidden',
            alignItems: 'center',
            borderRightWidth: 1.5,
            borderLeftWidth: 1.5,
            borderBottomWidth: 3,
            borderTopWidth: 0.8,
            borderColor: Colors.secondary_040,
            elevation: 2,
            shadowColor: Colors.secondary_041,
            shadowOffset: {
                width: 0,
                height: 2,
            },
            shadowOpacity: 0.2,
            shadowRadius: 4,
        },
        // ... (keep all your existing styles)
        gradientHeader: {
            width: '100%',
            height: hp(11),
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            alignItems: 'center',
            paddingTop: 20,
            borderRadius: 20,
        },
        iconCircle: {
            width: 70,
            height: 70,
            backgroundColor: 'white',
            borderRadius: 70 / 2,
            justifyContent: 'center',
            alignItems: 'center',
            elevation: 10,
            shadowColor: Colors.secondary_042,
            shadowOffset: {
                width: 0,
                height: 2,
            },
            shadowOpacity: 0.2,
            shadowRadius: 4,
        },
        profileSection: {},
        locationRow: {
            flexDirection: 'row',
            alignItems: 'center',
        },
        buttonRow: {
            flexDirection: 'row',
            marginTop: 15,
            marginBottom: 20,
            justifyContent: 'space-around',
            width: '100%',
            paddingHorizontal: 15,
        },
        // New styles for See More functionality
        seeMoreContainer: {
            alignItems: 'center',
            marginTop: hp(1),
        },
        seeMoreButton: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: hp(1),
            paddingHorizontal: wp(3),
            backgroundColor: Colors.secondary_030,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: Colors.secondary_040 || Colors.secondary_004,
        },
    });
import { View, StyleSheet, ViewStyle } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import React from 'react';

import { ColorObject } from '../../../Model/Color/ColorName';
import { CustomImage } from '../CustomImage';
import { BlankSpace } from '../BlankSpace';
import { CustomText } from '../CustomText';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { SizeType, useSize } from '../../../Utils/useSize';
import { textSize } from '../../../Utils/textSize';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { Button, ButtonVariant } from '../Button';
import { Schedule } from '../../../Types/AppointmentSchedule';
import { images } from '../../../Utils/ImagePath';
import { formatDate, formatDateToMMDDYYYY, formatToAmPm } from '../../../Utils/utilsMethods';
import { useTranslate } from '../../../i18n/useTranslate';
import { lngKey } from '../../../i18n/lngKey';

const CurrentShiftCard = ({
  item,
  onPress,
  mainContainerStyle,
}: {
  item: Schedule;
  onPress: () => void;
  mainContainerStyle?: ViewStyle;
}) => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const styles = makeStyles(Colors, hp, wp);
  const { getSize } = useSize();
  const { translate } = useTranslate();

  return (
    <LinearGradient
      colors={[Colors.secondary_031, Colors.secondary_032]}
      style={[styles.cardContainer, mainContainerStyle]}>
      <View style={{ padding: 18 }}>
        <View style={styles.profileRow}>
          <CustomImage
            source={
              item?.client_photo != ''
                ? { uri: item?.client_photo }
                : images.emptyProfile
            }
            height={wp(13.3)}
            width={wp(13.3)}
            resizeMode="cover"
            style={styles.profileImage}
          />
          <BlankSpace width={wp(4)} />
          <CustomText
            text={item?.client_name || ''}
            fontSize={textSize.small_4x}
            fontFamily={FontsVariant.FigtreeMedium}
            color={Colors.secondary_001}
          />
        </View>
        <BlankSpace height={hp(1)} />
        <View style={styles.locationRow}>
          <CustomImage
            source={images.whitelocation}
            height={wp(5)}
            width={wp(5)}
            resizeMode="contain"
          />
          <BlankSpace width={wp(2)} />
          <CustomText
            style={{ width: wp(70) }}
            text={item?.address ?? ''}
            fontSize={textSize.small_3x}
            fontFamily={FontsVariant.FigtreeRegular}
            color={Colors.secondary_001}
          />
        </View>
        <BlankSpace height={hp(2)} />

        <View style={styles.dateTimeContainer}>
          <View style={{ flex: 1 }}>
            <CustomText
              text={translate(lngKey.StartTreatment)}
              fontSize={textSize.small_2x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_001}
            />
            <BlankSpace height={hp(1)} />
            <View style={styles.dateRow}>
              <CustomImage
                source={require('../../../Assets/Images/fill_calender_white.png')}
                height={wp(5.1)}
                width={wp(5.1)}
                resizeMode="contain"
              />
              <BlankSpace width={wp(2)} />
              <CustomText
                text={formatDateToMMDDYYYY(item?.start_date)}
                fontSize={textSize.small_3x}
                fontFamily={FontsVariant.FigtreeRegular}
                color={Colors.secondary_001}
              />
            </View>
          </View>
          <View
            style={{
              flex: 0.3,
              justifyContent: 'center',
              alignItems: 'center',
              // backgroundColor:'white'
              // paddingHorizontal:5,
              // marginTop: hp(2.5),
              // backgroundColor:'red'
            }}>
            <View style={{ backgroundColor: 'white', height: 1, width: 15 }} />
          </View>
          <View style={{ flex: 1 }}>
            <CustomText
              text={translate(lngKey.EndTreatment)}
              fontSize={textSize.small_2x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_001}
            />
            <BlankSpace height={hp(1)} />
            <View style={styles.timeRow}>
              <CustomImage
                source={require('../../../Assets/Images/fill_calender_white.png')}
                height={wp(5.1)}
                width={wp(5.1)}
                resizeMode="contain"
              />
              <BlankSpace width={wp(2)} />
              <CustomText
                text={formatDateToMMDDYYYY(item?.end_date)}
                fontSize={textSize.small_3x}
                fontFamily={FontsVariant.FigtreeRegular}
                color={Colors.secondary_001}
              />
            </View>
          </View>
        </View>

        <BlankSpace height={hp(2)} />

        <Button
          titleSize={getSize(SizeType.small_4x)}
          height={hp(4.8)}
          width={'100%'}
          title={translate(lngKey.ViewDetails)}
          variant={ButtonVariant.whiteBackground}
          onPress={onPress}
        />

      </View>
    </LinearGradient>
  );
};

export default CurrentShiftCard;

const makeStyles = (Colors: ColorObject, hp: any, wp: any) =>
  StyleSheet.create({
    cardContainer: {
      backgroundColor: Colors.secondary_028,
      // height: hp(30),
      // width: '100%',
      borderRadius: 25,
      // padding: 18,
      width: wp(85),
    },

    profileRow: {
      flexDirection: 'row',
      alignItems: 'center',
      //   padding: 15,
    },
    profileImage: {
      borderRadius: wp(13.3) / 2,
      borderWidth: 1,
      borderColor: Colors.secondary_001,
      backgroundColor: Colors.secondary_001,
    },

    dateTimeContainer: {
      // height: hp(7),
      backgroundColor: 'rgba(255, 255, 255, 0.13)',
      // marginHorizontal: 15,
      borderRadius: 12,
      flexDirection: 'row',
      padding: 10,
      flex: 1,
    },
    dateRow: {
      // flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
    },
    timeRow: {
      // flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
    },
    locationRow: {
      flexDirection: 'row',
      alignItems: 'center',
      //   paddingHorizontal: 27,
      //   paddingVertical: 13,
    },
    divider: {
      backgroundColor: Colors.secondary_036,
      height: 1,
      marginHorizontal: 15,
    },
    buttonRow: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      width: '100%',
      // paddingHorizontal: 10,
    },
  });

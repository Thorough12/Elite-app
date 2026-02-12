import React, { createRef, useState } from 'react';
import { View, StyleSheet, TextInput, Text } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { CustomText } from '../CustomText';
import { textSize } from '../../../Utils/textSize';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { BlankSpace } from '../BlankSpace';
import { Button, ButtonVariant } from '../Button';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { SizeType, useSize } from '../../../Utils/useSize';
import { ColorObject } from '../../../Model/Color/ColorName';
import RBSheetWrapper from '../../../Adapter/BottomSheet/RBSheetWraper';
import { produce } from 'immer';
import { useApiCheckinTimer } from '../../../Utils/useCheckInOutTimer';
import { formatDateToMMDDYYYY, handleGetCoordinates, handleGetLocation } from '../../../Utils/utilsMethods';
import moment from 'moment';
import { lngKey } from '../../../i18n/lngKey';
import { useTranslate } from '../../../i18n/useTranslate';

type ClockInCardProps = {
  showClockModal: boolean;
  setShowClockModal: (val: any) => void;
  item: {
    checkin: string
    checkin_id: string
    is_logged_in: boolean
    schedule_id: string
  }
};

const ClockInCard = ({ showClockModal, setShowClockModal, item }: ClockInCardProps) => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { getSize } = useSize();
  const { translate } = useTranslate();

  const [loader, setLoader] = useState(false)


  const {
    formattedTime,           // { hours: '00', minutes: '15', seconds: '30' }
    localCheckinTime,        // "10:05 PM" (converted to local)
    elapsedTime,            // 930 seconds
    timezoneInfo,           // { timezone: "Asia/Kolkata", offset: "UTC+05:30" }
    isRunning               // true/false
  } = useApiCheckinTimer(item);





  const styles = makeStyles(Colors, hp, wp);
  return (
    <LinearGradient
      colors={[Colors.secondary_031, Colors.secondary_032]}
      style={styles.container}>
      {/* Top Small Gradient */}
      <LinearGradient
        colors={[Colors.secondary_033, Colors.secondary_034]}
        style={styles.topGradient}>
        <View style={{
          padding: wp(5),
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <CustomText
            text={translate(lngKey.ClockInTime)}
            fontSize={textSize.small_4x}
            fontFamily={FontsVariant.FigtreeMedium}
            color={Colors.secondary_001}
            style={styles.centerText}
          />

          <Text style={{ color: Colors.secondary_001, fontFamily: FontsVariant.FigtreeMedium, fontSize: textSize.small_4x }}>{localCheckinTime}</Text>
        </View>
      </LinearGradient>

      {/* Body Content */}
      <View style={styles.bodyContent}>
        <CustomText
          // text={moment().format('Do MMM, YYYY')}
          text={moment().format('MM/DD/YYYY')}
          fontSize={textSize.small_4x}
          fontFamily={FontsVariant.FigtreeMedium}
          color={Colors.secondary_001}
        />

        <BlankSpace height={hp(3.5)} />

        <View style={styles.timerContainer}>
          <View style={styles.timeBox}>
            <CustomText
              text={formattedTime?.hours || '00'}
              fontSize={textSize.medium_3x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_001}
            />
          </View>

          <BlankSpace width={wp(1)} />
          <Text style={{ color: Colors.secondary_035, fontFamily: FontsVariant.FigtreeMedium, fontSize: textSize.medium_3x }} >:</Text>
          <BlankSpace width={wp(1)} />

          {/* Minutes */}
          <View style={styles.timeBox}>
            <CustomText
              text={formattedTime?.minutes || '00'}
              fontSize={textSize.medium_3x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_001}
            />
          </View>

          <BlankSpace width={wp(1)} />
          <Text style={{ color: Colors.secondary_035, fontFamily: FontsVariant.FigtreeMedium, fontSize: textSize.medium_3x }} >:</Text>
          <BlankSpace width={wp(1)} />

          {/* Seconds */}
          <View style={styles.timeBox}>
            <CustomText
              text={formattedTime?.seconds || '00'}
              fontSize={textSize.medium_3x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_001}
            />
          </View>
        </View>

        <BlankSpace height={hp(3.5)} />

        {/* Clock In Button */}
        <Button
          titleSize={getSize(SizeType.small_5x)}
          height={hp(6.7)}
          width={'100%'}
          title={translate(lngKey.ClockOut)}
          variant={ButtonVariant.whiteBackground}
          onPress={async () => {
            setLoader(true)
            const location = await handleGetCoordinates();
            if (location) {

              const body = {
                lat: location.lat,
                lon: location.lon,
                schedule_id: item?.schedule_id

              }

              setShowClockModal({
                status: true, body, attendence_id: item.checkin_id
              })

              setLoader(false)
            } else {
              setLoader(false)
            }

          }}
          isButtonDisabled={loader}
          isButtonLoading={loader}

        />
      </View>

    </LinearGradient>
  );
};

export default ClockInCard;

const makeStyles = (
  Colors: ColorObject,
  hp: (i: number) => number,
  wp: (i: number) => number,
) =>
  StyleSheet.create({
    container: {
      height: hp(34),
      width: '100%',
      borderRadius: 20,
      overflow: 'hidden',
      borderBottomLeftRadius: 30,
      borderBottomRightRadius: 30,
    },
    topGradient: {
      height: hp(8),
      width: '100%',
      borderRadius: 20,

    },
    centerText: {
      textAlign: 'center',
    },
    bodyContent: {
      padding: wp(4),
      alignItems: 'center',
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

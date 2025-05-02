import React, { useState } from 'react';
import {View, StyleSheet} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {CustomText} from '../CustomText';
import {textSize} from '../../../Utils/textSize';
import {FontsVariant} from '../../../Utils/fontsVariant';
import {BlankSpace} from '../BlankSpace';
import {Button, ButtonVariant} from '../Button';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {useColor} from '../../../Model/Color/useColor';
import {SizeType, useSize} from '../../../Utils/useSize';
import {ColorObject} from '../../../Model/Color/ColorName';

const ClockInCard = () => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();
  const [isClockedIn, setIsClockedIn] = useState<boolean>(false);

  const handlePress = () => {
    setIsClockedIn(prev => !prev);
  };



  const styles = makeStyles(Colors,hp,wp)
  return (
    <LinearGradient colors={[Colors.secondary_031, Colors.secondary_032]} style={styles.container}>
      {/* Top Small Gradient */}
      <LinearGradient
        colors={[Colors.secondary_033, Colors.secondary_034]}
        style={styles.topGradient}>
        <CustomText
          text="Clock in time:"
          fontSize={textSize.small_4x}
          fontFamily={FontsVariant.FigtreeMedium}
          color={Colors.secondary_001}
          style={styles.centerText}
        />
        <CustomText
          text="10:15 am"
          fontSize={textSize.small_4x}
          fontFamily={FontsVariant.FigtreeMedium}
          color={Colors.secondary_001}
          style={styles.centerText}
        />
      </LinearGradient>

      {/* Body Content */}
      <View style={styles.bodyContent}>
        <CustomText
          text="08 January, 2025"
          fontSize={textSize.small_4x}
          fontFamily={FontsVariant.FigtreeMedium}
          color={Colors.secondary_001}
        />

        <BlankSpace height={hp(3.5)} />

        <View style={styles.timerContainer}>
          <View style={styles.timeBox}>
            <CustomText
              text="00"
              fontSize={textSize.medium_3x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_001}
            />
          </View>

          <BlankSpace width={wp(1)} />
          <CustomText
            text=":"
            fontSize={textSize.medium_3x}
            fontFamily={FontsVariant.FigtreeMedium}
            color={Colors.secondary_035}
          />
          <BlankSpace width={wp(1)} />

          {/* Minutes */}
          <View style={styles.timeBox}>
            <CustomText
              text="00"
              fontSize={textSize.medium_3x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_001}
            />
          </View>

          <BlankSpace width={wp(1)} />
          <CustomText
            text=":"
            fontSize={textSize.medium_3x}
            fontFamily={FontsVariant.FigtreeMedium}
            color={Colors.secondary_035}
          />
          <BlankSpace width={wp(1)} />

          {/* Seconds */}
          <View style={styles.timeBox}>
            <CustomText
              text="00"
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
          title={isClockedIn ? "Clock Out" : "Clock In"}
          variant={ButtonVariant.whiteBackground}
          onPress={handlePress}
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
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: wp(5),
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
      backgroundColor:Colors.secondary_035,
      borderRadius: 15,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });

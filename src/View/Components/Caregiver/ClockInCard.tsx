import React, {createRef, useState} from 'react';
import {View, StyleSheet, TextInput} from 'react-native';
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
import RBSheetWrapper from '../../../Adapter/BottomSheet/RBSheetWraper';
import {produce} from 'immer';

type ClockInCardProps = {
  showClockModal: boolean;
  setShowClockModal: (val: boolean) => void;
};

const ClockInCard = ({showClockModal, setShowClockModal}: ClockInCardProps) => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();
  // const [showClockModal, setShowClockedModal] = useState<boolean>(false);
  const [isClockedIn, setIsClockedIn] = useState<boolean>(false);

  // const TPIN_INPUTSIZE = 4;

  // const [tpin, setTpin] = useState<string[]>(Array(TPIN_INPUTSIZE).fill(''));
  // const [confirmTpin, setConfirmTpin] = useState<string[]>(
  //   Array(TPIN_INPUTSIZE).fill(''),
  // );

  // const [inputRefs, setInputRefs] = useState(
  //   Array(TPIN_INPUTSIZE * 2)
  //     .fill('')
  //     .map(() => createRef<TextInput>()),
  // );

  // const renderTPINInput = (isRetype: boolean) => {
  //   const input_JSX: JSX.Element[] = [];

  //   let curr_index = 0;
  //   let max_limit: number = TPIN_INPUTSIZE;

  //   //if retype tpin continue than
  //   if (isRetype) {
  //     curr_index = TPIN_INPUTSIZE;
  //     max_limit = TPIN_INPUTSIZE * 2;
  //   }

  //   for (let i = curr_index; i < max_limit; i++) {
  //     input_JSX.push(
  //       <TextInput
  //         // caretHidden={true}
  //         ref={inputRefs[i]}
  //         key={i}
  //         maxLength={1}
  //         value={!isRetype ? tpin[i] : confirmTpin[i - TPIN_INPUTSIZE]}
  //         keyboardType="numeric"
  //         placeholder="0"
  //         textAlign="center"
  //         multiline={true}
  //         placeholderTextColor={Colors.secondary_004}
  //         style={{
  //           width: wp(13.2),
  //           height: wp(13),
  //           borderWidth: wp(0.2),
  //           // borderBottomWidth: wp(0.5),
  //           borderColor: '#D2CEDA',
  //           borderRadius: wp(4),
  //           backgroundColor: Colors.secondary_001,
  //           color: Colors.secondary_002,
  //           textAlign: 'center',
  //           fontSize: textSize.medium_1x,
  //           fontFamily: FontsVariant.FigtreeRegular,
  //           marginLeft: i === 4 ? 0 : wp(2),
  //         }}
  //         onKeyPress={({nativeEvent: {key}}) => {
  //           // update tpin
  //           !isRetype
  //             ? setTpin(
  //                 produce(draft => {
  //                   draft[i] = key === 'Backspace' ? '' : key;
  //                   return draft;
  //                 }),
  //               )
  //             : setConfirmTpin(
  //                 produce(draft => {
  //                   draft[i - TPIN_INPUTSIZE] = key === 'Backspace' ? '' : key;
  //                   return draft;
  //                 }),
  //               );

  //           //change focus of tpin
  //           if (key === 'Backspace') {
  //             inputRefs[i - 1]?.current?.focus();
  //           } else {
  //             inputRefs[i + 1]?.current?.focus();
  //           }
  //         }}
  //       />,
  //     );
  //   }
  //   return (
  //     <View
  //       style={{
  //         width: wp(60),
  //         flexDirection: 'row',
  //         justifyContent: 'space-between',
  //         alignSelf: 'center',
  //       }}>
  //       {input_JSX}
  //     </View>
  //   );
  // };

  const handlePress = () => {
    // setIsClockedIn(prev => !prev);
    if (isClockedIn) {
      // If clocked in, show confirmation modal
      setShowClockModal(true);
    } else {
      // Otherwise, clock in directly
      setIsClockedIn(true);
    }
  };

  const styles = makeStyles(Colors, hp, wp);
  return (
    <LinearGradient
      colors={[Colors.secondary_031, Colors.secondary_032]}
      style={styles.container}>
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
          title={isClockedIn ? 'Clock Out' : 'Clock In'}
          variant={ButtonVariant.whiteBackground}
          onPress={handlePress}
        />
      </View>
      {/* <RBSheetWrapper
        height={hp(30)}
        visible={showClockModal}
        onClose={() => setShowClockedModal(false)}>
        <View>
          <View>
            <CustomText
              text={'Enter Verification Code'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.medium_3x}
              color={'black'}
              style={{textAlign: 'center',marginTop:hp(2)}}
            />
            <BlankSpace height={hp(4)} />
            <CustomText
              text={'Verification code'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
              style={{textAlign: 'center'}}
            />
            <BlankSpace height={hp(1)} />
            {renderTPINInput(true)}
            <BlankSpace height={hp(3)} />
            <Button
              title={'Verify'}
              width={wp(90)}
              height={hp(6.9)}
              variant={ButtonVariant.defaultBackground}
              onPress={() => setShowClockedModal(false)}
              titleSize={getSize(SizeType.small_4x)}
              style={{alignSelf:'center'}}
            />
          </View>
        </View>
      </RBSheetWrapper> */}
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
      backgroundColor: Colors.secondary_035,
      borderRadius: 15,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });

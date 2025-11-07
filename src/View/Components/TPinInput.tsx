// /* eslint-disable react-native/no-inline-styles */
// import React, {createRef, useEffect, useState} from 'react';
// import {TextInput, View, TextInputProps, StyleSheet} from 'react-native';
// import {getOrientationValue, getResponsiveValue, useResponsive} from '../../Controller/Styles/useResponsive';
// import {useColor} from '../../Model/Color/useColor';
// import {textSize} from '../../Utils/textSize';
// import {FontsVariant} from '../../Utils/fontsVariant';

// type Props = {
//   inputCount?: number;
//   onChange: (value: string[]) => void;
//   disabled?: boolean;
// };

// export const TPinInput = ({
//   inputCount = 6,
//   onChange,
//   disabled = false,
// }: Props): JSX.Element => {
//   const {wp, hp} = useResponsive();
//   const Colors = useColor();

//   const [tpin, setTpin] = useState<string[]>(Array(inputCount).fill(''));
//   const inputRefs = Array(inputCount)
//     .fill('')
//     .map(() => createRef<TextInput>());

//   useEffect(() => {
//     onChange(tpin);
//   }, [tpin]);

//   return (
//     <View
//       style={{
//         width: wp(60),
//         flexDirection: 'row',
//         justifyContent: 'space-between',
//         // paddingHorizontal: wp(5),
//       }}>
//       {tpin.map((digit, i) => (
//         <TextInput
//           key={i}
//           ref={inputRefs[i]}
//           value={digit}
//           editable={!disabled}
//           maxLength={1}
//           keyboardType="numeric"
//           placeholder="0"
//           textAlign="center"
//           placeholderTextColor={Colors.secondary_002}
//           style={{
//             width: getOrientationValue(wp(13.5), hp(13.5)),
//             height: getOrientationValue(wp(15), hp(15)),
//             borderWidth: wp(0.2),
//             borderColor: Colors.secondary_005,
//             borderRadius: wp(5),
//             backgroundColor: Colors.secondary_001,
//             color: 'grey',
//             fontSize: textSize.medium_1x,
//             fontFamily: FontsVariant.FigtreeRegular,
//             marginLeft: i === 0 ? 0 : wp(2),
//             textAlignVertical: 'center',
//             opacity: disabled ? 0.5 : 1,
//           }}
//           onChangeText={text => {
//             const updated = [...tpin];
//             updated[i] = text;
//             setTpin(updated);

//             if (text && i < inputCount - 1) {
//               inputRefs[i + 1].current?.focus();
//             }
//           }}
//           onKeyPress={({nativeEvent}) => {
//             if (nativeEvent.key === 'Backspace' && tpin[i] === '' && i > 0) {
//               inputRefs[i - 1].current?.focus();
//             }
//           }}
//         />
//       ))}
//     </View>
//   );
// };


import React, { createRef, useEffect, useMemo, useState } from 'react';
import { TextInput, View } from 'react-native';
import {
  useResponsive,
  getOrientationValue,
  getResponsiveValue,
  getDeviceValue,
} from '../../Controller/Styles/useResponsive';
import { useColor } from '../../Model/Color/useColor';
import { textSize } from '../../Utils/textSize';
import { FontsVariant } from '../../Utils/fontsVariant';
import { useDimensions } from '../../Hooks/responsive';

type Props = {
  inputCount?: number;
  onChange: (value: string[]) => void;
  disabled?: boolean;
};

export const TPinInput = ({
  inputCount = 6,
  onChange,
  disabled = false,
}: Props): JSX.Element => {
  const { wp, hp } = useResponsive();
  const { isTablet, isPortrait } = useDimensions();
  const Colors = useColor();

  const [tpin, setTpin] = useState<string[]>(Array(inputCount).fill(''));
  const inputRefs = useMemo(
    () => Array.from({ length: inputCount }, () => createRef<TextInput>()),
    [inputCount],
  );

  // Notify parent when TPIN changes
  useEffect(() => {
    onChange(tpin);
  }, [tpin, onChange]);

  // Compute dynamic size values
  const pinBoxSize = useMemo(
    () =>
      getResponsiveValue(
        wp(13.5), // phone portrait
        hp(13.5), // phone landscape
        wp(9), // tablet portrait
        hp(9), // tablet landscape
      ),
    [wp, hp, isTablet, isPortrait],
  );

  const pinBoxHeight = useMemo(
    () =>
      getResponsiveValue(
        wp(15), // phone portrait
        hp(15), // phone landscape
        wp(10), // tablet portrait
        hp(10), // tablet landscape
      ),
    [wp, hp, isTablet, isPortrait],
  );

  const borderRadius = useMemo(
    () => getResponsiveValue(wp(5), wp(2.5), wp(3), hp(2.5)),
    [wp, hp, isPortrait],
  );

  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
      }}>
      {tpin.map((digit, i) => (
        <TextInput
          key={i}
          ref={inputRefs[i]}
          value={digit}
          editable={!disabled}
          maxLength={1}
          keyboardType="numeric"
          placeholder="0"
          textAlign="center"
          placeholderTextColor={Colors.secondary_002}
          style={{
            width: pinBoxSize,
            height: pinBoxHeight,
            borderWidth: wp(0.2),
            borderColor: Colors.secondary_005,
            borderRadius,
            backgroundColor: Colors.secondary_001,
            color: Colors.default_001 || 'grey',
            fontSize: textSize.medium_1x,
            fontFamily: FontsVariant.FigtreeRegular,
            marginLeft: i === 0 ? 0 : wp(2),
            textAlignVertical: 'center',
            opacity: disabled ? 0.5 : 1,
          }}
          onChangeText={text => {
            const updated = [...tpin];
            updated[i] = text;
            setTpin(updated);

            if (text && i < inputCount - 1) {
              inputRefs[i + 1].current?.focus();
            }
          }}
          onKeyPress={({ nativeEvent }) => {
            if (nativeEvent.key === 'Backspace' && tpin[i] === '' && i > 0) {
              inputRefs[i - 1].current?.focus();
            }
          }}
        />
      ))}
    </View>
  );
};

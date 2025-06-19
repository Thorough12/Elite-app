import React, { createRef, useEffect, useState } from 'react';
import { TextInput, View, TextInputProps, StyleSheet } from 'react-native';
import { useResponsive } from '../../Controller/Styles/useResponsive';
import { useColor } from '../../Model/Color/useColor';
import { textSize } from '../../Utils/textSize';
import { FontsVariant } from '../../Utils/fontsVariant';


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
  const { wp } = useResponsive();
  const Colors = useColor();

  const [tpin, setTpin] = useState<string[]>(Array(inputCount).fill(''));
  const inputRefs = Array(inputCount)
    .fill('')
    .map(() => createRef<TextInput>());

  useEffect(() => {
    onChange(tpin);
  }, [tpin]);

  return (
    <View
      style={{
        width: wp(60),
        flexDirection: 'row',
        justifyContent: 'space-between',
        // paddingHorizontal: wp(5),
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
            width: wp(13.5),
            height: wp(15),
            borderWidth: wp(0.2),
            borderColor: Colors.secondary_005,
            borderRadius: wp(5),
            backgroundColor: Colors.secondary_001,
            color: Colors.secondary_004,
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
            if (
              nativeEvent.key === 'Backspace' &&
              tpin[i] === '' &&
              i > 0
            ) {
              inputRefs[i - 1].current?.focus();
            }
          }}
        />
      ))}
    </View>
  );
};

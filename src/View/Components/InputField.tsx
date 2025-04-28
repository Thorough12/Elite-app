/* eslint-disable react-native/no-inline-styles */
import React, {useEffect, useState} from 'react';
import {
  Image,
  ImageSourcePropType,
  KeyboardTypeOptions,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {useTranslation} from 'react-i18next';
import {FontsVariant} from '../../Utils/fontsVariant';
import {useColor} from '../../Model/Color/useColor';
import {useResponsive} from '../../Controller/Styles/useResponsive';
import {ColorObject} from '../../Model/Color/ColorName';
import {textSize} from '../../Utils/textSize';
import {CustomText} from './CustomText';
import {BlankSpace} from './BlankSpace';
import {images} from '../../Utils/ImagePath';
import {CustomImage} from './CustomImage';
import {lngKey} from '../../i18n/lngKey';

export enum InputVariant {
  SECONDARY = 'SECONDARY',
}

type InputProp = {
  width?: number;
  height?: number;
  variant: InputVariant;
  inputTextSize: textSize;
  onChangeText?: (inputType: string) => void;
  placeHolder: string;
  inputTextFont?: string;
  value?: string;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  leftIcon?: boolean;
  rightIcon?: JSX.Element;
  editable?: boolean;
  onFocus?: () => void;
  onBlur?: (e: string) => void;
  maxLength?: number;
  style?: object;
  isSideDishSearch?: boolean;
  textAlign?: 'left' | 'center' | 'right' | undefined;
  onPress?: () => void;
  multiline?: boolean;
  numberOfLines?: number;
  borderRadius?: number | undefined;
  textAlignVertical?: 'center' | 'auto' | 'top' | 'bottom' | undefined;
  alignSelf?: 'flex-start';
  showPasswordEye?: boolean;
  paddingVertical?: number;
  onEndEditing?: () => void;
  passMargin?: number;
  label?: string;
  chooseLocation?: boolean;
  isRequired?: boolean;
  isInfo?: boolean;
  leftImage?: ImageSourcePropType;
};

export const InputField: React.FC<InputProp> = ({
  leftIcon,
  rightIcon,
  width,
  height,
  value,
  variant,
  onChangeText,
  secureTextEntry,
  placeHolder,
  keyboardType,
  inputTextFont,
  editable,
  maxLength,
  onFocus,
  // onBlur,
  style,
  multiline,
  numberOfLines,
  borderRadius,
  textAlignVertical,
  showPasswordEye,
  paddingVertical,
  onEndEditing,
  passMargin,
  chooseLocation,
  label,
  isRequired,
  isInfo,
  leftImage,
}) => {
  const Colors = useColor();
  const {wp, hp} = useResponsive();
  const {t} = useTranslation();

  const [isSecureTextEntryEnable, setIsSecureTextEntryEnable] =
    useState<boolean>(false);

  useEffect(() => {
    setIsSecureTextEntryEnable(secureTextEntry ?? false);
  }, [secureTextEntry]);

  const {backgroundColor, placeholderTextColor} = getInputVariantProperty(
    variant,
    Colors,
  );
  return (
    <>
      {label && (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
          }}>
          <CustomText
            text={label}
            fontSize={textSize.small_3xl}
            fontFamily={FontsVariant.FigtreeSemiBold}
            color={Colors.secondary_003}
          />
        </View>
      )}
      <BlankSpace height={hp(1)} />
      <View style={{paddingHorizontal: 5}}>
        <View
          style={[
            inputStyles.inputsContainer,
            {
              backgroundColor: backgroundColor,
              paddingHorizontal: wp(5),
              borderWidth: wp(0.2),
              borderColor: Colors.secondary_005,
              paddingVertical: wp(5),
              borderRadius: borderRadius ?? wp(14.5),
              width: width ? width : wp(90),
              height: height ? height : hp(6.5),
              // shadowColor: Colors.default_001,
              // shadowOffset: {width: 0, height: 2},
              // shadowOpacity: 0.1,
              // shadowRadius: 0,
              // elevation: 4,
              right:wp(2),
              justifyContent: 'space-between',
            },
          ]}>
          <View
            style={{
              flexDirection: 'row',
              // backgroundColor: 'red',
              height: height ? height : hp(6.5),
              alignItems: 'center',
            }}>
            {leftIcon ? (
              <Image
                source={leftImage}
                style={{
                  width: wp(5),
                  height: wp(5),
                  resizeMode: 'contain',                 
                }}
              />
            ) : null}

            <TextInput
              style={[
                {
                  color: Colors.secondary_003,
                  height: height ? height : hp(6.5),
                  fontSize: textSize.small_4x,
                  elevation: 9999,

                  width: showPasswordEye
                    ? wp(65)
                    : chooseLocation
                    ? wp(70)
                    : rightIcon
                    ? wp(65)
                    : wp(75),
                  fontFamily: inputTextFont ?? FontsVariant.FigtreeRegular,
                  paddingVertical: paddingVertical ? paddingVertical : hp(0),
                  marginVertical: wp(5),
                  marginLeft: leftIcon ? wp(2) : 0,
                },
                style,
              ]}
              placeholder={t(placeHolder)}
              autoCapitalize="none"
              placeholderTextColor={
                placeholderTextColor
                  ? Colors.secondary_004
                  : placeholderTextColor
              }
              value={value}
              keyboardType={keyboardType}
              secureTextEntry={isSecureTextEntryEnable}
              onFocus={onFocus}
              // onBlur={onBlur}
              editable={editable ?? true}
              maxLength={maxLength}
              multiline={multiline}
              numberOfLines={numberOfLines}
              textAlignVertical={textAlignVertical}
              onEndEditing={onEndEditing}
              onChangeText={onChangeText}
            />
          </View>
          {rightIcon ? rightIcon : null}
          {showPasswordEye ? (
            <TouchableOpacity
              onPress={() => {
                setIsSecureTextEntryEnable(!isSecureTextEntryEnable);
              }}>
              <Image
                source={
                  isSecureTextEntryEnable ? images.ShowIcon : images.Hideicon
                }
                style={{
                  width: wp(5),
                  height: wp(5),
                  resizeMode: 'contain',
                }}
              />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    </>
  );
};

const inputStyles = StyleSheet.create({
  inputsContainer: {
    alignItems: 'center',
    flexDirection: 'row',
  },
});

function getInputVariantProperty(
  inputVariant: InputVariant,
  Colors: ColorObject,
) {
  switch (inputVariant) {
    case InputVariant.SECONDARY:
      return {
        backgroundColor: Colors.secondary_001,
        color: Colors.secondary_003,
        placeholderTextColor: Colors.secondary_004,
      };
    // case InputVariant.SECONDARY1:
    //     return {
    //         backgroundColor: getColors(ColorName.secondary_001),
    //         color: getColors(ColorName.secondary_003),
    //         placeholderTextColor: getColors(ColorName.secondary_003),
    //     };
  }
}

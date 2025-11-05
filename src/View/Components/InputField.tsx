/* eslint-disable react-native/no-inline-styles */
import React, { forwardRef, useEffect, useState, Ref } from 'react';
import {
  Image,
  ImageSourcePropType,
  KeyboardTypeOptions,
  StyleSheet,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { FontsVariant } from '../../Utils/fontsVariant';
import { useColor } from '../../Model/Color/useColor';
import { getResponsiveValue, useResponsive } from '../../Controller/Styles/useResponsive';
import { ColorObject } from '../../Model/Color/ColorName';
import { textSize } from '../../Utils/textSize';
import { CustomText } from './CustomText';
import { BlankSpace } from './BlankSpace';
import { images } from '../../Utils/ImagePath';
import { useDimensions } from '../../Hooks/responsive';

export enum InputVariant {
  SECONDARY = 'SECONDARY',
}

// Extend TextInputProps to allow standard TextInput props
type InputProp = TextInputProps & {
  width?: number;
  height?: number;
  variant: InputVariant;
  inputTextSize: textSize;
  placeHolder: string;
  inputTextFont?: string;
  leftIcon?: boolean;
  rightIcon?: JSX.Element;
  isSideDishSearch?: boolean;
  onPress?: () => void;
  passMargin?: number;
  label?: string;
  chooseLocation?: boolean;
  isRequired?: boolean;
  isInfo?: boolean;
  leftImage?: ImageSourcePropType;
  isEnableError?: boolean;
  error?: string;
  showPasswordEye?: boolean;
  borderRadius?: number;
  paddingVertical?: number;
};

export const InputField = forwardRef<TextInput, InputProp>(
  (
    {
      leftIcon,
      rightIcon,
      width,
      height,
      value,
      variant,
      onChangeText,
      secureTextEntry = false,
      placeHolder,
      keyboardType,
      inputTextFont,
      editable = true,
      maxLength,
      onFocus,
      onBlur,
      style,
      multiline = false,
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
      error,
      isEnableError,
      inputTextSize,
      ...rest
    },
    ref,
  ) => {
    const Colors = useColor();
    const { wp, hp } = useResponsive();
    const { isPortrait,
      isTablet
    } = useDimensions();
    const {
      scaleSize,
      scaleVerticalSize,
      scaleFont,
      scaleWidth,
      scaleHeight,
    } = useDimensions();
    const { t } = useTranslation();

    const [isSecureTextEntryEnable, setIsSecureTextEntryEnable] =
      useState<boolean>(secureTextEntry || false);

    useEffect(() => {
      setIsSecureTextEntryEnable(secureTextEntry ?? false);
    }, [secureTextEntry]);

    const { backgroundColor, placeholderTextColor } = getInputVariantProperty(
      variant,
      Colors,
    );

    return (
      // <>
      //   {label && (
      //     <View style={{flexDirection: 'row', alignItems: 'center'}}>
      //       <CustomText
      //         text={label}
      //         fontSize={getResponsiveValue(textSize.small_3xl,textSize.small_2x,textSize.small_4x,textSize.small_2xl)}
      //         fontFamily={FontsVariant.FigtreeSemiBold}
      //         color={Colors.secondary_003}
      //       />
      //     </View>
      //   )}
      //   <BlankSpace height={hp(1)} />
      //   <View style={{paddingHorizontal: 5}}>
      //     <View
      //       style={[
      //         inputStyles.inputsContainer,
      //         {
      //           backgroundColor: backgroundColor,
      //           // backgroundColor : 'red',
      //           // paddingHorizontal : getResponsiveValue(wp(5),hp(5),wp(2.5),hp(2.5)),
      //           borderWidth: wp(0.2),
      //           borderColor: isEnableError
      //             ? Colors.secondary_055
      //             : Colors.secondary_005,
      //           paddingVertical: scaleVerticalSize(15),
      //           borderRadius: borderRadius ?? wp(14.5),
      //           // width: width ? width : wp(90),
      //           // minHeight: height ? height : undefined,
      //           // right: wp(2),
      //           justifyContent: 'space-between',
      //         },
      //       ]}>
      //       <View
      //         style={{
      //           flexDirection: 'row',
      //           // height: height ? height : hp(6.5),
      //           alignItems: 'center',
      //           // backgroundColor:'red'
      //         }}>
      //         {leftIcon && leftImage && (
      //           <Image
      //             source={leftImage}
      //             style={{
      //               width: getResponsiveValue(wp(5), hp(5), wp(7.5), hp(7.5)),
      //               height: getResponsiveValue(wp(5), hp(5), wp(7.5), hp(7.5)),
      //               resizeMode: 'contain',
      //             }}
      //           />
      //         )}

      //         <TextInput
      //           ref={ref}
      //           style={[
      //             {
      //               color: editable
      //                 ? Colors.secondary_003
      //                 : Colors.secondary_002,
      //               // height: height ? height : hp(6.5),
      //               fontSize: textSize.small_4x,
      //               elevation: 9999,
      //               width: showPasswordEye
      //                 ? wp(65)
      //                 : chooseLocation
      //                   ? wp(70)
      //                   : rightIcon
      //                     ? wp(65)
      //                     : wp(75),
      //               fontFamily: inputTextFont ?? FontsVariant.FigtreeRegular,
      //               paddingVertical: paddingVertical ?? hp(0),
      //               // marginVertical: wp(5),
      //               marginLeft: leftIcon ? wp(2) : 0,
      //               textAlignVertical: 'center',
      //             },
      //             style,
      //           ]}
      //           placeholder={t(placeHolder)}
      //           autoCapitalize="none"
      //           placeholderTextColor={placeholderTextColor}
      //           value={value}
      //           keyboardType={keyboardType}
      //           secureTextEntry={isSecureTextEntryEnable}
      //           onFocus={onFocus}
      //           onBlur={onBlur}
      //           editable={editable ?? true}
      //           maxLength={maxLength}
      //           multiline={multiline}
      //           numberOfLines={numberOfLines}
      //           textAlignVertical={textAlignVertical}
      //           onEndEditing={onEndEditing}
      //           onChangeText={onChangeText}
      //           {...rest} // Spread extra TextInput props
      //         />
      //         {rightIcon ? rightIcon : null}
      //         {showPasswordEye && (
      //           <TouchableOpacity
      //             onPress={() => {
      //               setIsSecureTextEntryEnable(!isSecureTextEntryEnable);
      //             }}>
      //             <Image
      //               source={
      //                 isSecureTextEntryEnable ? images.Hideicon : images.ShowIcon
      //               }
      //               style={{
      //                 width: getResponsiveValue(wp(5), hp(5), wp(7.5), hp(7.5)),
      //                 height: getResponsiveValue(wp(5), hp(5), wp(7.5), hp(7.5)),
      //                 resizeMode: 'contain',
      //               }}
      //             />
      //           </TouchableOpacity>
      //         )}
      //       </View>

      //     </View>
      //     {isEnableError && (
      //       <CustomText
      //         text={error || ''}
      //         fontSize={getResponsiveValue(textSize.small_2x,textSize.small_1x,textSize.small_2xl,textSize.small_1xl)}
      //         fontFamily={FontsVariant.FigtreeRegular}
      //         color={Colors.secondary_055}
      //         style={{marginTop: 3}}
      //       />
      //     )}
      //   </View>
      // </>
      <>
        {label && (
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <CustomText
              text={label}
              fontSize={getResponsiveValue(
                textSize.small_2xl,
                textSize.small_2x,
                textSize.small_2x,
                textSize.small_1x
              )}
              fontFamily={FontsVariant.FigtreeSemiBold}
              color={Colors.secondary_003}
            />
          </View>
        )}
        <BlankSpace height={scaleHeight(1)} />
        <View style={{
          paddingHorizontal: 5
        }}>
          <View
            style={[
              inputStyles.inputsContainer,
              {
                backgroundColor: backgroundColor,
                borderWidth: scaleWidth(0.2),
                borderColor: isEnableError
                  ? Colors.secondary_055
                  : Colors.secondary_005,
                paddingVertical: getResponsiveValue(
                  scaleVerticalSize(15),
                  scaleVerticalSize(23),
                  scaleVerticalSize(15),
                  scaleVerticalSize(15)
                ),
                // paddingHorizontal : scaleSize(15),
                borderRadius: borderRadius ?? scaleWidth(14.5),
                justifyContent: 'space-between',
              },
            ]}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
              }}>
              {/* Left Icon Container - Fixed Width */}
              {leftIcon && leftImage ? (
                <View
                  style={{
                    width: scaleSize(40), // Fixed width for left icon space
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginLeft: getResponsiveValue(wp(1.5), hp(0), wp(0), hp(0)),
                  }}>
                  <Image
                    source={leftImage}
                    style={{
                      // width: isPortrait ? wp(5) : wp(10),
                      // height: isPortrait ? hp(3) : hp(5),
                      width: getResponsiveValue(wp(5.3), wp(10), wp(4), wp(2.7)),
                      height: getResponsiveValue(wp(5.3), wp(3), wp(4), wp(2.7)),
                      resizeMode: 'contain',
                    }}
                  />
                </View>
              ) : (
                <View
                  style={{
                    width: scaleSize(40), // Fixed width for left icon space
                    alignItems: 'center',
                    justifyContent: 'center',
                  }} />
              )}

              {/* TextInput - Flex to take remaining space */}
              <TextInput
                ref={ref}
                style={[
                  {
                    flex: 1, // Takes up remaining space
                    color: editable
                      ? Colors.secondary_003
                      : Colors.secondary_002,
                    fontSize: getResponsiveValue(
                      textSize.small_4x,
                      textSize.small_5xl,
                      textSize.medium_4x,
                      textSize.medium_3x
                    ),
                    fontFamily: inputTextFont ?? FontsVariant.FigtreeRegular,
                    paddingVertical: paddingVertical ?? scaleHeight(0),
                    textAlignVertical: 'center',
                  },
                  style,
                ]}
                placeholder={t(placeHolder)}
                autoCapitalize="none"
                placeholderTextColor={placeholderTextColor}
                value={value}
                keyboardType={keyboardType}
                secureTextEntry={isSecureTextEntryEnable}
                onFocus={onFocus}
                onBlur={onBlur}
                editable={editable ?? true}
                maxLength={maxLength}
                multiline={multiline}
                numberOfLines={numberOfLines}
                textAlignVertical={textAlignVertical}
                onEndEditing={onEndEditing}
                onChangeText={onChangeText}
                {...rest}
              />

              {/* Right Icon - Fixed Width (if exists) */}
              {rightIcon && (
                <View
                  style={{
                    width: scaleSize(40), // Fixed width for right icon space
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  {rightIcon}
                </View>
              )}

              {/* Password Eye Icon - Fixed Width */}
              {showPasswordEye && (
                <View
                  style={{
                    width: scaleSize(40), // Fixed width for password icon space
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: getResponsiveValue(wp(2), hp(0), wp(0), hp(0)),
                  }}>
                  <TouchableOpacity
                    onPress={() => {
                      setIsSecureTextEntryEnable(!isSecureTextEntryEnable);
                    }}>
                    <Image
                      source={
                        isSecureTextEntryEnable ? images.Hideicon : images.ShowIcon
                      }
                      style={{
                        width: isPortrait ? wp(5) : wp(10),
                        height: isPortrait ? hp(3) : hp(5),
                        resizeMode: 'contain',
                      }}
                    />
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
          {isEnableError && (
            <CustomText
              text={error || ''}
              fontSize={getResponsiveValue(textSize.small_2x, textSize.small_1xl, textSize.small_1xl, textSize.small_1x)}
              fontFamily={FontsVariant.FigtreeRegular}
              color={Colors.secondary_055}
              style={{ marginTop: 3 }}
            />
          )}
        </View>
      </>
    );
  },
);

InputField.displayName = 'InputField';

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
  }
}

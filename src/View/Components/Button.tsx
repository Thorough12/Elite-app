/* eslint-disable react-native/no-inline-styles */
import React, {type PropsWithChildren} from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  Image,
  View,
} from 'react-native';
import {useColor} from '../../Model/Color/useColor';
import {useResponsive} from '../../Controller/Styles/useResponsive';
import {ColorObject} from '../../Model/Color/ColorName';
import {t} from 'i18next';
import {FontsVariant} from '../../Utils/fontsVariant';
import {images} from '../../Utils/ImagePath';
import {useTranslation} from 'react-i18next';

export enum ButtonVariant {
  defaultBackground = 'defaultBackground',
  Transparent = 'Transparent',
  grayBackground = 'grayBackground',
  grayBackground1 = 'grayBackground1',
  blueTransparent = 'blueTransparent',
  whiteBackground = 'whiteBackground',
  deleteBackground = 'deleteBackground',
}

type ButtonPropType = {
  variant: ButtonVariant;
  onPress: () => void;
  title: string;
  width: number | string;
  height?: number;
  titleSize: number;
  titleFont?: string;
  titleSpacing?: number | undefined;
  icon?: JSX.Element | null;
  rightIcon?: JSX.Element | null;
  style?: object;
  isButtonDisabled?: boolean;
  isButtonLoading?: boolean;
  isNext?: boolean;
  isReload?: boolean;
  isSearch?: boolean;
  refreshButton?: boolean;
};

export const Button: React.FC<PropsWithChildren<ButtonPropType>> = ({
  titleSize,
  width,
  onPress,
  variant,
  title,
  icon,
  rightIcon,
  style,

  titleSpacing,
  height,
  isButtonDisabled,
  isButtonLoading,
  isNext,
  isReload,
  isSearch,
  refreshButton,
}): JSX.Element => {
  const colors = useColor();
  const {wp} = useResponsive();
  const {t} = useTranslation();

  const {backgroundColor, color, fontFamily, borderColor, borderWidth} =
    getButtonVariantProperty(variant, colors);

  console.log('Button Title:', t(title));

  return (
    <TouchableOpacity
      disabled={isButtonDisabled || isButtonLoading}
      style={[
        buttonStyle.mainContainer,
        {
          backgroundColor,
          width: width,
          height: height ? height : wp(14.5),
          flexDirection: 'row',
          borderRadius: wp(12),
          borderWidth,
          borderColor,
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
      onPress={onPress}>
      {isButtonLoading ? (
        <ActivityIndicator color={colors.default_001} />
      ) : (
        <>
          {icon && <View style={buttonStyle.iconContainer}>{icon}</View>}
          <Text
            style={[
              buttonStyle.title,
              {
                color: color ? color : 'white',
                fontSize: titleSize,
                fontFamily: fontFamily,
                // letterSpacing: titleSpacing,
                // flex: 1,
                textAlign: 'center',
              },
            ]}
            // numberOfLines={1}
            ellipsizeMode="tail">
            {title}
          </Text>
          {rightIcon && (
            <View style={buttonStyle.iconContainer}>{rightIcon}</View>
          )}
          {isNext ? (
            <View
              style={{
                height: wp(11),
                width: wp(11),
                backgroundColor: 'white',
                borderRadius: wp(30),
                alignItems: 'center',
                justifyContent: 'center',
                left: wp(1),
              }}>
              {/* <Image
                source={images.rightarrow}
                style={{
                  height: wp(4),
                  width: wp(4),
                  resizeMode: 'contain',
                }}
              /> */}
            </View>
          ) : null}
          {isReload ? (
            <View
              style={{
                height: wp(11),
                width: wp(11),
                backgroundColor: 'white',
                borderRadius: wp(30),
                alignItems: 'center',
                justifyContent: 'center',
                left: wp(1),
              }}>
              {/* <Image
                source={images.refresh}
                style={{
                  height: wp(5.5),
                  width: wp(5.5),
                  resizeMode: 'contain',
                }}
              /> */}
            </View>
          ) : null}
          {isSearch ? (
            <View
              style={{
                height: wp(11),
                width: wp(11),
                backgroundColor: 'white',
                borderRadius: wp(30),
                alignItems: 'center',
                justifyContent: 'center',
                left: wp(1),
              }}>
              {/* <Image
                source={images.searchblue}
                style={{
                  height: wp(5.5),
                  width: wp(5.5),
                  resizeMode: 'contain',
                }}
              /> */}
            </View>
          ) : null}
        </>
      )}
    </TouchableOpacity>
  );
};

const buttonStyle = StyleSheet.create({
  mainContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  title: {
    textAlign: 'center',
    flexShrink: 1,
  },
  iconContainer: {
    marginHorizontal: 5,
  },
});

function getButtonVariantProperty(
  buttonVariant: ButtonVariant,
  colors: ColorObject,
) {
  switch (buttonVariant) {
    case ButtonVariant.defaultBackground:
      return {
        color: 'white',
        backgroundColor: colors.default_001,
        fontFamily: FontsVariant.FigtreeSemiBold,
      };
    case ButtonVariant.Transparent:
      return {
        color: colors.secondary_001,
        //colors.secondary_001 bgcolor//
        backgroundColor: 'transparent',
        fontFamily: FontsVariant.FigtreeSemiBold,
        borderColor: colors.secondary_001,
        borderWidth: 1,
      };
    case ButtonVariant.blueTransparent:
      return {
        color: colors.default_001,
        backgroundColor: '#EFE0F9',
        fontFamily: FontsVariant.FigtreeSemiBold,
        borderColor: colors.default_001,
        borderWidth: 1,
      };
    case ButtonVariant.grayBackground:
      return {
        color: colors.default_001,
        backgroundColor: colors.secondary_001,
        fontFamily: FontsVariant.FigtreeSemiBold,
      };
    case ButtonVariant.grayBackground1:
      return {
        color: colors.default_001,
        borderColor: colors.default_001,
        borderWidth: 1,
        backgroundColor: colors.secondary_001,
        fontFamily: FontsVariant.FigtreeSemiBold,
      };
    case ButtonVariant.whiteBackground:
      return {
        color: colors.default_001,
        backgroundColor: colors.secondary_001,
        fontFamily: FontsVariant.FigtreeSemiBold,
      };
    case ButtonVariant.deleteBackground:
      return {
        color: '#E34F35',
        borderColor: '#E34F35',
        borderWidth: 1,
        backgroundColor: colors.secondary_001,
        fontFamily: FontsVariant.FigtreeSemiBold,
      };
  }
}

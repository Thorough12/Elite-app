/* eslint-disable react-native/no-inline-styles */
import {
  Image,
  Pressable,
  TextInput,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import React, { PropsWithChildren, useState } from 'react';
import { getOrientationValue, getResponsiveValue, useResponsive } from '../../Controller/Styles/useResponsive';
import { useColor } from '../../Model/Color/useColor';
import { CustomText } from './CustomText';
import { textSize } from '../../Utils/textSize';
import { FontsVariant } from '../../Utils/fontsVariant';
import { CustomImage } from './CustomImage';
import { images } from '../../Utils/ImagePath';
import { useNavigation } from '@react-navigation/native';
import { BlankSpace } from './BlankSpace';
import { useTranslate } from '../../i18n/useTranslate';
import { lngKey } from '../../i18n/lngKey';

type CommonHeaderPropType = {
  title: string;
  colorHeader?: boolean;
  isBorder?: boolean;
  rightTitle?: string;
  onRightTitlePress?: () => void;
  isBack?: boolean;
  isNav?: boolean;
  isEdit?: boolean;
  isThreedot?: boolean;
  isProfilePage?: boolean;
  isSearch?: boolean;
  mainContainerStyle?: ViewStyle;
  onEditPress?: () => void;
  onChangeText?: (txt: string) => void;
  value?: string;
};

const CommonHeader: React.FC<PropsWithChildren<CommonHeaderPropType>> = ({
  title,
  isBack,
  isSearch,
  isEdit,
  isThreedot,
  isProfilePage,
  onEditPress,
  mainContainerStyle,
  onChangeText,
  value = '',

}) => {
  const { hp, wp } = useResponsive();
  const Colors = useColor();
  const { translate } = useTranslate();

  const navigation = useNavigation();

  return (
    <>
      <BlankSpace height={getOrientationValue(hp(3), wp(3))} />
      <View
        style={[
          {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: getOrientationValue(wp(5), hp(5)),
            // top: hp(4),
            width: wp(100),
          },
          mainContainerStyle,
        ]}>
        {/* Left Section */}
        <View style={{ width: getOrientationValue(wp(20), hp(20)), alignItems: 'flex-start' }}>
          {isBack ? (
            <Pressable
              style={{
                borderRadius: getOrientationValue(wp(50), hp(50)),
                borderWidth: getOrientationValue(wp(0.4), hp(0.4)),
                height: getOrientationValue(wp(11), hp(11)),
                width: getOrientationValue(wp(11), hp(11)),
                alignItems: 'center',
                justifyContent: 'center',
                borderColor: Colors.secondary_015,
                backgroundColor: Colors.secondary_007,
              }}
              onPress={() => navigation.goBack()}>
              <CustomImage
                source={images.backarrow}
                height={getOrientationValue(wp(5), hp(5))}
                width={getOrientationValue(wp(5), hp(5))}
                resizeMode="contain"
              />
            </Pressable>
          ) : null}
        </View>

        {/* Center Title */}
        <View style={{ flex: 1, alignItems: 'center' }}>
          <CustomText
            text={title}
            fontSize={getResponsiveValue(textSize.small_4x, textSize.small_3x, textSize.small_3xl, textSize.small_2x)}
            fontFamily={FontsVariant.FigtreeSemiBold}
            style={{
              color: isProfilePage
                ? Colors.secondary_001
                : Colors.secondary_006,
            }}
          />
        </View>

        {/* Right Section */}
        <View
          style={{
            width: getOrientationValue(wp(20), hp(20)),
            flexDirection: 'row',
            justifyContent: 'flex-end',
            alignItems: 'center',
          }}>
          {isEdit ? (
            <TouchableOpacity
              onPress={onEditPress}
              style={{
                borderColor: Colors.default_001,
                borderRadius: getOrientationValue(wp(50), hp(50)),
                borderWidth: getOrientationValue(wp(0.4), hp(0.4)),
                height: getOrientationValue(wp(11), hp(11)),
                width: getOrientationValue(wp(11), hp(11)),
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: wp(2),
              }}>
              <CustomImage
                source={images.editpen}
                resizeMode="contain"
                height={getOrientationValue(wp(5), hp(5))}
                width={getOrientationValue(wp(5), hp(5))}
              />
            </TouchableOpacity>
          ) : null}

          {isThreedot ? (
            <TouchableOpacity
              style={{
                height: wp(10),
                width: wp(10),
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: wp(50),
              }}>
              <CustomImage
                source={images.threedots}
                resizeMode="contain"
                height={wp(5)}
                width={wp(5)}
                tintColor={'#5C5F67'}
              />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
      {/* Search Bar below header */}
      {isSearch ? (
        <View
          style={{
            flexDirection: 'row',
            width: wp(90),
            alignItems: 'center',
            backgroundColor: '#fff',
            borderWidth: wp(0.3),
            borderColor: Colors.secondary_025,
            borderRadius: 30,
            paddingHorizontal: 10,
            paddingVertical: 5,
            alignSelf: 'center', // Center horizontally
            marginTop: hp(2), // Space below header
          }}>
          <Image
            source={images.search}
            style={{ width: 20, height: 20, margin: 10 }}
          />
          <TextInput
            style={{
              flex: 1,
              fontSize: 16,
              color: '#7C7C7C',
              fontWeight: '500',
              fontFamily: FontsVariant.FigtreeMedium,
            }}
            placeholder={translate(lngKey.Search)}
            placeholderTextColor="#7C7C7C"
            value={value}
            onChangeText={txt => onChangeText && onChangeText(txt)}
          />
        </View>
      ) : null}
      <BlankSpace height={hp(1)} />
    </>
  );
};

export default CommonHeader;

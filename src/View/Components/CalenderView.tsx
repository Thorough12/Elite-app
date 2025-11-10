/* eslint-disable react-native/no-inline-styles */
import React, { PropsWithChildren } from 'react';
import { getResponsiveValue, useResponsive } from '../../Controller/Styles/useResponsive';
import { useColor } from '../../Model/Color/useColor';
import { Pressable, View } from 'react-native';
import { CustomText } from './CustomText';
import { lngKey } from '../../i18n/lngKey';
import { textSize } from '../../Utils/textSize';
import { FontsVariant } from '../../Utils/fontsVariant';
import { CustomImage } from './CustomImage';
import { images } from '../../Utils/ImagePath';
import moment from 'moment';
import { BlankSpace } from './BlankSpace';

type CalendarViewPropType = {
  onPress: () => void;
  DobValue?: string;
  placeHolder: string;
  DobValueData: string;
  label: string;
  isEditTeachingScreen?: boolean;
  widthPercentage?: number;
  isOptional?: boolean;
  disabled?: boolean
};

const CalendarView: React.FC<PropsWithChildren<CalendarViewPropType>> = ({
  onPress,
  DobValue,
  placeHolder,
  DobValueData,
  label,
  isEditTeachingScreen,
  isOptional,
  widthPercentage = 40,
  disabled = false
}) => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();

  return (
    <View>
      <View style={{ flexDirection: 'row' }}>
        <CustomText
          text={label}
          fontSize={getResponsiveValue(textSize.small_4x, textSize.small_1xl, textSize.small_4x, textSize.small_1x)}
          fontFamily={FontsVariant.FigtreeSemiBold}
          color={Colors.secondary_003}
        // style={{marginRight: wp(70)}}
        // style={{
        //   paddingHorizontal: wp(2),
        // }}
        />

        {isOptional ? (
          <CustomText
            text={' *'}
            fontSize={getResponsiveValue(textSize.small_4x, textSize.small_1x, textSize.small_4x, textSize.small_1x)}
            fontFamily={FontsVariant.FigtreeMedium}
            color={'#05A0BF'}
          />
        ) : null}

        {/* <CustomText
          text={' *'}
          fontSize={textSize.small_4x}
          fontFamily={FontsVariant.InterMedium}
          color={'#05A0BF'}
        /> */}
      </View>

      <BlankSpace height={hp(2)} />
      <Pressable
        disabled={disabled}
        onPress={onPress}
        style={{
          zIndex: 0,
          backgroundColor: Colors.secondary_001,
          borderRadius: wp(8),
          width: wp(widthPercentage),
          height: getResponsiveValue(hp(6), hp(12), hp(6), hp(8)),
          //   borderBottomColor: Colors.secondary_003,
          //   borderBottomWidth: wp(0.3),
          justifyContent: 'space-between',
          // borderWidth: hp(0.1),
          borderColor: '#D2CEDA',
          borderWidth: wp(0.1),
          // borderColor: Colors.secondary_023,
          flexDirection: 'row',
        }}>
        <CustomText
          text={DobValue ? DobValueData : placeHolder}
          fontSize={getResponsiveValue(textSize.small_4x, textSize.small_1x, textSize.small_4x, textSize.extraSmall_4x)}
          style={{
            fontFamily: FontsVariant.FigtreeRegular,
            color: DobValue ? '#A1A1A1' : '#A1A1A1',
            paddingLeft: wp(5),
            width: wp(60),
            alignSelf: 'center',
          }}
        />
        {isEditTeachingScreen ? (
          <View
            style={{
              // backgroundColor: Colors.secondary_004,
              borderTopRightRadius: wp(7.2),
              borderBottomRightRadius: wp(7.2),
              width: wp(15),
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <CustomImage
              source={images.calender}
              height={hp(4.8)}
              width={wp(4.8)}
              resizeMode="contain"
            />
          </View>
        ) : null}
      </Pressable>
    </View>
  );
};

export default CalendarView;

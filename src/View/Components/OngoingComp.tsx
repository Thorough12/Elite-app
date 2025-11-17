/* eslint-disable react-native/no-inline-styles */
import React from 'react';
import {Pressable, View} from 'react-native';
import {useResponsive} from '../../Controller/Styles/useResponsive';
import {useColor} from '../../Model/Color/useColor';
import {SizeType, useSize} from '../../Utils/useSize';
import {CustomImage} from './CustomImage';
import {BlankSpace} from './BlankSpace';
import {CustomText} from './CustomText';
import {FontsVariant} from '../../Utils/fontsVariant';
import {textSize} from '../../Utils/textSize';
import {images} from '../../Utils/ImagePath';
import {Button, ButtonVariant} from './Button';
import {UserType} from '../../Types/AuthTypes';
import {useAppSelector} from '../../Adapter/Redux/Store/useAppSelector';
import {isCaregiver} from '../../Utils/utilsMethods';
import {useTranslate} from '../../i18n/useTranslate';
import {lngKey} from '../../i18n/lngKey';
import { getResponsiveValue } from '../../Controller/Styles/useResponsive';

type OngoingCompProps = {
  item: any;
  isLocation?: boolean;
  onViewDetails?: () => void;
  onCancel?: () => void;
  onReschedule?: () => void;
};

export const OngoingComp: React.FC<OngoingCompProps> = ({
  item,
  isLocation,
  onViewDetails,
  onCancel,
  onReschedule,
}) => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {translate} = useTranslate();
  const {getSize} = useSize();
  const userDetails: UserType = useAppSelector(state => state.AuthSlice.USER);
  const preSelectedTab = isCaregiver(userDetails?.role);
  return (
    <View
      style={{
        width: wp(90),
        backgroundColor: Colors.default_001,
        borderRadius: wp(5),
        marginBottom: hp(2),
        paddingVertical: hp(2),
      }}>
      <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
        <View style={{flexDirection: 'row'}}>
          <View
            style={{
              borderRadius: wp(50),
              backgroundColor: Colors.secondary_001,
              height: getResponsiveValue(wp(10), wp(10), wp(10), wp(8)),
              width: getResponsiveValue(wp(10), wp(10), wp(10), wp(8)),
              marginLeft: wp(5),
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <CustomImage
              source={{
                uri: preSelectedTab
                  ? item?.client_photo
                  : item?.caregiver_photo || '',
              }}
              resizeMode="cover"
              height={wp(9)}
              width={wp(9)}
              style={{borderRadius: wp(50)}}
            />
          </View>
          <BlankSpace width={wp(3)} />
          <View>
            <CustomText
              text={preSelectedTab ? item?.client_name : item?.caregiver_name}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={getResponsiveValue(textSize.small_4x, textSize.small_4x, textSize.small_4x, textSize.small_4x)}
              color={Colors.secondary_001}
            />

            <CustomText
              text={item.service_type}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={getResponsiveValue(textSize.small_2xl, textSize.small_2xl, textSize.small_3x, textSize.small_3x)}
              color={Colors.secondary_001}
              style={{marginTop: hp(0.5)}}
            />
          </View>
        </View>

        <Pressable
          style={{
            borderRadius: wp(50),
            height: getResponsiveValue(wp(9), wp(9), wp(7), wp(6)),
            width: getResponsiveValue(wp(9), wp(9), wp(7), wp(6)),
            backgroundColor: '#fff',
            borderWidth: wp(0.2),
            borderColor: Colors.secondary_043,
            marginRight: wp(3),
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onPress={onViewDetails && onViewDetails}>
          <CustomImage
            source={images.rightarrow1}
            resizeMode="contain"
            height={getResponsiveValue(wp(5), wp(5), wp(4.5), wp(3))}
            width={getResponsiveValue(wp(5), wp(5), wp(4.5), wp(3))}
          />
        </Pressable>
      </View>
      <BlankSpace height={hp(1)} />
      <View
        style={{
          width: wp(80),
          alignSelf: 'center',
          borderRadius: wp(4),
          marginTop: hp(0.5),
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          padding: wp(3),
        }}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
          <CustomText
            text={`${translate('Start')}: ${item?.start_date}`}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={textSize.small_2x}
            color={Colors.secondary_001}
          />
          <CustomText
            text={`${translate('End')}: ${item?.end_date}`}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={textSize.small_2x}
            color={Colors.secondary_001}
          />
        </View>
      </View>
      <BlankSpace height={hp(1)} />
      <View style={{paddingHorizontal: wp(5)}}>
        {isLocation && (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: hp(1),
            }}>
            <CustomImage
              source={images.whitelocation}
              resizeMode="contain"
              height={wp(5)}
              width={wp(5)}
            />
            <BlankSpace width={wp(1)} />
            <CustomText
              text={item.address}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_001}
            />
          </View>
        )}
        <View style={{flexDirection: 'row'}}>
          <CustomText
            text={translate(lngKey.ServiceType)}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={getResponsiveValue(textSize.small_4x, textSize.small_4x, textSize.small_4x, textSize.small_2x)}
            color={Colors.secondary_001}
          />
          <CustomText
            text={item.service_type}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={getResponsiveValue(textSize.small_4x, textSize.small_4x, textSize.small_4x, textSize.small_2x)}
            color={Colors.secondary_001}
          />
        </View>
      </View>
      {preSelectedTab && (
        <View
          style={{
            marginTop: hp(2),
            paddingHorizontal: wp(3),
            flexDirection: 'row',
            justifyContent: isLocation ? 'center' : 'space-between',
          }}>
          <Button
            titleSize={getResponsiveValue(getSize(SizeType.small_4x), getSize(SizeType.small_4x), getSize(SizeType.small_4x), getSize(SizeType.medium_5x))}
            height={getResponsiveValue(hp(6), hp(6), hp(6), hp(8))}
            width={wp(isLocation ? 85 : 40)}
            title={translate(lngKey.Cancel)}
            onPress={() => onCancel && onCancel()}
            variant={ButtonVariant.grayBackground}
          />
          {!isLocation && (
            <Button
              titleSize={getResponsiveValue(getSize(SizeType.small_4x), getSize(SizeType.small_4x), getSize(SizeType.small_4x), getSize(SizeType.medium_5x))}
              height={getResponsiveValue(hp(6), hp(6), hp(6), hp(8))}
              width={wp(40)}
              title={translate(lngKey.Reschedule)}
              onPress={() => onReschedule && onReschedule()}
              variant={ButtonVariant.Transparent}
            />
          )}
        </View>
      )}
    </View>
  );
};

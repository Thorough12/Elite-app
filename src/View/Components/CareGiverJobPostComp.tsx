import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {useResponsive} from '../../Controller/Styles/useResponsive';
import {useColor} from '../../Model/Color/useColor';
import {SizeType, useSize} from '../../Utils/useSize';
import {useNavigation} from '@react-navigation/native';
import {NavigationProp} from '../../Type/CommonTypes';
import {CustomText} from './CustomText';
import {FontsVariant} from '../../Utils/fontsVariant';
import {textSize} from '../../Utils/textSize';
import {BlankSpace} from './BlankSpace';
import {CustomImage} from './CustomImage';
import {images} from '../../Utils/ImagePath';
import { Button, ButtonVariant } from './Button';

const CareGiverJobPostComp = ({cardWidth}: {cardWidth: number}) => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();
  const navigation = useNavigation<NavigationProp>();
  const styles = StyleSheet.create({});

  return (
    <>
      <View
        style={{
          width: cardWidth,
          height: wp(45),
          elevation: 3,
          borderRadius: wp(5),
          backgroundColor: Colors.secondary_001,
        }}>
        <View
          style={{
            backgroundColor: '#F5EEFF',
            width: wp(85),
            alignSelf: 'center',
            marginTop: hp(1),
            height: wp(28),
            borderRadius: wp(5),
          }}>
          <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
            <View
              style={{
                backgroundColor: Colors.secondary_001,
                width: wp(23),
                marginTop: hp(1),
                marginLeft: wp(2),
                height: wp(7),
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: wp(4),
              }}>
              <CustomText
                text={'23rd Mar, 2025'}
                fontFamily={FontsVariant.FigtreeMedium}
                fontSize={textSize.small_1xl}
                color={Colors.secondary_003}
              />
            </View>

            <View
              style={{
                backgroundColor: '#EBE0FA',
                width: wp(20),
                borderWidth: wp(0.1),
                borderColor: Colors.default_001,
                height: wp(8),
                marginTop: hp(1),
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: wp(3),
                marginRight: wp(2),
              }}>
              <CustomText
                text={'Full Time'}
                fontFamily={FontsVariant.FigtreeMedium}
                fontSize={textSize.small_2x}
                color={'#78718E'}
              />
            </View>
          </View>
          <BlankSpace height={hp(1)} />
          <CustomText
            text={'Certified Nursing Assistant'}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={textSize.small_4x}
            color={Colors.secondary_003}
            style={{paddingHorizontal: wp(3)}}
          />
          <BlankSpace height={hp(1)} />
          <View style={{flexDirection: 'row', paddingHorizontal: wp(2)}}>
            <CustomImage
              source={images.marker}
              resizeMode="contain"
              height={wp(4.5)}
              width={wp(4.5)}
            />
            <BlankSpace width={wp(1)} />
            <CustomText
              text={'Indore, Madhya pradesh'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_2x}
              color={Colors.secondary_004}
            />
          </View>
        </View>

        <View style={{flexDirection: 'row', justifyContent: 'space-between',marginTop:hp(1)}}>
          <CustomText
            text={'Posted 1 week ago'}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_1x}
            color={Colors.secondary_004}
            style={{paddingHorizontal:wp(5),marginTop:hp(1)}}
          />
          <Button
            titleSize={getSize(SizeType.small_4x)}
            height={hp(3.8)}
            width={'30%'}
            title="Apply"
            variant={ButtonVariant.grayBackground1}
            onPress={() => console.log('test1')}
            style={{marginRight:wp(4)}}
          />
        </View>
      </View>
    </>
  );
};

export default CareGiverJobPostComp;

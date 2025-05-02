import {StyleSheet, Text, View} from 'react-native';
import React, {PropsWithChildren} from 'react';
import {useResponsive} from '../../Controller/Styles/useResponsive';
import {useColor} from '../../Model/Color/useColor';
import {SizeType, useSize} from '../../Utils/useSize';
import {CustomText} from './CustomText';
import {FontsVariant} from '../../Utils/fontsVariant';
import {textSize} from '../../Utils/textSize';
import {BlankSpace} from './BlankSpace';
import {CustomImage} from './CustomImage';
import {images} from '../../Utils/ImagePath';
import {Button, ButtonVariant} from './Button';

type AssesmentCompProp = {
  title: string;
  isButtonhave: boolean;
};

const CareGiverAssesmentComp: React.FC<
  PropsWithChildren<AssesmentCompProp>
> = ({title, isButtonhave}) => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();

  const styles = StyleSheet.create({});
  return (
    <>
      <View
        style={{
          width: wp(90),
          //   backgroundColor: '#F4EEFD',
          backgroundColor: Colors.secondary_001,
          height: wp(55),
          borderRadius: wp(5),
          //margin top should be settled according to the style//
          marginTop: hp(3),
          alignSelf: 'center',
          borderWidth: wp(0.2),
          borderColor: Colors.default_001,
        }}>
        <CustomText
          text={title}
          fontFamily={FontsVariant.FigtreeSemiBold}
          fontSize={textSize.small_4x}
          color={Colors.secondary_003}
          style={{marginTop: hp(2), paddingHorizontal: wp(5)}}
        />
        <BlankSpace height={hp(1.5)} />
        <View
          style={{
            width: wp(80),
            height: wp(10),
            borderRadius: wp(3),
            backgroundColor: '#F1EAFD',
            alignSelf: 'center',
          }}>
          <View style={{flexDirection: 'row'}}>
            <CustomText
              text={'Schedule Date: '}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
              style={{paddingHorizontal: wp(5), marginTop: hp(1)}}
            />
            <CustomImage
              source={images.calender}
              tintColor={Colors.default_001}
              resizeMode="contain"
              height={wp(6)}
              width={wp(6)}
              style={{marginTop: hp(1)}}
            />
            <BlankSpace width={wp(2)} />
            <CustomText
              text={'23/03/2025'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_4x}
              color={Colors.secondary_004}
              style={{marginTop: hp(1)}}
            />
          </View>
        </View>
        <BlankSpace height={hp(1.5)} />
        <View
          style={{
            width: wp(80),
            height: wp(10),
            borderRadius: wp(3),
            backgroundColor: '#F1EAFD',
            alignSelf: 'center',
          }}>
          <View style={{flexDirection: 'row'}}>
            <CustomText
              text={'Schedule Time: '}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
              style={{paddingHorizontal: wp(5), marginTop: hp(1)}}
            />
            <CustomImage
              source={images.clock}
              tintColor={Colors.default_001}
              resizeMode="contain"
              height={wp(6)}
              width={wp(6)}
              style={{marginTop: hp(1)}}
            />
            <BlankSpace width={wp(2)} />
            <CustomText
              text={'7:00PM'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_4x}
              color={Colors.secondary_004}
              style={{marginTop: hp(1)}}
            />
          </View>
        </View>
        <BlankSpace height={hp(2)} />
        <View style={{alignSelf: 'center'}}>
          {isButtonhave ? null : (
            <Button
              titleSize={getSize(SizeType.small_4x)}
              height={hp(5.5)}
              width={wp(83)}
              title={'View Assesment'}
              onPress={() => console.log('test1')}
              variant={ButtonVariant.defaultBackground}
            />
          )}
        </View>
      </View>
    </>
  );
};

export default CareGiverAssesmentComp;

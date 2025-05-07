import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {useResponsive} from '../../Controller/Styles/useResponsive';
import {useColor} from '../../Model/Color/useColor';
import {SizeType, useSize} from '../../Utils/useSize';
import LinearGradient from 'react-native-linear-gradient';
import {CustomImage} from './CustomImage';
import {images} from '../../Utils/ImagePath';
import {CustomText} from './CustomText';
import {FontsVariant} from '../../Utils/fontsVariant';
import {textSize} from '../../Utils/textSize';
import {BlankSpace} from './BlankSpace';
import {Button, ButtonVariant} from './Button';

const CareGiverAcceptComp = () => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();
  const styles = StyleSheet.create({});
  return (
    <>
      <LinearGradient
        colors={['#EBDEFF', '#F6F0FF']}
        style={{width: wp(90), borderRadius: wp(5)}}>
        <View
          style={{
            height: wp(52),
            width: wp(90),
            borderRadius: wp(5),
            borderColor: Colors.default_001,
            borderWidth: wp(0.3),
          }}>
          <LinearGradient
            colors={['#B88FF9', '#9667E0']}
            style={{
              borderRadius: wp(50),
              height: wp(15),
              width: wp(15),
              alignSelf: 'center',
              marginTop: hp(2),
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <CustomImage
              source={images.house}
              tintColor={Colors.secondary_001}
              resizeMode="contain"
              height={wp(6.5)}
              width={wp(6.5)}
            />
          </LinearGradient>
          <BlankSpace height={hp(2)} />
          <CustomText
            text={'Mary Johnson is now home'}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={textSize.small_3x}
            color={Colors.secondary_003}
            style={{textAlign: 'center'}}
          />
          <BlankSpace height={hp(0.5)} />
          <CustomText
            text={'The patient has returned from the hospital '}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_3x}
            color={Colors.secondary_004}
            style={{textAlign: 'center'}}
          />
          <BlankSpace height={hp(2)} />
          <Button
            titleSize={getSize(SizeType.small_4x)}
            height={hp(5.5)}
            width={'90%'}
            title="Ok"
            variant={ButtonVariant.defaultBackground}
            onPress={() => console.log('test1')}
            style={{alignSelf: 'center'}}
          />
        </View>
      </LinearGradient>
    </>
  );
};

export default CareGiverAcceptComp;

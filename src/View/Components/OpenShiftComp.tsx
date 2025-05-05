import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {useResponsive} from '../../Controller/Styles/useResponsive';
import {useColor} from '../../Model/Color/useColor';
import {SizeType, useSize} from '../../Utils/useSize';
import {CustomImage} from './CustomImage';
import {images} from '../../Utils/ImagePath';
import {CustomText} from './CustomText';
import {FontsVariant} from '../../Utils/fontsVariant';
import {textSize} from '../../Utils/textSize';
import {BlankSpace} from './BlankSpace';
import {Button, ButtonVariant} from './Button';
import {Screens} from '../../Adapter/Navigation/screenTypes';
import {useNavigation} from '@react-navigation/native';

const OpenShiftComp = () => {
  const {wp, hp} = useResponsive();
  const navigation = useNavigation();
  const Colors = useColor();
  const {getSize} = useSize();
  const styles = StyleSheet.create({});
  return (
    <>
      <View
        style={{
          backgroundColor: '#F4EEFD',
          width: wp(90),
          height: wp(40),
          borderRadius: wp(5),
          borderWidth: wp(0.1),
          borderColor: Colors.default_001,
        }}>
        <View style={{flexDirection: 'row'}}>
          <View
            style={{
              backgroundColor: Colors.default_001,
              borderRadius: wp(50),
              height: wp(15),
              width: wp(15),
              alignItems: 'center',
              justifyContent: 'center',
              marginLeft: wp(5),
              marginTop: hp(2.5),
              flexDirection: 'row',
            }}>
            <CustomImage
              source={images.alarm}
              tintColor={Colors.secondary_001}
              resizeMode="contain"
              height={wp(8)}
              width={wp(8)}
            />
          </View>
          <BlankSpace width={wp(2)} />
          <CustomText
            text={'Open Shift Available'}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={textSize.small_3x}
            color={Colors.secondary_006}
            style={{maxWidth: wp(90), marginTop: hp(2.5)}}
          />
        </View>
        <CustomText
          text={'a new open shift is available for Mary \nJohnson'}
          fontFamily={FontsVariant.FigtreeRegular}
          fontSize={textSize.small_3x}
          color={Colors.secondary_004}
          style={{marginLeft: wp(22), bottom: hp(4.5)}}
        />

        <Button
          titleSize={getSize(SizeType.small_4x)}
          height={hp(5.5)}
          width={wp(83)}
          style={{alignSelf: 'center', bottom: hp(1.8)}}
          title={'View Shift'}
          onPress={() => navigation.navigate(Screens.CareGiverOpenShiftListing)}
          variant={ButtonVariant.defaultBackground}
        />
      </View>
    </>
  );
};

export default OpenShiftComp;

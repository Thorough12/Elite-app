import {
  Dimensions,
  ImageBackground,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React from 'react';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {useColor} from '../../../Model/Color/useColor';
import {SizeType, useSize} from '../../../Utils/useSize';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';
import {images} from '../../../Utils/ImagePath';
import {BlankSpace} from '../../Components/BlankSpace';
import {CustomImage} from '../../Components/CustomImage';
import {CustomText} from '../../Components/CustomText';
import {textSize} from '../../../Utils/textSize';
import {FontsVariant} from '../../../Utils/fontsVariant';
import {Button, ButtonVariant} from '../../Components/Button';
import {useTranslate} from '../../../i18n/useTranslate';
import {lngKey} from '../../../i18n/lngKey';

type Props = NativeStackScreenProps<ScreenParamList, Screens.Welcome>;
const Welcome = ({navigation}: Props): JSX.Element => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();
  const {translate} = useTranslate();

  const splashText = lngKey.WelcometoElite;
  const splashSubText = lngKey.YourTrustedHomeCare;

  const styles = StyleSheet.create({});
  return (
    <>
      <StatusBar
        translucent
        backgroundColor={'transparent'}
        barStyle="light-content"
      />
      <ImageBackground
        source={images.signupbg}
        imageStyle={{height: Dimensions.get('screen').height, width: '100%'}}>
        <BlankSpace height={hp(5)} />
        <CustomImage
          source={images.splashLogo}
          height={wp(20)}
          width={wp(20)}
          resizeMode="contain"
          style={{marginLeft: wp(8)}}
        />
        <BlankSpace height={wp(5)} />
        <CustomImage
          source={images.logo}
          height={wp(55)}
          width={wp(55)}
          resizeMode="contain"
          style={{
            position: 'absolute',
            top: hp(10),
            left: wp(24.5),
          }}
        />
        <BlankSpace height={wp(6)} />
        <View
          style={{position: 'absolute', top: hp(60), paddingHorizontal: wp(5)}}>
          <CustomText
            text={splashText}
            fontSize={textSize.extraLarge_3x}
            style={{
              fontFamily: FontsVariant.FigtreeBold,
              color: Colors.secondary_001,
            }}
          />
          <BlankSpace height={wp(2)} />
          <CustomText
            text={splashSubText}
            fontSize={textSize.small_5x}
            style={{
              fontFamily: FontsVariant.FigtreeRegular,
              color: Colors.secondary_001,
            }}
          />
        </View>
        <View
          style={{
            flexDirection: 'row',
            position: 'absolute',
            top: hp(85),
            justifyContent: 'space-between',
            alignSelf: 'center',
          }}>
          <Button
            titleSize={getSize(SizeType.small_4x)}
            height={hp(6.9)}
            width={wp(45)}
            title={translate(lngKey.SignIn)}
            onPress={() => navigation.navigate(Screens.SignIn)}
            variant={ButtonVariant.grayBackground}
          />
          <BlankSpace width={wp(3)} />
          <Button
            titleSize={getSize(SizeType.small_4x)}
            height={hp(6.9)}
            width={wp(45)}
            title={translate(lngKey.signUp)}
            onPress={() => navigation.navigate(Screens.LanguageSelection)}
            variant={ButtonVariant.Transparent}
          />
        </View>
      </ImageBackground>
    </>
  );
};

export default Welcome;

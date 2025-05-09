import {View, Text, ImageBackground} from 'react-native';
import React, {useEffect} from 'react';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {ScreenParamList, Screens} from '../../Adapter/Navigation/screenTypes';
import {useResponsive} from '../../Controller/Styles/useResponsive';
import {useColor} from '../../Model/Color/useColor';
import Background from '../Components/Background';
import {CustomImage} from '../Components/CustomImage';
import {images} from '../../Utils/ImagePath';
import {BlankSpace} from '../Components/BlankSpace';
import {CustomText} from '../Components/CustomText';
import {textSize} from '../../Utils/textSize';
import {FontsVariant} from '../../Utils/fontsVariant';
import i18n from '../../i18n/config';

type Props = NativeStackScreenProps<ScreenParamList, Screens.Splash>;
const Splash = ({navigation}: Props): JSX.Element => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();


   i18n.changeLanguage('en');



  // const splashText = lngKey.EmpoweringSubstitute;
  const splashText = 'Empowering Substitute Teachers with AI';

  useEffect(() => {
    const timeout = setTimeout(() => {
      navigation.navigate(Screens.LanguageSelection);
    }, 2000);
    return () => clearTimeout(timeout);
  });

  return (
    <ImageBackground
      source={images.Splash}
      // height={hp(100)}
      // width={wp(100)}
      // resizeMode="stretch"
      // tintColor={Colors.secondary_001}
      imageStyle={{height: hp(100), width: wp(100)}}>
      <BlankSpace height={wp(5)} />
      <CustomImage
        source={images.splashLogo}
        height={wp(36)}
        width={wp(60)}
        resizeMode="contain"
        style={{
          position: 'absolute',
          top: hp(35),
          // alignSelf: 'center',
          left: wp(20),
        }}
        // tintColor={'transparent'}
      />
    </ImageBackground>
  );
};

export default Splash;

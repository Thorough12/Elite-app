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
import {
  AsyncStorageController,
  PersistanceStorageKey,
} from '../../Adapter/AsyncStorage/AsyncStorageController';

type Props = NativeStackScreenProps<ScreenParamList, Screens.Splash>;
const Splash = ({navigation}: Props): JSX.Element => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();

  i18n.changeLanguage('en');
  useEffect(() => {
    const timeout = setTimeout(() => {
      navigation.navigate(Screens.LanguageSelection);
    }, 2000);
    return () => clearTimeout(timeout);
  });

  // ----------------------saved tokens for 2nd time login---------------------------
  // useEffect(() => {
  //   const checkToken = async () => {
  //     const accessToken = await AsyncStorageController.GET_DATA(
  //       PersistanceStorageKey.ACCESS_TOKEN,
  //     );
  //     const refreshToken = await AsyncStorageController.GET_DATA(
  //       PersistanceStorageKey.REFRESH_TOKEN,
  //     );

  //     if (accessToken && refreshToken) {
  //       // Optionally, you can add validation here to check if the tokens are expired
  //       navigation.reset({
  //         index: 0,
  //         routes: [{name: Screens.TabScreen}],
  //       });
  //     } else {
  //       navigation.reset({
  //         index: 0,
  //         routes: [{name: Screens.SignIn}],
  //       });
  //     }
  //   };

  //   checkToken();
  // }, [navigation]);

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

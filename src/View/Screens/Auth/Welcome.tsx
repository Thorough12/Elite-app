import {
  Dimensions,
  ImageBackground,
  StatusBar,
  StyleSheet,
  Text,
  View,
  ScrollView,
} from 'react-native';
import React from 'react';
import { getResponsiveValue, useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { SizeType, useSize } from '../../../Utils/useSize';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';
import { images } from '../../../Utils/ImagePath';
import { BlankSpace } from '../../Components/BlankSpace';
import { CustomImage } from '../../Components/CustomImage';
import { CustomText } from '../../Components/CustomText';
import { textSize } from '../../../Utils/textSize';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { Button, ButtonVariant } from '../../Components/Button';
import { useTranslate } from '../../../i18n/useTranslate';
import { lngKey } from '../../../i18n/lngKey';
import { useDimensions } from '../../../Hooks/responsive';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = NativeStackScreenProps<ScreenParamList, Screens.Welcome>;
const Welcome = ({ navigation }: Props): JSX.Element => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { translate } = useTranslate();
  const { isPortrait, scaleSize, scaleVerticalSize } = useDimensions();
  const insets = useSafeAreaInsets();

  const splashText = lngKey.WelcometoElite;
  const splashSubText = lngKey.YourTrustedHomeCare;

  const styles = StyleSheet.create({});
  return (
    <View style={{ flex: 1, }}>
      <StatusBar
        translucent
        backgroundColor={'transparent'}
        barStyle="light-content"
      />
      <ImageBackground
        source={images.signupbg}
        imageStyle={{
          height: Dimensions.get('window').height,
          width: '100%',

        }}>
        <ScrollView
          // contentContainerStyle={{
          //   height: isPortrait ? Dimensions.get('screen').height : undefined
          // }}
          showsVerticalScrollIndicator={false}
        >
          <View style={{ paddingTop: insets.top }}>
            <CustomImage
              source={images.splashLogo}
              height={getResponsiveValue(wp(20), wp(15), wp(20), wp(15))}
              width={getResponsiveValue(wp(20), wp(15), wp(20), wp(15))}
              resizeMode="contain"
              style={{ marginLeft: wp(8) }}
            />
            <BlankSpace height={10} />

            <View style={{
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
            }}>
              <View style={{
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'center',
                marginTop: hp(10),
              }}>
                <CustomImage
                  source={images.logo}
                  width={scaleSize(160)}
                  height={scaleVerticalSize(212)}
                  resizeMode="contain"
                />
              </View>
            </View>
            <BlankSpace height={hp(15)} />
            <View style={{ flexDirection: 'column', gap: 40 }}>
              <View
                style={{
                  // top: getResponsiveValue(
                  //   hp(30),
                  //   hp(0),
                  //   hp(10),
                  //   hp(0)
                  // ),
                  paddingHorizontal: wp(5)
                }}>

                <CustomText
                  text={splashText}
                  fontSize={
                    getResponsiveValue(
                      textSize.extraLarge_3x,
                      textSize.medium_1x,
                      textSize.extraLarge_1x,
                      textSize.medium_2x
                    )
                  }
                  style={{
                    fontFamily: FontsVariant.FigtreeBold,
                    color: Colors.secondary_001,
                  }}
                />
                <BlankSpace height={getResponsiveValue(wp(2), wp(1), wp(2), wp(0))} />
                <CustomText
                  text={splashSubText}
                  fontSize={
                    getResponsiveValue(textSize.small_5x, textSize.small_1xl, textSize.small_3xl, textSize.small_1x)
                  }
                  style={{
                    fontFamily: FontsVariant.FigtreeRegular,
                    color: Colors.secondary_001,
                  }}
                />
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  // marginBottom: getResponsiveValue(0, wp(2), 0, hp(0)),
                  justifyContent: 'space-between',
                  alignSelf: 'center',
                }}>
                <Button
                  titleSize={getResponsiveValue(SizeType.small_4x, SizeType.small_4x, SizeType.medium_3x, SizeType.medium_3x)}
                  height={getResponsiveValue(hp(6.9), hp(15), hp(6.9), hp(9))}
                  width={wp(45)}
                  title={translate(lngKey.SignIn)}
                  onPress={() => navigation.navigate(Screens.SignIn)}
                  variant={ButtonVariant.grayBackground}
                />
                <BlankSpace width={wp(3)} />
                <Button
                  titleSize={getResponsiveValue(SizeType.small_4x, SizeType.small_4x, SizeType.medium_3x, SizeType.medium_3x)}
                  height={getResponsiveValue(hp(6.9), hp(15), hp(6.9), hp(9))}
                  width={wp(45)}
                  title={translate(lngKey.signUp)}
                  onPress={() => navigation.navigate(Screens.LanguageSelection)}
                  variant={ButtonVariant.Transparent}
                />
              </View>
            </View>

          </View>
        </ScrollView>
      </ImageBackground>
    </View>
  );
};

export default Welcome;

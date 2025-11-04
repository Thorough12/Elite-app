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
import { get } from 'lodash';

type Props = NativeStackScreenProps<ScreenParamList, Screens.Welcome>;
const Welcome = ({ navigation }: Props): JSX.Element => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { getSize } = useSize();
  const { translate } = useTranslate();
  const { isTablet, isPortrait } = useDimensions();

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
        imageStyle={{
          height: Dimensions.get('screen').height,
          width: '100%'
        }}>
        <ScrollView
          contentContainerStyle={{
            height: isPortrait ? Dimensions.get('screen').height : undefined
          }}
          showsVerticalScrollIndicator={false}
        >
          <BlankSpace height={getResponsiveValue(wp(5), wp(0), wp(5), wp(5))} />
          <CustomImage
            source={images.splashLogo}
            height={getResponsiveValue(wp(20), wp(15), wp(20), wp(15))}
            width={getResponsiveValue(wp(20), wp(15), wp(20), wp(15))}
            resizeMode="contain"
            style={{ marginLeft: wp(8) }}
          />
          <BlankSpace height={getResponsiveValue(wp(5), wp(0), wp(1), wp(0))} />
          <CustomImage
            source={images.logo}
            height={getResponsiveValue(wp(55), wp(30), wp(55), wp(30))}
            width={getResponsiveValue(wp(55), wp(30), wp(55), wp(30))}
            resizeMode="contain"
            style={{
              // position: 'absolute',
              top: getResponsiveValue(hp(10), hp(0), hp(10), hp(0)),
              left: getResponsiveValue(wp(24.5), wp(37.5), wp(24.5), wp(37.5)),
            }}
          />
          <BlankSpace height={getResponsiveValue(wp(6), wp(0), wp(6), wp(0))} />
          <View
            style={{
              // position: 'absolute',
              // top: hp(60),
              top: getResponsiveValue(
                hp(30),
                hp(0),
                hp(10),
                hp(0)
              ),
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

          <BlankSpace height={getResponsiveValue(wp(0), wp(0), wp(0), wp(2))} />

          <View
            style={{
              flexDirection: 'row',
              // position: 'absolute',
              // top: hp(85),
              marginBottom: getResponsiveValue(0, wp(2), 0, hp(0)),
              top: getResponsiveValue(hp(37), hp(5), hp(18), hp(0)),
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

          <BlankSpace height={wp(2)} />

        </ScrollView>
      </ImageBackground>
    </>
  );
};

export default Welcome;

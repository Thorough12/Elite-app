import { Alert, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { SizeType, useSize } from '../../../Utils/useSize';
import CommonHeader from '../../Components/CommonHeader';
import { BlankSpace } from '../../Components/BlankSpace';
import { CustomImage } from '../../Components/CustomImage';
import { images } from '../../../Utils/ImagePath';
import { CustomText } from '../../Components/CustomText';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { textSize } from '../../../Utils/textSize';
import { Button, ButtonVariant } from '../../Components/Button';
import Background from '../../Components/Background';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';
import LinearGradientWrapper from '../../../Utils/LinearGradientWrapper';

type Props = NativeStackScreenProps<ScreenParamList, Screens.Emergency>;
const Emergency = ({ navigation }: Props): JSX.Element => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { getSize } = useSize();
  const styles = StyleSheet.create({});

  const renderHeader = () => {
    return <CommonHeader title={'Emergency'} isBack={true} />;
  };

  const renderBody = () => {
    return (
      <LinearGradientWrapper colors={['#8855D8', '#B78AFE']} style={{ alignSelf: 'center', borderRadius: wp(5) }}>
        <View
          style={{

            paddingVertical: wp(10),
            width: wp(90),

          }}>
          <View style={{ top: hp(16) }}>
            <View
              style={{
                borderRadius: wp(50),
                height: wp(30),
                width: wp(30),
                borderWidth: wp(0.7),
                borderColor: '#FFFFFF17',
                bottom: hp(18),
                alignSelf: 'center',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <View style={{ alignSelf: 'center' }}>
                <View
                  style={{
                    backgroundColor: Colors.secondary_001,
                    borderRadius: wp(50),
                    height: wp(18),
                    width: wp(18),
                    alignItems: 'center',
                    justifyContent: 'center',
                    shadowColor: Colors.secondary_016,
                    shadowOffset: {
                      width: 0,
                      height: 0,
                    },
                    shadowOpacity: 0.5,
                    shadowRadius: 10,
                    // Shadow for Android
                    elevation: 10,
                  }}>
                  <CustomImage
                    source={images.siren}
                    height={wp(8)}
                    width={wp(8)}
                    resizeMode="contain"
                  />
                </View>
              </View>
            </View>
            <BlankSpace height={hp(3)} />
            <View style={{ alignSelf: 'center', bottom: hp(18) }}>
              <CustomText
                text={'Click bellow for\nemergency booking'}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={textSize.medium_3x}
                color={Colors.secondary_001}
                style={{ textAlign: 'center' }}
              />
              <View style={{ top: hp(3) }}>
                <Button
                  titleSize={getSize(SizeType.small_5x)}
                  height={hp(6.9)}
                  width={wp(85)}
                  isButtonDisabled={false}
                  title={'Emergency Book'}
                  onPress={() => Alert.alert('Testing...')}
                  variant={ButtonVariant.grayBackground}
                />
              </View>
            </View>
          </View>
        </View>
      </LinearGradientWrapper>
    );
  };
  return (
    <Background isFullWidthEnabled={true}>
      {renderHeader()}
      <BlankSpace height={hp(8)} />
      {renderBody()}
    </Background>
  );
};

export default Emergency;

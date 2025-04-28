import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {useState} from 'react';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {useColor} from '../../../Model/Color/useColor';
import {SizeType, useSize} from '../../../Utils/useSize';
import Background from '../../Components/Background';
import {CustomText} from '../../Components/CustomText';
import {FontsVariant} from '../../../Utils/fontsVariant';
import {textSize} from '../../../Utils/textSize';
import {BlankSpace} from '../../Components/BlankSpace';
import {InputField, InputVariant} from '../../Components/InputField';
import {images} from '../../../Utils/ImagePath';
import Checkbox from '../../Components/Checkbox';
import {Button, ButtonVariant} from '../../Components/Button';
import {CustomImage} from '../../Components/CustomImage';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';
import {produce} from 'immer';

type Props = NativeStackScreenProps<ScreenParamList, Screens.SignIn>;
const SignIn = ({navigation}: Props): JSX.Element => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();
  const [signInDetails, setSignInDetails] = useState<{
    password: string;
  }>({
    password: '',
  });
  const styles = StyleSheet.create({});

  //   const renderHeader=()=>{
  //     return(
  //         <>
  //         </>
  //     )
  //   }

  const renderTitle = () => {
    return (
      <>
        <View
          style={{
            height: hp(4),
            width: wp(18),
            backgroundColor: Colors.secondary_007,
            borderRadius: wp(3.5),
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: wp(0.5),
            borderColor: Colors.secondary_008,
          }}>
          <CustomText
            text={'Patient'}
            fontFamily={FontsVariant.FigtreeMedium}
            fontSize={textSize.small_3x}
            color={Colors.default_001}
          />
        </View>
        <BlankSpace height={hp(0.5)} />
        <View>
          <CustomText
            text={'Sign In'}
            fontFamily={FontsVariant.FigtreeBold}
            fontSize={textSize.extraLarge_1x}
            color={Colors.secondary_006}
          />
          <BlankSpace height={hp(1)} />
          <CustomText
            text={'Please sign in your account to get started.'}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_3x}
            color={Colors.secondary_003}
          />
        </View>
      </>
    );
  };

  const renderInputFields = () => {
    return (
      <>
        <View>
          <BlankSpace height={hp(3)} />
          <InputField
            inputTextFont={FontsVariant.FigtreeRegular}
            inputTextSize={textSize.small_2xl}
            variant={InputVariant.SECONDARY}
            placeHolder={'Enter password'}
            keyboardType="default"
            label={'Password'}
            leftIcon={true}
            onChangeText={txt =>
              setSignInDetails(
                produce(draft => {
                  draft.password = txt;
                }),
              )
            }
            showPasswordEye={true}
            leftImage={images.lock}
          />
        </View>
        <BlankSpace height={hp(2)} />
        <View
          style={{flexDirection: 'row', alignItems: 'center', right: wp(2)}}>
          <Checkbox />
          <BlankSpace width={wp(2)} />
          <CustomText
            text={'Remember Me'}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_4x}
            color={Colors.secondary_003}
          />
          <CustomText
            onPress={() => navigation.navigate(Screens.ForgotPassword)}
            text={'Forgot Password?'}
            fontFamily={FontsVariant.FigtreeMedium}
            fontSize={textSize.small_4x}
            color={Colors.secondary_009}
            style={{left: wp(23)}}
          />
        </View>
      </>
    );
  };

  const renderButton = () => {
    return (
      <>
        <Button
          titleSize={getSize(SizeType.small_5x)}
          height={hp(6.9)}
          width={wp(90)}
          title={'Sign In'}
          onPress={() => navigation.navigate(Screens.TwoFactorAuth)}
          variant={ButtonVariant.defaultBackground}
        />
      </>
    );
  };

  const renderSocialIcons = () => {
    return (
      <>
        <View style={{flexDirection: 'row', alignSelf: 'center'}}>
          <TouchableOpacity
            style={{
              borderRadius: wp(50),
              borderWidth: wp(0.1),
              borderColor: Colors.secondary_012,
              height: wp(15),
              width: wp(15),
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <CustomImage
              source={images.ioslogo}
              resizeMode="contain"
              height={wp(8)}
              width={wp(8)}
            />
          </TouchableOpacity>
          <BlankSpace width={wp(5)} />
          <TouchableOpacity
            style={{
              borderRadius: wp(50),
              borderWidth: wp(0.1),
              borderColor: Colors.secondary_012,
              height: wp(15),
              width: wp(15),
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <CustomImage
              source={images.googlelogo}
              resizeMode="contain"
              height={wp(8)}
              width={wp(8)}
            />
          </TouchableOpacity>
          <BlankSpace width={wp(5)} />
          <TouchableOpacity
            style={{
              borderRadius: wp(50),
              borderWidth: wp(0.1),
              borderColor: Colors.secondary_012,
              height: wp(15),
              width: wp(15),
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <CustomImage
              source={images.fblogo}
              resizeMode="contain"
              height={wp(8)}
              width={wp(8)}
            />
          </TouchableOpacity>
        </View>
      </>
    );
  };

  return (
    <>
      <Background>
        <BlankSpace height={hp(8)} />
        {renderTitle()}
        <BlankSpace height={hp(4)} />
        {renderInputFields()}
        <BlankSpace height={hp(4)} />
        {renderButton()}
        <BlankSpace height={hp(3.5)} />
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <BlankSpace
            height={wp(0.3)}
            backgroundColor={Colors.secondary_011}
            width={wp(40)}
          />
          <BlankSpace width={wp(3)} />
          <CustomText
            text={'OR'}
            fontFamily={FontsVariant.FigtreeMedium}
            fontSize={textSize.small_2x}
            color={Colors.secondary_010}
          />
          <BlankSpace width={wp(3)} />
          <BlankSpace
            height={wp(0.3)}
            backgroundColor={Colors.secondary_011}
            width={wp(40)}
          />
        </View>
        <BlankSpace height={hp(2)} />
        <CustomText
          text={'You can log in via'}
          fontFamily={FontsVariant.FigtreeRegular}
          fontSize={textSize.small_3x}
          color={Colors.secondary_003}
          style={{alignSelf: 'center'}}
        />
        <BlankSpace height={hp(2)} />
        {renderSocialIcons()}
        <View
          style={{
            flexDirection: 'row',
            position: 'absolute',
            bottom: wp(10),
            alignSelf: 'center',
          }}>
          <CustomText
            text={'Don’t have an account?'}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_4x}
            color={Colors.secondary_003}
          />
          <BlankSpace width={wp(1)} />
          <CustomText
            onPress={() => navigation.navigate(Screens.SignUp)}
            text={'Sign Up'}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={textSize.small_4x}
            color={Colors.secondary_009}
          />
        </View>
      </Background>
    </>
  );
};

export default SignIn;

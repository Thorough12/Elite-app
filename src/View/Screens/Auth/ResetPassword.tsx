import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React from 'react';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {useColor} from '../../../Model/Color/useColor';
import {SizeType, useSize} from '../../../Utils/useSize';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';
import Background from '../../Components/Background';
import {CustomText} from '../../Components/CustomText';
import {BlankSpace} from '../../Components/BlankSpace';
import {FontsVariant} from '../../../Utils/fontsVariant';
import {textSize} from '../../../Utils/textSize';
import {InputField, InputVariant} from '../../Components/InputField';
import {images} from '../../../Utils/ImagePath';
import {Button, ButtonVariant} from '../../Components/Button';
import {CustomImage} from '../../Components/CustomImage';

type Props = NativeStackScreenProps<ScreenParamList, Screens.ResetPassword>;
const ResetPassword = ({navigation}: Props): JSX.Element => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();
  const styles = StyleSheet.create({});

  const renderTitle = () => {
    return (
      <>
        <View>
          <CustomText
            text={'Reset your \npassword'}
            fontFamily={FontsVariant.FigtreeBold}
            fontSize={textSize.extraLarge_1x}
            color={Colors.secondary_006}
          />
          <BlankSpace height={hp(1)} />
          <CustomText
            text={
              'Your new password must be different to \npreviously used password.'
            }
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
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={'Enter password'}
          keyboardType="default"
          label={'Password'}
          leftIcon={true}
          showPasswordEye={true}
          leftImage={images.lock}
        />
        <BlankSpace height={hp(3)} />
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={'Enter confirm password'}
          keyboardType="default"
          label={'Confirm password'}
          leftIcon={true}
          showPasswordEye={true}
          leftImage={images.lock}
        />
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
          title={'Reset Password'}
          onPress={() => navigation.navigate(Screens.SignUp)}
          variant={ButtonVariant.defaultBackground}
        />
      </>
    );
  };
  return (
    <Background>
      <BlankSpace height={hp(8)} />
      {renderTitle()}
      <BlankSpace height={hp(5)} />
      {renderInputFields()}
      <BlankSpace height={hp(3)} />
      {renderButton()}
      <BlankSpace height={hp(5)} />
      <TouchableOpacity style={{flexDirection: 'row', alignSelf: 'center'}}>
        <CustomImage
          source={images.backicon}
          resizeMode="contain"
          height={wp(5)}
          width={wp(5)}
        />
        <BlankSpace width={wp(2)} />
        <CustomText
          onPress={() => navigation.replace(Screens.SignIn)}
          text={'Back to sign in'}
          fontFamily={FontsVariant.FigtreeRegular}
          color={Colors.secondary_003}
          fontSize={textSize.small_4x}
        />
      </TouchableOpacity>
    </Background>
  );
};

export default ResetPassword;

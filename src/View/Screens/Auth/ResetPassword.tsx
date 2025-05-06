import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {useState} from 'react';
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
import RBSheetWrapper from '../../../Adapter/BottomSheet/RBSheetWraper';

type Props = NativeStackScreenProps<ScreenParamList, Screens.ResetPassword>;
const ResetPassword = ({navigation}: Props): JSX.Element => {
  const {wp, hp} = useResponsive();
  const [showResetModal, setShowresetModal] = useState<boolean>(false);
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
          onPress={() => setShowresetModal(true)}
          variant={ButtonVariant.defaultBackground}
        />
      </>
    );
  };
  return (
    <>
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
      <RBSheetWrapper
        height={hp(30)}
        visible={showResetModal}
        onClose={() => setShowresetModal(false)}>
        <>
          <View
            style={{
              backgroundColor: Colors.secondary_001,
              height: wp(20),
              width: wp(20),
              borderWidth: wp(1),
              borderColor: Colors.default_001,
              alignSelf: 'center',
              marginTop: hp(4),
              borderRadius: wp(50),
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <View
              style={{
                width: wp(16),
                height: wp(16),
                borderRadius: wp(9),
                backgroundColor: Colors.default_001,
                justifyContent: 'center',
                alignItems: 'center',
                marginTop: hp(2),
                bottom: hp(1),
              }}>
              <CustomImage
                source={images.tick}
                resizeMode="contain"
                tintColor={Colors.secondary_001}
                width={wp(8)}
                height={wp(8)}
              />
            </View>
          </View>
          <BlankSpace height={hp(2)} />
          <CustomText
            text={'Password updated'}
            fontFamily={FontsVariant.FigtreeBold}
            fontSize={textSize.medium_4x}
            color={Colors.secondary_003}
            style={{textAlign: 'center'}}
          />
          <BlankSpace height={hp(2)} />
          <CustomText
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_3x}
            color={Colors.secondary_003}
            style={{textAlign: 'center'}}>
            {'You have successfully reset your password.\n'}
            Please <Text style={{color: Colors.default_001}}>login</Text> now
          </CustomText>
        </>
      </RBSheetWrapper>
    </>
  );
};

export default ResetPassword;

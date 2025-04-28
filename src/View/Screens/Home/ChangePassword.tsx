import {StyleSheet, Text, View} from 'react-native';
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
import CommonHeader from '../../Components/CommonHeader';
import {BlankSpace} from '../../Components/BlankSpace';
import {InputField, InputVariant} from '../../Components/InputField';
import {FontsVariant} from '../../../Utils/fontsVariant';
import {textSize} from '../../../Utils/textSize';
import {images} from '../../../Utils/ImagePath';
import {Button, ButtonVariant} from '../../Components/Button';

type Props = NativeStackScreenProps<ScreenParamList, Screens.ChangePassword>;
const ChangePassword = ({navigation}: Props): JSX.Element => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();
  const styles = StyleSheet.create({});

  const renderHeader = () => {
    return <CommonHeader title={'Change Password'} isBack={true} />;
  };

  const renderInputFields = () => {
    return (
      <>
        <View style={{paddingHorizontal: wp(5)}}>
          <InputField
            inputTextFont={FontsVariant.FigtreeRegular}
            inputTextSize={textSize.small_2xl}
            variant={InputVariant.SECONDARY}
            placeHolder={'Enter old password'}
            keyboardType="default"
            label={'Old Password'}
            leftIcon={true}
            showPasswordEye={true}
            leftImage={images.lock}
          />
          <BlankSpace height={hp(2.5)} />
          <InputField
            inputTextFont={FontsVariant.FigtreeRegular}
            inputTextSize={textSize.small_2xl}
            variant={InputVariant.SECONDARY}
            placeHolder={'Enter new password'}
            keyboardType="default"
            label={'New Password'}
            leftIcon={true}
            showPasswordEye={true}
            leftImage={images.lock}
          />
          <BlankSpace height={hp(2.5)} />
          <InputField
            inputTextFont={FontsVariant.FigtreeRegular}
            inputTextSize={textSize.small_2xl}
            variant={InputVariant.SECONDARY}
            placeHolder={'Re-enter password'}
            keyboardType="default"
            label={'Confirm Password'}
            leftIcon={true}
            showPasswordEye={true}
            leftImage={images.lock}
          />
        </View>
      </>
    );
  };

  const renderButton = () => {
    return (
      <>
        <View
          style={{position: 'absolute', bottom: wp(8), alignSelf: 'center'}}>
          <Button
            titleSize={getSize(SizeType.small_4x)}
            height={hp(6.9)}
            width={wp(90)}
            title={'Save'}
            onPress={() => console.log('test1')}
            variant={ButtonVariant.defaultBackground}
          />
        </View>
      </>
    );
  };

  return (
    <Background isFullWidthEnabled={true}>
      {renderHeader()}
      <BlankSpace height={hp(8)} />
      {renderInputFields()}
      {renderButton()}
    </Background>
  );
};

export default ChangePassword;

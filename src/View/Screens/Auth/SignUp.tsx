import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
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
import {BlankSpace} from '../../Components/BlankSpace';
import {CustomText} from '../../Components/CustomText';
import {FontsVariant} from '../../../Utils/fontsVariant';
import {textSize} from '../../../Utils/textSize';
import {InputField, InputVariant} from '../../Components/InputField';
import {images} from '../../../Utils/ImagePath';
import {Button, ButtonVariant} from '../../Components/Button';

type Props = NativeStackScreenProps<ScreenParamList, Screens.SignUp>;
const SignUp = ({navigation}: Props): JSX.Element => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();
  const [selectedTab, setSelectedTab] = useState<'Patient' | 'Caregiver'>(
    'Patient',
  );
  const styles = StyleSheet.create({});

  const renderTitle = () => {
    return (
      <>
        <View style={{paddingHorizontal: wp(5)}}>
          <CustomText
            text={'Sign Up'}
            fontFamily={FontsVariant.FigtreeBold}
            fontSize={textSize.extraLarge_1x}
            color={Colors.secondary_006}
          />
          <BlankSpace height={hp(1)} />
          <CustomText
            text={'Please sign up your account to sign in.'}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_3x}
            color={Colors.secondary_003}
          />
        </View>
      </>
    );
  };

  const renderUserSelection = () => {
    return (
      <View style={{flexDirection: 'row', paddingHorizontal: wp(5)}}>
        <TouchableOpacity
          onPress={() => setSelectedTab('Patient')}
          style={{
            height: hp(4.5),
            width: wp(20),
            backgroundColor:
              selectedTab === 'Patient'
                ? Colors.default_001
                : Colors.secondary_001,
            borderRadius: wp(3.5),
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: wp(0.5),
            borderColor: Colors.secondary_013,
          }}>
          <CustomText
            text={'Patient'}
            fontFamily={FontsVariant.FigtreeMedium}
            fontSize={textSize.small_3x}
            color={
              selectedTab === 'Patient'
                ? Colors.secondary_001
                : Colors.default_001
            }
          />
        </TouchableOpacity>
        <BlankSpace width={wp(3)} />
        <TouchableOpacity
          onPress={() => setSelectedTab('Caregiver')}
          style={{
            height: hp(4.5),
            width: wp(25),
            backgroundColor:
              selectedTab === 'Caregiver'
                ? Colors.default_001
                : Colors.secondary_001,
            borderRadius: wp(3.5),
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: wp(0.5),
            borderColor: Colors.secondary_013,
          }}>
          <CustomText
            text={'For Caregiver'}
            fontFamily={FontsVariant.FigtreeMedium}
            fontSize={textSize.small_3x}
            color={
              selectedTab === 'Caregiver'
                ? Colors.secondary_001
                : Colors.default_001
            }
          />
        </TouchableOpacity>
      </View>
    );
  };

  const renderInputFields = () => {
    return (
      <View style={{paddingHorizontal: wp(5)}}>
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={'Enter first name'}
          keyboardType="default"
          label={'First Name'}
          leftIcon={true}
          leftImage={images.user}
        />
        <BlankSpace height={hp(2)} />
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={'Enter last name'}
          keyboardType="default"
          label={'Last Name'}
          leftIcon={true}
          leftImage={images.user}
        />
        <BlankSpace height={hp(2)} />
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={'Enter Email addresss'}
          keyboardType="default"
          label={'Email Address'}
          leftIcon={true}
          leftImage={images.email1}
        />
        <BlankSpace height={hp(2)} />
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
        <BlankSpace height={hp(2)} />
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={'Enter phone number'}
          keyboardType="default"
          label={'Phone Number'}
          leftIcon={true}
          leftImage={images.phone}
        />
        <BlankSpace height={hp(2)} />
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={'Enter Address'}
          keyboardType="default"
          label={'Address'}
          leftIcon={true}
          leftImage={images.locationmarker}
        />
        <BlankSpace height={hp(2)} />
        <CustomText
          text={'Date of Birth'}
          fontFamily={FontsVariant.FigtreeSemiBold}
          fontSize={textSize.small_4x}
          color={Colors.secondary_003}
        />
        <BlankSpace height={hp(1)} />
        <View style={{flexDirection: 'row'}}>
          <InputField
            inputTextFont={FontsVariant.FigtreeRegular}
            inputTextSize={textSize.small_2xl}
            variant={InputVariant.SECONDARY}
            placeHolder={'DD'}
            keyboardType="default"
            width={wp(20)}
          />
          <BlankSpace width={wp(1)} />
          <InputField
            inputTextFont={FontsVariant.FigtreeRegular}
            inputTextSize={textSize.small_2xl}
            variant={InputVariant.SECONDARY}
            placeHolder={'MM'}
            keyboardType="default"
            width={wp(20)}
          />
          <BlankSpace width={wp(1)} />
          <InputField
            inputTextFont={FontsVariant.FigtreeRegular}
            inputTextSize={textSize.small_2xl}
            variant={InputVariant.SECONDARY}
            placeHolder={'YYYY'}
            keyboardType="default"
            width={wp(20)}
          />
        </View>
      </View>
    );
  };

  const renderButton = () => {
    return (
      <View style={{paddingHorizontal: wp(5)}}>
        <Button
          titleSize={getSize(SizeType.small_5x)}
          height={hp(6.9)}
          width={wp(90)}
          title={'Sign Up'}
          onPress={() => navigation.navigate(Screens.TabScreen)}
          variant={ButtonVariant.defaultBackground}
        />
      </View>
    );
  };
  return (
    <>
      <Background isFullWidthEnabled={true}>
        <BlankSpace height={hp(8)} />
        {renderTitle()}
        <BlankSpace height={hp(3)} />
        {renderUserSelection()}
        <BlankSpace height={hp(3)} />

        {/* //Due to ScrollView the input field is getting cut from the right end slightly// */}
        <ScrollView showsVerticalScrollIndicator={false}>
          {renderInputFields()}
          <BlankSpace height={hp(3)} />
          {renderButton()}
          <BlankSpace height={hp(3)} />
          <View
            style={{
              flexDirection: 'row',
              bottom: hp(1),
              alignSelf: 'center',
            }}>
            <CustomText
              text={'Already have an account?'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
            />
            <BlankSpace width={wp(1)} />
            <CustomText
              onPress={() => navigation.navigate(Screens.TabScreen)}
              text={'Sign Up'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_009}
            />
          </View>
        </ScrollView>
        <BlankSpace height={hp(1)} />
      </Background>
    </>
  );
};

export default SignUp;

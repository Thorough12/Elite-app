import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {createRef, useState} from 'react';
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
import {CustomDropdown} from '../../Components/CustomDropdown';
import {Dropdowndata} from '../../Components/Const';
import {CustomImage} from '../../Components/CustomImage';
import CustomSwitch from '../../Components/CustomSwitch';
import RBSheetWrapper from '../../../Adapter/BottomSheet/RBSheetWraper';
import {produce} from 'immer';
import {TextInput} from 'react-native-gesture-handler';

type Props = NativeStackScreenProps<ScreenParamList, Screens.SignUp>;
const SignUp = ({navigation}: Props): JSX.Element => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();
  const [showRegistrationModal, setShowRegistrationModal] =
    useState<boolean>(false);
  const [selectedTab, setSelectedTab] = useState<'Patient' | 'Caregiver'>(
    'Patient',
  );

  const styles = StyleSheet.create({});

  const TPIN_INPUTSIZE = 6;

  const [tpin, setTpin] = useState<string[]>(Array(TPIN_INPUTSIZE).fill(''));
  const [confirmTpin, setConfirmTpin] = useState<string[]>(
    Array(TPIN_INPUTSIZE).fill(''),
  );

  const [inputRefs, setInputRefs] = useState(
    Array(TPIN_INPUTSIZE * 2)
      .fill('')
      .map(() => createRef<TextInput>()),
  );

  const renderTPINInput = (isRetype: boolean) => {
    const input_JSX: JSX.Element[] = [];

    let curr_index = 0;
    let max_limit: number = TPIN_INPUTSIZE;

    //if retype tpin continue than
    if (isRetype) {
      curr_index = TPIN_INPUTSIZE;
      max_limit = TPIN_INPUTSIZE * 2;
    }

    for (let i = curr_index; i < max_limit; i++) {
      input_JSX.push(
        <TextInput
          // caretHidden={true}
          ref={inputRefs[i]}
          key={i}
          maxLength={1}
          value={!isRetype ? tpin[i] : confirmTpin[i - TPIN_INPUTSIZE]}
          keyboardType="numeric"
          placeholder="0"
          textAlign="center"
          multiline={true}
          placeholderTextColor={Colors.secondary_004}
          style={{
            width: wp(13.5),
            height: wp(15),
            borderWidth: wp(0.2),
            borderColor: Colors.secondary_005,
            borderRadius: wp(5),
            backgroundColor: Colors.secondary_001,
            color: Colors.secondary_002,
            textAlign: 'center',
            fontSize: textSize.medium_1x,
            fontFamily: FontsVariant.FigtreeRegular,
            marginLeft: i === 6 ? 0 : wp(2),
            right: wp(6),
          }}
          onKeyPress={({nativeEvent: {key}}) => {
            // update tpin
            !isRetype
              ? setTpin(
                  produce(draft => {
                    draft[i] = key === 'Backspace' ? '' : key;
                    return draft;
                  }),
                )
              : setConfirmTpin(
                  produce(draft => {
                    draft[i - TPIN_INPUTSIZE] = key === 'Backspace' ? '' : key;
                    return draft;
                  }),
                );

            //change focus of tpin
            if (key === 'Backspace') {
              inputRefs[i - 1]?.current?.focus();
            } else {
              inputRefs[i + 1]?.current?.focus();
            }
          }}
        />,
      );
    }
    return (
      <View
        style={{
          width: wp(60),
          flexDirection: 'row',
          justifyContent: 'space-between',
          paddingHorizontal: wp(5),
        }}>
        {input_JSX}
      </View>
    );
  };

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

        {/* ---here for careGiver------ */}
      </View>
    );
  };

  const renderCareGiverInputFields = () => {
    return (
      <>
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

          {/* ---here for careGiver------ */}
          <BlankSpace height={hp(1.5)} />
          <View>
            <CustomDropdown
              label={'Role'}
              data={Dropdowndata}
              placeholder={'Select role'}
              leftIcon={images.person}
            />
            <BlankSpace height={hp(1.5)} />
            <InputField
              inputTextFont={FontsVariant.FigtreeRegular}
              inputTextSize={textSize.small_2xl}
              variant={InputVariant.SECONDARY}
              placeHolder={'Enter number'}
              keyboardType="default"
              label={'Social Security number'}
              leftIcon={true}
              leftImage={images.shieldcheck}
            />
            <BlankSpace height={hp(2)} />

            <View
              style={{
                backgroundColor: '#F4F2F9',
                width: wp(90),
                height: wp(18),
                flexDirection: 'row',
                alignItems: 'center',
                borderRadius: wp(3),
                paddingHorizontal: wp(5),
                justifyContent: 'space-between',
              }}>
              <View
                style={{
                  backgroundColor: Colors.secondary_001,
                  width: wp(14),
                  height: wp(14),
                  borderRadius: wp(3),
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: wp(4),
                }}>
                <CustomImage
                  source={images.marker}
                  resizeMode="contain"
                  width={wp(8)}
                  height={wp(8)}
                />
              </View>

              <View style={{flex: 1}}>
                <CustomText
                  text="Location"
                  fontFamily={FontsVariant.FigtreeSemiBold}
                  fontSize={textSize.small_4x}
                  color={Colors.secondary_003}
                />
                <BlankSpace height={hp(0.5)} />
                <CustomText
                  text="Choose nearby location"
                  fontFamily={FontsVariant.FigtreeRegular}
                  fontSize={textSize.small_3x}
                  color={Colors.secondary_004}
                />
              </View>

              <CustomSwitch />
            </View>
            <BlankSpace height={hp(2)} />
            <CustomDropdown
              label={'Location'}
              data={Dropdowndata}
              placeholder={'Choose location'}
              leftIcon={images.locationmarker}
            />
          </View>
        </View>
      </>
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
          onPress={() => {
            if (selectedTab === 'Caregiver') {
              setShowRegistrationModal(true);
            } else {
              navigation.navigate(Screens.TabScreen);
            }
          }}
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
        <ScrollView showsVerticalScrollIndicator={false}>
          {selectedTab === 'Caregiver'
            ? renderCareGiverInputFields()
            : renderInputFields()}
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

      {/* --------Registration modal------------ */}
      <RBSheetWrapper
        height={hp(50)}
        visible={showRegistrationModal}
        onClose={() => setShowRegistrationModal(false)}>
        <View>
          <View
            style={{
              backgroundColor: Colors.secondary_001,
              height: wp(20),
              width: wp(20),
              borderWidth: wp(1),
              borderColor: Colors.default_001,
              alignSelf: 'center',
              marginTop: hp(2),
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
          <CustomText
            text={'Registration Successful!'}
            fontSize={textSize.medium_3x}
            color={'black'}
            fontFamily={FontsVariant.FigtreeSemiBold}
            style={{marginTop: hp(2), textAlign: 'center'}}
          />
          <BlankSpace height={hp(2.5)} />
          <CustomText
            text={'Your account has been successfully\nregistered.'}
            fontSize={textSize.small_3x}
            color={Colors.secondary_004}
            fontFamily={FontsVariant.FigtreeRegular}
            style={{textAlign: 'center'}}
          />
          <BlankSpace height={hp(2)} />
          <CustomText
            text={'Your pin'}
            fontSize={textSize.medium_2x}
            color={Colors.secondary_006}
            fontFamily={FontsVariant.FigtreeSemiBold}
            style={{textAlign: 'center'}}
          />

          <BlankSpace height={hp(2)} />
          <View style={{paddingHorizontal: wp(5)}}>
            {renderTPINInput(true)}
          </View>
          <BlankSpace height={hp(4)} />
          <Button
            title={'Ok'}
            width={wp(25)}
            height={hp(6)}
            variant={ButtonVariant.defaultBackground}
            onPress={() => navigation.navigate(Screens.CaregiverBottomTab)}
            titleSize={getSize(SizeType.small_4x)}
            style={{alignSelf: 'center'}}
          />
        </View>
      </RBSheetWrapper>
    </>
  );
};

export default SignUp;

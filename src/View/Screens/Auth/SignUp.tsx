import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {createRef, useRef, useState} from 'react';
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
import {useFormik} from 'formik';
import {initialFormValues, Schemas} from '../../../Adapter/Yup/Schemas';
import {createAccountInformationTypes} from '../../../Model/Types/AuthTypes';
import {useTranslate} from '../../../i18n/useTranslate';
import {lngKey} from '../../../i18n/lngKey';
import {CustomGoogleAutoComplete} from '../../Components/CustomGoogleAutoComplete';
import RegisterPinForCaregiver from '../../Components/Caregiver/RegisterPinModal';

type Props = NativeStackScreenProps<ScreenParamList, Screens.SignUp>;
const SignUp = ({navigation}: Props): JSX.Element => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();
  const {translate} = useTranslate();

  const dayRef = useRef<TextInput>(null);
  const monthRef = useRef<TextInput>(null);
  const yearRef = useRef<TextInput>(null);

  const [showRegistrationModal, setShowRegistrationModal] =
    useState<boolean>(false);
  const [selectedTab, setSelectedTab] = useState<'Patient' | 'Caregiver'>(
    'Patient',
  );

  const {
    values,
    handleSubmit,
    handleBlur,
    setFieldValue,
    errors,
    touched,
    handleChange,
  } = useFormik({
    initialValues: initialFormValues.createAccountInitialValues,
    validationSchema: Schemas.createAccountSchema,
    onSubmit: (values: createAccountInformationTypes) => {},
  });

 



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

  const handelPlaces = (item: any) => {
    const city =
      item.addressComponents.find(comp => comp.types?.includes('locality'))
        ?.longText || '';
  
    const zipcode =
      item.addressComponents.find(comp => comp.types?.includes('postal_code'))
        ?.longText || '';
  
    const state =
      item.addressComponents.find(comp =>
        comp.types?.includes('administrative_area_level_1'),
      )?.longText || '';
  
    const lat = item.location?.latitude ?? null;
    const lon = item.location?.longitude ?? null;
    const street_address = item.address || '';
  
    console.log('Parsed Place Info:', {
      city,
      zipcode,
      state,
      lat,
      lon,
      street_address,
    });

  setFieldValue('city', city);
  setFieldValue('zipcode', zipcode);
  setFieldValue('state', state);
  setFieldValue('lat', lat);
  setFieldValue('lon', lon);
  setFieldValue('street_address', street_address);
  };
  

  const renderInputFields = () => {
    return (
      <View style={{paddingHorizontal: wp(5)}}>
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={translate(lngKey.enterFirstName)}
          keyboardType="default"
          label={translate(lngKey.firstName)}
          leftIcon={true}
          leftImage={images.user}
          onBlur={handleBlur('first_name')}
          value={values.first_name}
          error={errors.first_name}
          isEnableError={!!(errors.first_name && touched.first_name)}
          onChangeText={handleChange('first_name')}
        />
        <BlankSpace height={hp(2)} />
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={translate(lngKey.enterLastName)}
          keyboardType="default"
          label={translate(lngKey.lastName)}
          leftIcon={true}
          leftImage={images.user}
          onBlur={handleBlur('last_name')}
          value={values.last_name}
          error={errors.last_name}
          isEnableError={!!(errors.last_name && touched.last_name)}
          onChangeText={handleChange('last_name')}
        />
        <BlankSpace height={hp(2)} />
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={translate(lngKey.enterEmailAddress)}
          keyboardType="default"
          label={translate(lngKey.emailAddress)}
          leftIcon={true}
          leftImage={images.email1}
          onBlur={handleBlur('email')}
          value={values.email}
          error={errors.email}
          isEnableError={!!(errors.email && touched.email)}
          onChangeText={handleChange('email')}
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
          onBlur={handleBlur('password')}
          value={values.password}
          error={errors.password}
          isEnableError={!!(errors.password && touched.password)}
          onChangeText={handleChange('password')}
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
          onBlur={handleBlur('phone')}
          value={values.phone}
          error={errors.phone}
          isEnableError={!!(errors.phone && touched.phone)}
          onChangeText={handleChange('phone')}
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
          onBlur={handleBlur('street_address')}
          value={values.street_address}
          error={errors.street_address}
          isEnableError={!!(errors.street_address && touched.street_address)}
          onChangeText={handleChange('street_address')}
        />
        <CustomGoogleAutoComplete
          text={values.street_address}
          label="Location"
          placeData={handelPlaces}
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
            ref={dayRef}
            maxLength={2}
            inputTextFont={FontsVariant.FigtreeRegular}
            inputTextSize={textSize.small_2xl}
            variant={InputVariant.SECONDARY}
            placeHolder={'DD'}
            keyboardType="numeric"
            width={wp(20)}
            onChangeText={text => {
              setFieldValue('dob.day', text);
              if (text.length === 2) monthRef.current?.focus();
            }}
            onBlur={handleBlur('dob.day')}
            error={errors.dob?.day}
            isEnableError={!!(errors.dob?.day && touched.dob?.day)}
          />
          <BlankSpace width={wp(1)} />
          <InputField
            ref={monthRef}
            maxLength={2}
            inputTextFont={FontsVariant.FigtreeRegular}
            inputTextSize={textSize.small_2xl}
            variant={InputVariant.SECONDARY}
            placeHolder={'MM'}
            keyboardType="numeric"
            width={wp(20)}
            onChangeText={text => {
              setFieldValue('dob.month', text);
              if (text.length === 2) yearRef.current?.focus();
            }}
            onBlur={handleBlur('dob.month')}
            error={errors.dob?.month}
            isEnableError={!!(errors.dob?.month && touched.dob?.month)}
          />
          <BlankSpace width={wp(1)} />
          <InputField
            ref={yearRef}
            maxLength={4}
            inputTextFont={FontsVariant.FigtreeRegular}
            inputTextSize={textSize.small_2xl}
            variant={InputVariant.SECONDARY}
            placeHolder={'YYYY'}
            keyboardType="numeric"
            onChangeText={text => setFieldValue('dob.year', text)}
            onBlur={handleBlur('dob.year')}
            error={errors.dob?.year}
            isEnableError={!!(errors.dob?.year && touched.dob?.year)}
            width={wp(20)}
          />
        </View>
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
            // if (selectedTab === 'Caregiver') {
            //   setShowRegistrationModal(true);
            // } else {

            //    navigation.navigate(Screens.TabScreen);
            // }
            handleSubmit();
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
        onClose={() => setShowRegistrationModal(false)} >
          <RegisterPinForCaregiver/>
        </RBSheetWrapper>
    </>
  );
};

export default SignUp;

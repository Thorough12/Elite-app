/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable react-native/no-inline-styles */
import {
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {memo, useEffect, useRef, useState} from 'react';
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
import {TextInput} from 'react-native-gesture-handler';
import {useFormik} from 'formik';
import {initialFormValues, Schemas} from '../../../Adapter/Yup/Schemas';
import {createAccountInformationTypes} from '../../../Types/AuthTypes';
import {useTranslate} from '../../../i18n/useTranslate';
import {lngKey} from '../../../i18n/lngKey';
import {CustomGoogleAutoComplete} from '../../Components/CustomGoogleAutoComplete';
// import RegisterPinForCaregiver from '../../Components/Caregiver/RegisterPinModal';
import {END_POINTS, USER_TYPE} from '../../../Utils/constants';
import {apiServices} from '../../../Adapter/Axios/axiosService';
import {useMutation} from '@tanstack/react-query';
import {ToastMessage} from '../../../Adapter/Alert/ToastMessage';
import {colorLog} from '../../../Utils/colorLog';
import {ErrorMethods} from '../../../Utils/ErrorHandler';
// @ts-ignore
import {useAppSelector} from '../../../Adapter/Redux/Store/useAppSelector';
import {
  formatDateOfBirth,
  getLanguage,
  validateDateOfBirth,
} from '../../../Utils/utilsMethods';
import {useAppDispatch} from '../../../Adapter/Redux/Store/useAppDispatch';
import {setSessionId} from '../../../Model/Auth/authSlice';
import {errorTypes} from '../../../Types/types';

type Props = NativeStackScreenProps<ScreenParamList, Screens.SignUp>;
const SignUp = ({navigation}: Props): JSX.Element => {
  const {wp, hp} = useResponsive();

  // used memo to avoid unecessary re renders
  const UserTypeButton = memo(
    ({
      item,
      isSelected,
      onPress,
      Colors,
      translate,
      wp,
      hp,
    }: {
      item: {label: string; value: string};
      isSelected: boolean;
      onPress: () => void;
      Colors: ReturnType<typeof useColor>;
      translate: (key: string) => string;
      wp: (percentage: number) => number;
      hp: (percentage: number) => number;
    }) => {
      return (
        <TouchableOpacity
          onPress={onPress}
          style={{
            height: hp(4.5),
            paddingHorizontal: wp(4),
            backgroundColor: isSelected
              ? Colors.default_001
              : Colors.secondary_001,
            borderRadius: wp(3.5),
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: wp(0.5),
            borderColor: Colors.secondary_013,
          }}>
          <CustomText
            text={translate(item.label)}
            fontFamily={FontsVariant.FigtreeMedium}
            fontSize={textSize.small_3x}
            color={isSelected ? Colors.secondary_001 : Colors.default_001}
          />
        </TouchableOpacity>
      );
    },
    (prevProps, nextProps) =>
      prevProps.isSelected === nextProps.isSelected &&
      prevProps.item.value === nextProps.item.value,
  );

  const Colors = useColor();
  const {getSize} = useSize();
  const {translate} = useTranslate();

  const dispatch = useAppDispatch();

  const service = useAppSelector(state => state.MasterDataSlice.SERVICE);
  const [cleanSuggestion, setcleanSuggestion] = useState<any>(false);
  const dayRef = useRef<TextInput>(null);
  const monthRef = useRef<TextInput>(null);
  const yearRef = useRef<TextInput>(null);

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
    onSubmit: (values: createAccountInformationTypes) => {
      console.log('Form Submitted:', values);
      console.log('values', values);
      Keyboard.dismiss();
      if (validateDateOfBirth(values.dob)) {
        mutate({...values, dob: formatDateOfBirth(values.dob)});
      } else {
        ToastMessage.TOAST_LONG_BOTTOM(translate(lngKey.InvalidDateMsg));
      }
      mutate(values);
    },
  });

  const renderTitle = () => {
    return (
      <>
        <View style={{paddingHorizontal: wp(5)}}>
          <CustomText
            text={translate(lngKey.signUp)}
            fontFamily={FontsVariant.FigtreeBold}
            fontSize={textSize.extraLarge_1x}
            color={Colors.secondary_006}
          />
          <BlankSpace height={hp(1)} />
          <CustomText
            text={translate(lngKey.Pleasesign)}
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
      <View style={{height: hp(6)}}>
        <FlatList
          data={USER_TYPE}
          horizontal
          contentContainerStyle={{paddingHorizontal: wp(5)}}
          keyExtractor={item => item.value}
          ItemSeparatorComponent={() => <BlankSpace width={wp(3)} />}
          renderItem={({item}) => {
            const isSelected = values.role === item.value;

            return (
              <UserTypeButton
                item={item}
                isSelected={isSelected}
                Colors={Colors}
                translate={translate}
                wp={wp}
                hp={hp}
                onPress={() => {
                  setFieldValue('social_security_no', '');
                  setFieldValue('services', []);
                  setFieldValue('role', item.value);
                }}
              />
            );
          }}
        />
      </View>
    );
  };

  const handelPlaces = (item: any) => {
    setcleanSuggestion(true)
    const city =
      item.addressComponents.find(comp => comp.types?.includes('locality'))
        ?.longText || '';
    const country =
      item.addressComponents.find(comp => comp.types?.includes('country'))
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
    setFieldValue('country', country);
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
          keyboardType="email-address"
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
          placeHolder={translate(lngKey.Enterpassword)}
          keyboardType="default"
          label={translate(lngKey.Password)}
          leftIcon={true}
          showPasswordEye={true}
          leftImage={images.lock}
          onBlur={handleBlur('password')}
          value={values.password}
          error={errors.password}
          isEnableError={!!(errors.password && touched.password)}
          onChangeText={handleChange('password')}
          secureTextEntry={true}
        />
        <BlankSpace height={hp(2)} />
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={translate(lngKey.Enterphone)}
          keyboardType="number-pad"
          label={translate(lngKey.PhoneNumber)}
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
          placeHolder={translate(lngKey.EnterAddress)}
          keyboardType="default"
          label={translate(lngKey.Address)}
          leftIcon={true}
          leftImage={images.locationmarker}
          onBlur={handleBlur('street_address')}
          value={values.street_address}
          error={
            errors.street_address ||
            errors.zipcode ||
            errors.city ||
            errors.state ||
            errors.lat ||
            errors.lon
          }
          isEnableError={
            !!(errors.street_address && touched.street_address) ||
            !!(errors.zipcode && touched.zipcode) ||
            !!(errors.city && touched.city) ||
            !!(errors.state && touched.state) ||
            !!(errors.lat && touched.lat) ||
            !!(errors.lon && touched.lon)
          }
          onChangeText={handleChange('street_address')}
        />
        <CustomGoogleAutoComplete
          text={values.street_address}
          label={translate(lngKey.Location)}
          placeData={handelPlaces}
          cleanSuggetion={cleanSuggestion}
        />
        <BlankSpace height={hp(2)} />
        <CustomText
          text={translate(lngKey.DOB)}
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
            placeHolder={translate(lngKey.DD)}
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
            placeHolder={translate(lngKey.MM)}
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
            placeHolder={translate(lngKey.YYYY)}
            keyboardType="numeric"
            onChangeText={text => {
              setFieldValue('dob.year', text);
              //  if (text.length === 4) Keyboard.dismiss();
            }}
            onBlur={handleBlur('dob.year')}
            error={errors.dob?.year}
            isEnableError={!!(errors.dob?.year && touched.dob?.year)}
            width={wp(20)}
          />
        </View>
        <BlankSpace height={hp(2)} />
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={translate(lngKey.Enterbio)}
          keyboardType="default"
          label={translate(lngKey.Description)}
          leftIcon={true}
          leftImage={images.inactiveassesment}
          onBlur={handleBlur('user_description')}
          value={values.user_description}
          error={errors.user_description}
          isEnableError={
            !!(errors.user_description && touched.user_description)
          }
          onChangeText={handleChange('user_description')}
          multiline
        />
        <BlankSpace height={hp(2)} />
      </View>
    );
  };

  const renderCareGiverInputFields = () => {
    return (
      <>
        <View style={{paddingHorizontal: wp(5)}}>
          <BlankSpace height={hp(1.5)} />
          <View>
            <CustomDropdown
              label={translate(lngKey.Role)}
              data={[
                {label: lngKey.Client, value: 'client'},
                {label: lngKey.Caregiver, value: 'caregiver'},
                {label: lngKey.Agency, value: 'agency'},
              ]}
              values={values.role} // Formik current value
              onSelect={value => setFieldValue('role', value)}
              placeholder={translate(lngKey.Selectrole)}
              leftIcon={images.person}
            />
            <BlankSpace height={hp(1.5)} />
            <InputField
              inputTextFont={FontsVariant.FigtreeRegular}
              inputTextSize={textSize.small_2xl}
              variant={InputVariant.SECONDARY}
              placeHolder={translate(lngKey.Enternumber)}
              keyboardType="numeric"
              label={translate(lngKey.SocialSecuritynumber)}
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
                  text={translate(lngKey.Location)}
                  fontFamily={FontsVariant.FigtreeSemiBold}
                  fontSize={textSize.small_4x}
                  color={Colors.secondary_003}
                />
                <BlankSpace height={hp(0.5)} />
                <CustomText
                  text={translate(lngKey.Choosenearbylocation)}
                  fontFamily={FontsVariant.FigtreeRegular}
                  fontSize={textSize.small_3x}
                  color={Colors.secondary_004}
                />
              </View>

              <CustomSwitch />
            </View>
            <BlankSpace height={hp(2)} />
            <CustomDropdown
              label={translate(lngKey.Location)}
              data={Dropdowndata}
              placeholder={translate(lngKey.Chooselocation)}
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
          isButtonDisabled={isPending}
          isButtonLoading={isPending}
          titleSize={getSize(SizeType.small_5x)}
          height={hp(6.9)}
          width={wp(90)}
          title={translate(lngKey.signUp)}
          onPress={() => {
            handleSubmit();

            // navigation.navigate(Screens.Verification)
          }}
          variant={ButtonVariant.defaultBackground}
        />
      </View>
    );
  };

  const {mutate, isPending} = useMutation({
    mutationKey: [END_POINTS.REGISTER],
    mutationFn: async (body: createAccountInformationTypes): Promise<any> => {
      return await apiServices.postCall(
        END_POINTS.REGISTER,
        body,
        {},
        {
          'Accept-Language': getLanguage()?.value,
        },
      );
    },
    onSuccess: (data: any) => {
      colorLog.green(data.data);
      ToastMessage.TOAST_LONG_BOTTOM(data?.message);
      dispatch(setSessionId(data.data));
      navigation.replace(Screens.Verification);
    },
    onError: (error: errorTypes) => {
      ErrorMethods.errorHandler(error);
    },
  });

  return (
    <>
      <Background isFullWidthEnabled={true}>
        <StatusBar
          backgroundColor={Colors.secondary_001}
          barStyle="dark-content"
        />
        <BlankSpace height={hp(8)} />
        {renderTitle()}
        <BlankSpace height={hp(3)} />
        {renderUserSelection()}
        <KeyboardAvoidingView
          style={{flex: 1}}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}>
          <ScrollView
            style={{flex: 1}}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{paddingBottom: hp(3)}} // Adjusted padding here
            showsVerticalScrollIndicator={false}>
            {renderInputFields()}
            {values.role === 'caregiver' && (
              <View style={{paddingHorizontal: wp(5)}}>
                <BlankSpace height={hp(1.5)} />
                <InputField
                  inputTextFont={FontsVariant.FigtreeRegular}
                  inputTextSize={textSize.small_2xl}
                  variant={InputVariant.SECONDARY}
                  placeHolder={translate(lngKey.Enternumber)}
                  keyboardType="numeric"
                  label={translate(lngKey.SocialSecuritynumber)}
                  leftIcon={true}
                  leftImage={images.shieldcheck}
                  onBlur={handleBlur('social_security_no')}
                  value={values.social_security_no}
                  error={errors.social_security_no}
                  isEnableError={
                    !!(errors.social_security_no && touched.social_security_no)
                  }
                  onChangeText={handleChange('social_security_no')}
                />
                <BlankSpace height={hp(2)} />
                <CustomDropdown
                  dropdownPosition={'bottom'}
                  label={translate(lngKey.Services)}
                  data={service}
                  values={values?.services || []} // Formik current value
                  onSelect={value => setFieldValue('services', value)}
                  placeholder={translate(lngKey.Selectyourservice)}
                  leftIcon={images.person}
                  multiSelector
                />
              </View>
            )}
            <BlankSpace height={hp(3)} />

            {renderButton()}
            <View
              style={{
                flexDirection: 'row',
                // position: 'absolute',
                top: hp(3),
                alignSelf: 'center',
              }}>
              <CustomText
                text={translate(lngKey.Alreadyhaveanaccount)}
                fontFamily={FontsVariant.FigtreeRegular}
                fontSize={textSize.small_4x}
                color={Colors.secondary_003}
              />
              <BlankSpace width={wp(1)} />
              <CustomText
                onPress={() => navigation.navigate(Screens.SignIn)}
                text={translate(lngKey.SignIn)}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={textSize.small_4x}
                color={Colors.secondary_009}
              />
            </View>
            <BlankSpace height={hp(3)} />
          </ScrollView>
        </KeyboardAvoidingView>
        <BlankSpace height={hp(1)} />
      </Background>

      {/* --------Registration modal------------ */}
      {/* <RBSheetWrapper
        height={hp(50)}
        visible={showRegistrationModal}
        onClose={() => setShowRegistrationModal(false)}>
        <RegisterPinForCaregiver />
      </RBSheetWrapper> */}
    </>
  );
};

export default SignUp;

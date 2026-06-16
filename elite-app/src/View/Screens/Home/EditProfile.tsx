import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated from 'react-native-reanimated';
import React, { useRef, useState } from 'react';
import Background from '../../Components/Background';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { SizeType, useSize } from '../../../Utils/useSize';
import CommonHeader from '../../Components/CommonHeader';
import { BlankSpace } from '../../Components/BlankSpace';
import { InputField, InputVariant } from '../../Components/InputField';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { textSize } from '../../../Utils/textSize';
import { images } from '../../../Utils/ImagePath';
import { CustomDropdown } from '../../Components/CustomDropdown';
import { Dropdowndata, GenderList } from '../../Components/Const';
import { CustomText } from '../../Components/CustomText';
import { Button, ButtonVariant } from '../../Components/Button';
import { CustomImage } from '../../Components/CustomImage';
import ProfilePhotoUploader from '../../Components/ProfilePhotoUploader';
import { isEmptyArray, useFormik } from 'formik';
import { initialFormValues, Schemas } from '../../../Adapter/Yup/Schemas';
import {
  createAccountInformationTypes,
  EditProfileType,
  UserType,
} from '../../../Types/AuthTypes';
import {
  formatDateOfBirth,
  isCaregiver,
  isClient,
  parseDateString,
  validateDateOfBirth,
} from '../../../Utils/utilsMethods';
import { getResponsiveValue } from '../../../Controller/Styles/useResponsive';
import { ToastMessage } from '../../../Adapter/Alert/ToastMessage';
import { useMutation } from '@tanstack/react-query';
import { END_POINTS } from '../../../Utils/constants';
import { apiServices } from '../../../Adapter/Axios/axiosService';
import { colorLog } from '../../../Utils/colorLog';
import { ErrorMethods } from '../../../Utils/ErrorHandler';
import { errorTypes, NavigationProp } from '../../../Types/types';
import { useAppSelector } from '../../../Adapter/Redux/Store/useAppSelector';
import { CustomGoogleAutoComplete } from '../../Components/CustomGoogleAutoComplete';
import { useFetchUserProfile } from '../../../Utils/apiCommonMethods';
import { useNavigation } from '@react-navigation/native';
import { useTranslate } from '../../../i18n/useTranslate';
import { lngKey } from '../../../i18n/lngKey';
import { WWAnimatedView } from '../../Components/atoms';

const EditProfile = () => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { translate } = useTranslate();
  const { getSize } = useSize();
  const styles = StyleSheet.create({});
  const navigation = useNavigation<NavigationProp>();

  const dayRef = useRef<TextInput>(null);
  const monthRef = useRef<TextInput>(null);
  const yearRef = useRef<TextInput>(null);
  const [cleanSuggestion, setcleanSuggestion] = useState<any>(true);

  //Redux
  const userDetails: UserType = useAppSelector(state => state.AuthSlice.USER);
  const token = useAppSelector(state => state.AuthSlice.TOKEN);
  const service = useAppSelector(state => state.MasterDataSlice.SERVICE);

  console.log('USER ROLE ===>', userDetails?.role);

  //initial state update.
  const buildInitialUserInfoValues = (
    overrides: Partial<UserType> = {},
  ): EditProfileType => ({
    first_name: overrides.first_name || '',
    last_name: overrides.last_name || '',
    email: overrides.email || '',
    phone: overrides.phone || '',
    dob: parseDateString(overrides.dob || ''),
    state: overrides.state || '',
    city: overrides.city || '',
    zipcode: overrides.zipcode || '',
    lat: overrides.lat || null,
    lon: overrides.lon || null,
    street_address: overrides.street_address || '',
    gender: overrides.gender || '',
    profile_picture_url: overrides.profile_picture_url || '',
    country: overrides?.country || '',
    user_description: overrides?.about || '',
    services: extracId(overrides.services) || [],
    emergency_contact_name: overrides.emergency_contact_name || '',
    emergency_contact_number: overrides.emergency_contact_number || '',
  });

  const extracId = (item: any) => {
    if (!Array.isArray(item) || item.length === 0) return [];
    return item.map(x => x.id);
  };

  //Formik
  const {
    values,
    handleSubmit,
    handleBlur,
    setFieldValue,
    errors,
    touched,
    handleChange,
  } = useFormik({
    initialValues: buildInitialUserInfoValues(userDetails),
    validationSchema: Schemas.editUserSchema,
    onSubmit: (values: EditProfileType) => {
      console.log('Form Submitted:', values);
      console.log('values', values);
      Keyboard.dismiss();
      if (validateDateOfBirth(values.dob)) {
        const formattedDob = (values.dob.day && values.dob.month && values.dob.year)
          ? formatDateOfBirth(values.dob)
          : null;

        mutateUserEdit({
          body: {
            ...values, dob: formattedDob,
            // emergency_contact_name: "sougata",
            // emergency_contact_number: "7980907071",
          } as any,
          token: token,
        });
      } else {
        ToastMessage.TOAST_LONG_BOTTOM(translate(lngKey.Invaliddaterange));
      }
    },
  });

  console.log('errors', errors);

  //Edit user API.
  const { mutate: mutateUserEdit, isPending: isPendingUserEdit } = useMutation({
    mutationKey: [END_POINTS.PROFILE_EDIT],
    mutationFn: async ({
      body,
      token,
    }: {
      body: createAccountInformationTypes;
      token: string;
    }): Promise<any> => {
      return await apiServices.patchCall(END_POINTS.PROFILE_EDIT, body, {}, {});
    },
    onSuccess: (data: any) => {
      colorLog.green(data.data);
      ToastMessage.TOAST_LONG_BOTTOM(data?.message);
      fetchUserProfile(token);
    },
    onError: (error: errorTypes) => {
      ErrorMethods.errorHandler(error);
    },
  });

  //Get user.
  const { mutate: fetchUserProfile, isPending: isFetchingUser } =
    useFetchUserProfile(async (userDetails: UserType) => {
      navigation.goBack();
    });

  //Handling date selection.
  const handelPlaces = (item: any) => {
    setcleanSuggestion(true)
    const city =
      item.addressComponents?.find((comp: any) => comp.types?.includes('locality'))
        ?.longText || '';

    const zipcode =
      item.addressComponents?.find((comp: any) => comp.types?.includes('postal_code'))
        ?.longText || '';

    const state =
      item.addressComponents?.find((comp: any) =>
        comp.types?.includes('administrative_area_level_1'),
      )?.longText || '';

    const country =
      item.addressComponents?.find((comp: any) => comp.types?.includes('country'))
        ?.longText || '';

    const lat = item.location?.latitude ?? null;
    const lon = item.location?.longitude ?? null;
    const street_address = item.address || '';

    setFieldValue('city', city);
    setFieldValue('zipcode', zipcode);
    setFieldValue('state', state);
    setFieldValue('lat', lat);
    setFieldValue('lon', lon);
    setFieldValue('street_address', street_address);
    setFieldValue('country', country);
  };

  const renderHeader = () => {
    return (
      <WWAnimatedView type="zoomIn" duration={400} delay={100}>
        <CommonHeader title={translate(lngKey.EditDetails)} isBack={true} />
      </WWAnimatedView>
    );
  };

  const renderInputFields = () => {
    return (
      <View style={{ width: '90%', marginLeft: wp(5), marginRight: wp(2.5) }}>
        <WWAnimatedView type="slideScale" duration={300} delay={0}>
          <ProfilePhotoUploader
            returnUploadedURL={(item: string) => {
              setFieldValue('profile_picture_url', item);
            }}
          />
        </WWAnimatedView>
        <WWAnimatedView type="slideScale" duration={300} delay={100}>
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
        </WWAnimatedView>
        <BlankSpace height={hp(2)} />
        <WWAnimatedView type="slideScale" duration={300} delay={200}>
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
        </WWAnimatedView>
        <BlankSpace height={hp(2)} />
        <WWAnimatedView type="slideScale" duration={300} delay={300}>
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
            editable={false}
          />
        </WWAnimatedView>
        <BlankSpace height={hp(2)} />
        <WWAnimatedView type="slideScale" duration={300} delay={400}>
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
        </WWAnimatedView>
        <BlankSpace height={hp(2)} />
        <WWAnimatedView type="slideScale" duration={300} delay={500}>
          <CustomDropdown
            label={translate(lngKey.Gender)}
            data={GenderList}
            placeholder={translate(lngKey.Selectgender)}
            leftIcon={images.gender}
            values={values.gender}
            onSelect={(item: string) => {
              console.log('gender', item);
              setFieldValue('gender', item);
            }}
            isEnableError={!!(errors.gender && touched.gender)}
            error={errors.gender}
          />
        </WWAnimatedView>
        <BlankSpace height={hp(2)} />
        <WWAnimatedView type="slideScale" duration={300} delay={600}>
          <CustomText
            text={translate(lngKey.DOB)}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={getResponsiveValue(textSize.small_4x, textSize.small_3x, textSize.small_2x, textSize.small_1x)}
            color={Colors.secondary_003}
          />
          <BlankSpace height={hp(1)} />
          <View style={{ flexDirection: 'row', width: wp(29.5) }}>
            <InputField
              ref={monthRef}
              maxLength={2}
              inputTextFont={FontsVariant.FigtreeRegular}
              inputTextSize={textSize.small_2xl}
              variant={InputVariant.SECONDARY}
              placeHolder={translate(lngKey.MM)}
              keyboardType="numeric"
              width={wp(20)}
              value={values.dob.month?.toString()}
              onChangeText={text => {
                setFieldValue('dob.month', text);
                if (text.length === 2) dayRef.current?.focus();
              }}
              onBlur={handleBlur('dob.month')}
              error={errors.dob?.month}
              isEnableError={!!(errors.dob?.month && touched.dob?.month)}
            />
            <BlankSpace width={wp(1)} />
            <InputField
              ref={dayRef}
              maxLength={2}
              inputTextFont={FontsVariant.FigtreeRegular}
              inputTextSize={textSize.small_2xl}
              variant={InputVariant.SECONDARY}
              placeHolder={translate(lngKey.DD)}
              keyboardType="numeric"
              value={values.dob.day?.toString()}
              width={wp(20)}
              onChangeText={text => {
                setFieldValue('dob.day', text);
                if (text.length === 2) yearRef.current?.focus();
              }}
              onBlur={handleBlur('dob.day')}
              error={errors.dob?.day}
              isEnableError={!!(errors.dob?.day && touched.dob?.day)}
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
              value={values.dob.year?.toString()}
              onChangeText={text => {
                setFieldValue('dob.year', text);
                if (text.length === 4) Keyboard.dismiss();
              }}
              onBlur={handleBlur('dob.year')}
              error={errors.dob?.year}
              isEnableError={!!(errors.dob?.year && touched.dob?.year)}
              width={wp(20)}
            />
          </View>
          {typeof errors.dob === 'string' && touched.dob && (
            <CustomText
              style={{ marginTop: hp(0.5) }}
              text={errors.dob}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_2xl}
              color={'red'}
            />
          )}
        </WWAnimatedView>
        <BlankSpace height={hp(2)} />
        <WWAnimatedView type="slideScale" duration={300} delay={700}>
          <InputField
            // selection={{start: 0, end: 1}}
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
            error={errors.street_address}
            isEnableError={!!(errors.street_address && touched.street_address)}
            onChangeText={(text) => {
              handleChange('street_address')(text);
              setcleanSuggestion(false);
            }}
          />
          <CustomGoogleAutoComplete
            text={values.street_address}
            label={translate(lngKey.Location)}
            placeData={handelPlaces}
            cleanSuggetion={cleanSuggestion}
          />
        </WWAnimatedView>
        <BlankSpace height={hp(2)} />
        <WWAnimatedView type="slideScale" duration={300} delay={800}>
          <InputField
            inputTextFont={FontsVariant.FigtreeRegular}
            inputTextSize={textSize.small_2xl}
            variant={InputVariant.SECONDARY}
            placeHolder={translate(lngKey.EnterZipcode)}
            keyboardType="default"
            label={translate(lngKey.Zipcode)}
            leftIcon={true}
            leftImage={images.zip}
            onBlur={handleBlur('zipcode')}
            value={values.zipcode?.toString() || ''}
            error={errors.zipcode}
            isEnableError={
              !!(errors.zipcode && touched.zipcode)
            }
            onChangeText={(text) => {
              handleChange('zipcode')(text);
              // setcleanSuggestion(false);
            }}
          />
        </WWAnimatedView>
        <BlankSpace height={hp(2)} />
        <WWAnimatedView type="slideScale" duration={300} delay={900}>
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
            multiline={true}
          />
        </WWAnimatedView>
        <BlankSpace height={hp(2)} />

        {(isClient(userDetails?.role)) && (
          <>
            <WWAnimatedView type="slideScale" duration={300} delay={1000}>
              <CustomDropdown
                dropdownPosition={'top'}
                label={translate(lngKey.Services)}
                data={service}
                values={values?.services || []} // Formik current value
                onSelect={value => {
                  console.log(value, 'value');
                  setFieldValue('services', value)
                }}
                placeholder={translate(lngKey.Selectyourservice)}
                leftIcon={images.person}
                multiSelector
              />
            </WWAnimatedView>
            <BlankSpace height={hp(2)} />
          </>
        )}

        <WWAnimatedView type="slideScale" duration={300} delay={1100}>
          <InputField
            inputTextFont={FontsVariant.FigtreeRegular}
            inputTextSize={textSize.small_2xl}
            variant={InputVariant.SECONDARY}
            placeHolder={translate(lngKey.EnterEmergencyContactName)}
            keyboardType="default"
            label={translate(lngKey.EmergencyContactName)}
            leftIcon={true}
            leftImage={images.inactiveEmergency}
            onBlur={handleBlur('emergency_contact_name')}
            value={values.emergency_contact_name}
            error={errors.emergency_contact_name}
            isEnableError={
              !!(errors.emergency_contact_name && touched.emergency_contact_name)
            }
            onChangeText={handleChange('emergency_contact_name')}
          />
        </WWAnimatedView>
        <BlankSpace height={hp(2)} />
        <WWAnimatedView type="slideScale" duration={300} delay={1200}>
          <InputField
            inputTextFont={FontsVariant.FigtreeRegular}
            inputTextSize={textSize.small_2xl}
            variant={InputVariant.SECONDARY}
            placeHolder={translate(lngKey.EnterEmergencyContactNumber)}
            keyboardType="number-pad"
            label={translate(lngKey.EmergencyContactNumber)}
            leftIcon={true}
            leftImage={images.phone}
            onBlur={handleBlur('emergency_contact_number')}
            value={values.emergency_contact_number}
            error={errors.emergency_contact_number}
            isEnableError={
              !!(errors.emergency_contact_number && touched.emergency_contact_number)
            }
            onChangeText={handleChange('emergency_contact_number')}
          />
        </WWAnimatedView>

      </View>
    );
  };

  const renderButton = () => {
    //added changes here
    return (
      <WWAnimatedView type="slideScale" delay={1300}>
        <View style={{ paddingHorizontal: wp(5) }}>
          <Button
            titleSize={getResponsiveValue(getSize(SizeType.small_5x), getSize(SizeType.small_5x), getSize(SizeType.small_5x), getSize(SizeType.medium_3x))}
            height={getResponsiveValue(hp(6.9), hp(6.9), hp(6.9), hp(8))}
            width={getResponsiveValue(wp(90), wp(90), wp(90), wp(90))}
            title={translate(lngKey.Save)}
            onPress={() => handleSubmit()}
            variant={ButtonVariant.defaultBackground}
            isButtonDisabled={isPendingUserEdit || isFetchingUser}
            isButtonLoading={isPendingUserEdit || isFetchingUser}
          />
        </View>
      </WWAnimatedView>
    );
  };
  return (
    <Background isFullWidthEnabled={true}>
      {renderHeader()}
      <BlankSpace height={hp(1)} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <Animated.ScrollView
          contentContainerStyle={{ flexGrow: 1, paddingBottom: hp(5) }}
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={16}
          keyboardShouldPersistTaps="handled">
          {renderInputFields()}
          <BlankSpace height={hp(4)} />
          {renderButton()}
        </Animated.ScrollView>
      </KeyboardAvoidingView>
    </Background>
  );
};

export default EditProfile;

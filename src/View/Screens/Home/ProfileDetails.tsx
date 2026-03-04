/* eslint-disable react-native/no-inline-styles */
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useState } from 'react';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';
import { getResponsiveValue, useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { SizeType, useSize } from '../../../Utils/useSize';
import Background from '../../Components/Background';
import CommonHeader from '../../Components/CommonHeader';
import { BlankSpace } from '../../Components/BlankSpace';
import { CustomText } from '../../Components/CustomText';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { textSize } from '../../../Utils/textSize';
import { CustomImage } from '../../Components/CustomImage';
import { images } from '../../../Utils/ImagePath';
import { Button, ButtonVariant } from '../../Components/Button';
import RBSheetWraper from '../../../Adapter/BottomSheet/RBSheetWraper';
import { useAppSelector } from '../../../Adapter/Redux/Store/useAppSelector';
import { useMutation } from '@tanstack/react-query';
import { END_POINTS } from '../../../Utils/constants';
import { apiServices } from '../../../Adapter/Axios/axiosService';
import { ToastMessage } from '../../../Adapter/Alert/ToastMessage';
import { useAppDispatch } from '../../../Adapter/Redux/Store/useAppDispatch';
import { logoutAuth } from '../../../Model/Auth/authSlice';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { errorTypes, NavigationProp } from '../../../Types/types';
import { ErrorMethods } from '../../../Utils/ErrorHandler';
import { UserType } from '../../../Types/AuthTypes';
import { formatDateToMMDDYYYY, isCaregiver, returnTheLanguage } from '../../../Utils/utilsMethods';
import { AsyncStorageController } from '../../../Adapter/AsyncStorage/AsyncStorageController';
import { ProfileDetailsListCard } from '../../Components/ProfileDetailsListCard';
import LinearGradientWrapper from '../../../Utils/LinearGradientWrapper';
import { useTranslate } from '../../../i18n/useTranslate';
import { lngKey } from '../../../i18n/lngKey';
import { LanguageSelectionData } from '../../Components/Const';
import { WWAnimatedView } from '../../Components/atoms';

const ProfileDetails = () => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { translate } = useTranslate();
  const dispatch = useAppDispatch();
  const { getSize } = useSize();
  const navigation = useNavigation<NavigationProp>();

  const [showProfileDelete, setShowProfileDelete] = useState<boolean>(false);

  //Redux
  const userDetails: UserType = useAppSelector(state => state.AuthSlice.USER);
  const token = useAppSelector(state => state.AuthSlice.TOKEN);
  console.log(
    'Type comming-----------------------------------------',
    userDetails,
  );
  console.log('userDetails.language:', userDetails?.language);
  console.log(
    'Matched language:',
    LanguageSelectionData.find(
      lang =>
        lang.value.toLowerCase() ===
        (userDetails?.language ?? '').toLowerCase(),
    ),
  );

  const styles = StyleSheet.create({
    profileImageMainView: {
      backgroundColor: Colors.secondary_001,
      borderRadius: wp(50),
      height: wp(35),
      width: wp(35),
      bottom: hp(9.5),
      alignSelf: 'center',
      borderWidth: wp(0.2),
      borderColor: Colors.default_001,
      justifyContent: 'center',
      alignItems: 'center',
    },
    img: {
      borderRadius: wp(50),
      resizeMode: 'contain',
    },
    cameraView: {
      backgroundColor: Colors.default_001,
      borderRadius: wp(50),
      height: wp(10),
      width: wp(10),
      borderWidth: wp(0.5),
      borderColor: Colors.secondary_001,
      justifyContent: 'center',
      alignItems: 'center',
      position: 'absolute',
      bottom: 0,
      right: 0,
    },
  });

  const onDeleteClick = () => {

    mutateDelete();
  };

  const { mutate: mutateDelete, isPending: isPendingDelete } = useMutation({
    mutationKey: [END_POINTS.DELETE_ACCOUNT],
    mutationFn: async () => {
      return await apiServices.deleteCall(
        END_POINTS.DELETE_ACCOUNT,
        {},
        {
          Authorization: `Bearer ${token}`,
        },
      );
    },
    onSuccess: (data: any) => {
      console.log(data?.message);
      ToastMessage.TOAST_LONG_BOTTOM(data?.message);
      setShowProfileDelete(false);
      //Clear storage...
      AsyncStorageController.CLEAR_ALL();
      dispatch(logoutAuth());

      setTimeout(() => {
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: Screens.LanguageSelection }],
          }),
        );
      }, 200);
    },
    onError: (error: errorTypes) => {
      ErrorMethods.errorHandler(error);
    },
  });

  const extractNamesString = (items: any) => {
    if (!Array.isArray(items) || items.length === 0) return '';
    return items?.map(x => x?.name).join(',');
  };

  const renderHeader = () => {
    return (
      <WWAnimatedView type="zoomIn" duration={400} delay={100}>
        <CommonHeader
          title={translate(lngKey.Profile)}
          isBack={true}
          isEdit={true}
          onEditPress={() => navigation.navigate(Screens.EditProfile)}
        />
      </WWAnimatedView>
    );
  };

  const renderProfileBodySection = () => {
    return (
      <WWAnimatedView type="zoomIn" duration={400} delay={100} style={{ width: '100%', }}>
        <View style={{ paddingTop: hp(10), width: '100%', }}>
          <View style={{ position: 'absolute', alignSelf: 'center', zIndex: 90, }}>
            <CustomImage
              source={
                userDetails?.profile_picture_url != ''
                  ? { uri: userDetails?.profile_picture_url }
                  : images.emptyProfile
              }
              height={getResponsiveValue(wp(32), wp(32), wp(32), wp(15))}
              width={getResponsiveValue(wp(32), wp(32), wp(32), wp(15))}
              style={styles.img}
            />
            {/* <TouchableOpacity
              style={styles.cameraView}
              onPress={openImagePicker}>
              <CustomImage
                source={images.camera}
                height={wp(5)}
                width={wp(5)}
              />
            </TouchableOpacity> */}
          </View>
          <LinearGradientWrapper
            colors={['#8855D8', '#B78AFE']}
            style={{
              borderRadius: wp(5),
              width: '90%',
              alignSelf: 'center',
            }}>
            <View style={{
              padding: getResponsiveValue(wp(10), wp(10), wp(10), wp(4)),
              paddingTop: getResponsiveValue(hp(10), hp(10), hp(12), hp(17)),
            }}>
              <CustomText
                text={userDetails.full_name || lngKey.NoDataFound}
                fontFamily={FontsVariant.FigtreeBold}
                fontSize={getResponsiveValue(textSize.medium_3x, textSize.medium_3x, textSize.small_4x, textSize.small_4x)}
                color={Colors.secondary_001}
                style={{
                  textAlign: 'center',
                  marginBottom: isCaregiver(userDetails?.role) ? hp(0.5) : hp(0.5),
                }}
              />

              {/* {isCaregiver(userDetails?.role) && ( */}
              <View>
                <CustomText
                  text={translate(lngKey.Registerpin)}
                  fontFamily={FontsVariant.FigtreeSemiBold}
                  fontSize={textSize.small_1x}
                  color={Colors.secondary_001}
                  style={{ textAlign: 'center', marginBottom: hp(0.5) }}
                />
                <View
                  style={{
                    width: getResponsiveValue(wp(20), wp(20), wp(20), wp(15)),
                    backgroundColor: '#8157C3',
                    height: getResponsiveValue(wp(10), wp(10), wp(10), wp(6)),
                    alignItems: 'center',
                    justifyContent: 'center',
                    alignSelf: 'center',
                    borderRadius: getResponsiveValue(wp(3), wp(3), wp(3), wp(2)),
                    borderWidth: getResponsiveValue(wp(0.8), wp(0.8), wp(0.8), wp(0.6)),
                    borderColor: '#BB92FBE5',
                  }}>
                  <CustomText
                    text={userDetails?.unique_code?.toString() || lngKey.NoDataFound}
                    fontFamily={FontsVariant.FigtreeSemiBold}
                    fontSize={getResponsiveValue(textSize.small_3x, textSize.small_3x, textSize.small_3x, textSize.small_1xl)}
                    color={Colors.secondary_001}
                  />
                </View>
                <BlankSpace height={hp(2)} />
              </View>
              {/* )} */}

              <View
                style={{
                  borderColor: Colors.secondary_020,
                  borderWidth: wp(0.3),
                  backgroundColor: Colors.secondary_019,
                  height: getResponsiveValue(wp(12), wp(12), wp(12), wp(8)),
                  // width: wp(60),
                  borderRadius: wp(8),
                  alignSelf: 'center',

                  flexDirection: 'row',
                  alignItems: 'center',
                }}>
                <View
                  style={{
                    borderRadius: getResponsiveValue(wp(50), wp(50), wp(50), wp(50)),
                    backgroundColor: Colors.secondary_021,
                    height: getResponsiveValue(wp(10), wp(10), wp(10), wp(6)),
                    width: getResponsiveValue(wp(10), wp(10), wp(10), wp(6)),
                    alignItems: 'center',
                    justifyContent: 'center',
                    // top: hp(0.3),
                    marginLeft: wp(1),
                  }}>
                  <CustomImage
                    source={images.email}
                    resizeMode="contain"
                    height={getResponsiveValue(wp(5), wp(5), wp(5), wp(3.5))}
                    width={getResponsiveValue(wp(5), wp(5), wp(5), wp(3.5))}
                  />
                </View>
                <BlankSpace width={wp(2)} />
                <CustomText
                  text={userDetails.email || lngKey.NoDataFound}
                  fontFamily={FontsVariant.FigtreeSemiBold}
                  fontSize={getResponsiveValue(textSize.small_4x, textSize.small_4x, textSize.small_4x, textSize.small_2xl)}
                  color={Colors.secondary_001}
                />
                <BlankSpace width={wp(2)} />
              </View>
            </View>
          </LinearGradientWrapper>
        </View>
      </WWAnimatedView>
    );
  };
  const renderProfileDetailsSection = () => {
    return (
      <View
        style={{
          backgroundColor: Colors.secondary_060,
          width: getResponsiveValue(wp(90), wp(90), wp(90), wp(85)),
          borderRadius: wp(5),
          borderWidth: wp(0.3),
          borderColor: Colors.secondary_022,
          alignSelf: 'center',
        }}>
        <WWAnimatedView type="slideScale" duration={300} delay={0}>
          <ProfileDetailsListCard
            heading={translate(lngKey.Gender)}
            details={
              userDetails.gender?.length
                ? userDetails.gender.charAt(0).toUpperCase() +
                userDetails.gender.slice(1)
                : translate(lngKey.NoDataFound)
            }
          />
        </WWAnimatedView>
        <WWAnimatedView type="slideScale" duration={300} delay={100}>
          <ProfileDetailsListCard
            heading={translate(lngKey.DOB)}
            details={formatDateToMMDDYYYY(userDetails.dob) || translate(lngKey.NoDataFound)}
          />
        </WWAnimatedView>
        <WWAnimatedView type="slideScale" duration={300} delay={200}>
          <ProfileDetailsListCard
            heading={translate(lngKey.Phone)}
            details={userDetails.phone || translate(lngKey.NoDataFound)}
          />
        </WWAnimatedView>
        <WWAnimatedView type="slideScale" duration={300} delay={300}>
          <ProfileDetailsListCard
            heading={translate(lngKey.Location)}
            details={userDetails?.street_address || translate(lngKey.NoDataFound)}
          />
        </WWAnimatedView>

        <WWAnimatedView type="slideScale" duration={300} delay={400}>
          <ProfileDetailsListCard
            heading={translate(lngKey.PrimaryLanguage)}
            details={
              returnTheLanguage(userDetails?.language) ||
              translate(lngKey.NoDataFound)
            }
          />
        </WWAnimatedView>

        <WWAnimatedView type="slideScale" duration={300} delay={500}>
          <ProfileDetailsListCard
            heading={translate(lngKey.Medicalconditions)}
            details={
              userDetails?.medical_condition || translate(lngKey.NoDataFound)
            }
          />
        </WWAnimatedView>
        <WWAnimatedView type="slideScale" duration={300} delay={600}>
          <ProfileDetailsListCard
            heading={translate(lngKey.Emmergencycontactname)}
            details={
              userDetails.emergency_contact_name ||
              translate(lngKey.NoDataFound)
            }
          />
        </WWAnimatedView>
        <WWAnimatedView type="slideScale" duration={300} delay={700}>
          <ProfileDetailsListCard
            heading={translate(lngKey.Emmergencyphoneno)}
            details={userDetails.emergency_contact_number || translate(lngKey.NoDataFound)}
          />
        </WWAnimatedView>
        <WWAnimatedView type="slideScale" duration={300} delay={800}>
          <ProfileDetailsListCard
            heading={translate(lngKey.EmployeeID)}
            details={userDetails?.employee_id || translate(lngKey.NoDataFound)}
          />
        </WWAnimatedView>
        <WWAnimatedView type="slideScale" duration={300} delay={900}>
          <ProfileDetailsListCard
            heading={translate(lngKey.Role)}
            details={userDetails?.role || translate(lngKey.NoDataFound)}
          />
        </WWAnimatedView>
        {/* <ProfileDetailsListCard
          heading={lngKey.MedicalNotes}
          details={userDetails?.medical_note || translate(lngKey.NoDataFound)}
        /> */}


        <WWAnimatedView type="slideScale" duration={300} delay={1000}>
          <ProfileDetailsListCard
            heading={translate(lngKey.About)}
            details={userDetails?.about || translate(lngKey.NoDataFound)}
          />
        </WWAnimatedView>
        <WWAnimatedView type="slideScale" duration={300} delay={1000}>
          <ProfileDetailsListCard
            heading={translate(lngKey.Services)}
            details={
              extractNamesString(userDetails?.services) ||
              translate(lngKey.NoDataFound)
            }
          />
        </WWAnimatedView>
      </View>
    );
  };

  const renderCareGiverProfileDetailsSection = () => {
    return (
      <>
        <View
          style={{
            // backgroundColor:'red',
            backgroundColor: Colors.secondary_060,
            width: getResponsiveValue(wp(90), wp(90), wp(90), wp(85)),
            // height: getResponsiveValue(wp(50),wp(50),wp(50),wp(50)),
            // height: wp(230),
            borderRadius: wp(5),
            borderWidth: wp(0.3),
            borderColor: Colors.secondary_022,
            alignSelf: 'center',
          }}>
          <View style={{ paddingHorizontal: wp(5), marginTop: hp(1.5) }}>
            <CustomText
              text={translate(lngKey.PersonalInformation)}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={getResponsiveValue(textSize.small_3x, textSize.small_3x, textSize.small_3x, textSize.small_1x)}
              color={Colors.secondary_003}
            />
          </View>

          <WWAnimatedView type="slideScale" duration={300} delay={0}>
            <ProfileDetailsListCard
              heading={lngKey.DOB}
              details={formatDateToMMDDYYYY(userDetails.dob) || translate(lngKey.NoDataFound)}
            />
          </WWAnimatedView>
          <WWAnimatedView type="slideScale" duration={300} delay={100}>
            <ProfileDetailsListCard
              heading={translate(lngKey.Homeaddress)}
              details={
                userDetails?.street_address || translate(lngKey.NoDataFound)
              }
            />
          </WWAnimatedView>
          <WWAnimatedView type="slideScale" duration={300} delay={200}>
            <ProfileDetailsListCard
              heading={translate(lngKey.Phone)}
              details={userDetails.phone || translate(lngKey.NoDataFound)}
            />
          </WWAnimatedView>
          {/* ---added primaryt language suggestion */}
          <WWAnimatedView type="slideScale" duration={300} delay={300}>
            <ProfileDetailsListCard
              heading={translate(lngKey.PrimaryLanguage)}
              details={returnTheLanguage(userDetails?.language) || translate(lngKey.NoDataFound)}
            />
          </WWAnimatedView>

          <WWAnimatedView type="slideScale" duration={300} delay={400}>
            <ProfileDetailsListCard
              heading={translate(lngKey.Emmergencycontactname)}
              details={
                userDetails.emergency_contact_name ||
                translate(lngKey.NoDataFound)
              }
            />
          </WWAnimatedView>

          <WWAnimatedView type="slideScale" duration={300} delay={500}>
            <ProfileDetailsListCard
              heading={translate(lngKey.Emmergencyphoneno)}
              details={userDetails.emergency_contact_number || translate(lngKey.NoDataFound)}
            />
          </WWAnimatedView>

          <WWAnimatedView type="slideScale" duration={300} delay={600}>
            <ProfileDetailsListCard
              heading={translate(lngKey.EmploymentStatus)}
              details={
                userDetails.employee_status || translate(lngKey.NoDataFound)
              }
            />
          </WWAnimatedView>

          <WWAnimatedView type="slideScale" duration={300} delay={700}>
            <ProfileDetailsListCard
              heading={translate(lngKey.Yearsofrelevantexperience)}
              details={String(
                userDetails?.year_of_experience || translate(lngKey.NoDataFound),
              )}
            />
          </WWAnimatedView>

          <WWAnimatedView type="slideScale" duration={300} delay={800}>
            <ProfileDetailsListCard
              heading={translate(lngKey.LicenseType)}
              details={userDetails?.licence_type || translate(lngKey.NoDataFound)}
            />
          </WWAnimatedView>
          <WWAnimatedView type="slideScale" duration={300} delay={900}>
            <ProfileDetailsListCard
              heading={translate(lngKey.Licensenumber)}
              details={
                userDetails?.licence_number || translate(lngKey.NoDataFound)
              }
            />
          </WWAnimatedView>
          <WWAnimatedView type="slideScale" duration={300} delay={1000}>
            <ProfileDetailsListCard
              heading={translate(lngKey.EmployeeID)}
              details={userDetails?.employee_id || translate(lngKey.NoDataFound)}
            />
          </WWAnimatedView>
          <WWAnimatedView type="slideScale" duration={300} delay={1100}>
            <ProfileDetailsListCard
              heading={translate(lngKey.Role)}
              details={userDetails?.role || translate(lngKey.NoDataFound)}
            />
          </WWAnimatedView>
          <WWAnimatedView type="slideScale" duration={300} delay={1200}>
            <ProfileDetailsListCard
              heading={translate(lngKey.SocialSecuritynumber)}
              details={userDetails?.SSN || translate(lngKey.NoDataFound)}
            />
          </WWAnimatedView>
          <WWAnimatedView type="slideScale" duration={300} delay={1300}>
            <ProfileDetailsListCard
              heading={translate(lngKey.About)}
              details={userDetails?.about || translate(lngKey.NoDataFound)}
            />
          </WWAnimatedView>
          {/* <WWAnimatedView type="slideScale" duration={300} delay={1400}>
            <ProfileDetailsListCard
              heading={translate(lngKey.Services)}
              details={
                extractNamesString(userDetails?.services) ||
                translate(lngKey.NoDataFound)
              }
            />
          </WWAnimatedView> */}
        </View>
      </>
    );
  };

  const renderButton = () => {
    return (
      <>
        <WWAnimatedView type="slideInUp" delay={1500}>
          <View
            style={{ position: 'absolute', bottom: hp(1), alignSelf: 'center' }}>
            <Button
              titleSize={getResponsiveValue(getSize(SizeType.small_4x), getSize(SizeType.small_4x), getSize(SizeType.small_4x), getSize(SizeType.medium_4x))}
              height={getResponsiveValue(hp(6.9), hp(6.9), hp(6.9), hp(8))}
              width={getResponsiveValue(wp(90), wp(90), wp(90), wp(85))}
              title={translate(lngKey.DeleteAccount)}
              onPress={() => setShowProfileDelete(true)}
              variant={ButtonVariant.defaultBackground}
              isButtonDisabled={false}
            />
          </View>
        </WWAnimatedView>
      </>
    );
  };

  return (
    <Background isFullWidthEnabled={true}>
      {renderHeader()}
      <ScrollView
        contentContainerStyle={{ width: wp(100), alignItems: 'center' }}
        showsVerticalScrollIndicator={false}>
        {renderProfileBodySection()}
        <BlankSpace height={hp(2.5)} />

        {isCaregiver(userDetails?.role)
          ? renderCareGiverProfileDetailsSection()
          : renderProfileDetailsSection()}
        <BlankSpace height={hp(11)} />
        {renderButton()}
      </ScrollView>

      <RBSheetWraper
        height={getResponsiveValue(hp(32), wp(36), hp(36), wp(36))}
        visible={showProfileDelete}
        onClose={() => setShowProfileDelete(false)}>
        <View>
          <TouchableOpacity
            onPress={() => setShowProfileDelete(false)}
            style={{
              backgroundColor: '#F4EEFD',
              height: wp(10),
              width: wp(10),
              position: 'absolute',
              top: hp(2),
              right: wp(5),
              zIndex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: wp(50),
            }}>
            <CustomImage
              source={images.cross}
              resizeMode="contain"
              height={wp(3.5)}
              width={wp(3.5)}
            />
          </TouchableOpacity>

          <View
            style={{
              backgroundColor: '#E34F3533',
              height: wp(20),
              width: wp(20),
              alignSelf: 'center',
              marginTop: hp(2),
              borderRadius: wp(50),
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <View
              style={{
                width: wp(15),
                height: wp(15),
                borderRadius: wp(9),
                backgroundColor: '#E34F35',
                justifyContent: 'center',
                alignItems: 'center',
                marginTop: hp(2),
                bottom: hp(1),
              }}>
              <CustomImage
                source={images.trashbin}
                resizeMode="contain"
                width={wp(8)}
                height={wp(8)}
              />
            </View>
          </View>
          <CustomText
            text={translate(lngKey.DeleteAccount)}
            fontSize={textSize.medium_3x}
            color={'black'}
            fontFamily={FontsVariant.FigtreeSemiBold}
            style={{ marginTop: hp(2), textAlign: 'center' }}
          />
          <BlankSpace height={hp(1)} />
          <CustomText
            text={translate(lngKey.Doyouwanttodelete)}
            fontSize={textSize.small_3x}
            color={Colors.secondary_004}
            fontFamily={FontsVariant.FigtreeRegular}
            style={{ textAlign: 'center' }}
          />

          <View
            style={{
              flexDirection: 'row',
              alignSelf: 'center',
              // alignItems/:'center',
              // justifyContent: 'space-evenly',
              gap: wp(3),
              marginTop: hp(3),
            }}>
            <Button
              title={translate(lngKey.Yes)}
              isButtonLoading={isPendingDelete}
              width={wp(35)}
              height={hp(6)}
              variant={ButtonVariant.deleteBackground}
              onPress={() => onDeleteClick()}
              titleSize={getSize(SizeType.small_4x)}
              isButtonDisabled={isPendingDelete}
            />
            <Button
              title={translate(lngKey.No)}
              width={wp(35)}
              height={hp(6)}
              variant={ButtonVariant.defaultBackground}
              onPress={() => setShowProfileDelete(false)}
              titleSize={getSize(SizeType.small_4x)}
              isButtonDisabled={isPendingDelete}
            />
          </View>
        </View>
      </RBSheetWraper>
    </Background>
  );
};

export default ProfileDetails;

/* eslint-disable react-native/no-inline-styles */
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { JSX, useEffect, useState } from 'react';
import Background from '../../Components/Background';
import { getDeviceValue, getOrientationValue, getResponsiveValue, useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { SizeType, useSize } from '../../../Utils/useSize';
import CommonHeader from '../../Components/CommonHeader';
import { BlankSpace } from '../../Components/BlankSpace';
import { WWAnimatedView } from '../../Components/atoms';
import { CustomImage } from '../../Components/CustomImage';
import { images } from '../../../Utils/ImagePath';
import { CustomText } from '../../Components/CustomText';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { textSize } from '../../../Utils/textSize';
import { SettingsData } from '../../Components/Const';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';
// import RBSheetWraper from '../../../Adapter/BottomSheet/RBSheetWraper';
import ConfirmationSheet from '../../../Adapter/BottomSheet/RBSheetWraper';
import RBSheetWrapper from '../../../Adapter/BottomSheet/RBSheetWraper';
import { Button, ButtonVariant } from '../../Components/Button';
import { useMutation } from '@tanstack/react-query';
import { apiServices } from '../../../Adapter/Axios/axiosService';
import { ToastMessage } from '../../../Adapter/Alert/ToastMessage';
import { useAppDispatch } from '../../../Adapter/Redux/Store/useAppDispatch';
import { CommonActions, useIsFocused } from '@react-navigation/native';

import { ErrorMethods } from '../../../Utils/ErrorHandler';
import { DeviceInfoType, END_POINTS } from '../../../Utils/constants';
import { useAppSelector } from '../../../Adapter/Redux/Store/useAppSelector';
import { logoutAuth, setUser } from '../../../Model/Auth/authSlice';
import { AsyncStorageController } from '../../../Adapter/AsyncStorage/AsyncStorageController';
import {
  getDeviceState,
  getLanguage,
  isCaregiver,
} from '../../../Utils/utilsMethods';

import LinearGradientWrapper from '../../../Utils/LinearGradientWrapper';
import { ColorName } from '../../../Model/Color/ColorName';
import { logoutDashboard } from '../../../Model/Client/dashboardSlice';
import { logoutAppointment } from '../../../Model/Appointment/appointmentSlice';
import { UserType } from '../../../Types/AuthTypes';
import { errorTypes } from '../../../Types/types';
import { useTranslate } from '../../../i18n/useTranslate';
import { lngKey } from '../../../i18n/lngKey';
import Slider from '@react-native-community/slider';
import { useDebounce } from '../../../Utils/useDebouunc';
import { useDimensions } from '../../../Hooks/responsive';
import CustomLoader from '../../Components/CustomLoader';
// import LogoutSheet from '../../Components/LogoutSheet'; // ✅ Import the modal

type Props = NativeStackScreenProps<ScreenParamList, Screens.Settings>;

const Settings = ({ navigation }: Props): JSX.Element => {
  const { wp, hp } = useResponsive();
  const { isPortrait, isTablet, screenWidth } = useDimensions();
  const Colors = useColor();
  const dispatch = useAppDispatch();
  const { getSize } = useSize();
  const { translate } = useTranslate();
  const isFocused = useIsFocused();


  //Redux
  const refreshToken = useAppSelector(state => state.AuthSlice.REF_TOKEN);
  const userDetails: UserType = useAppSelector(state => state.AuthSlice.USER);
  const access_token = useAppSelector(state => state.AuthSlice.TOKEN);

  const [showLogoutModal, setShowLogoutModal] = useState<boolean>(false);
  const [selected, setSelectedItem] = useState(0);
  const [radious, setRadious] = useState(userDetails?.radius || 1);
  const [isLoading, setIsLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(false);

  console.log('radious', radious);

  // Debounce the radius value with 500ms delay
  const debouncedRadius = useDebounce(radious, 1000);

  // API call function
  const updateRadiusOnServer = async (newRadius: number) => {
    try {
      setIsLoading(true);
      console.log('Calling API with radius:', newRadius);

      // Replace with your actual API endpoint
      const response: any = await apiServices.patchCall(
        END_POINTS.SET_RADIUS,
        {
          radius: newRadius,
        },
        {},
        {
          Authorization: `Bearer ${access_token}`,
        },
      );

      const { data, message, sucess } = response;

      if (sucess) {
        ToastMessage.TOAST_LONG_BOTTOM(message);
        dispatch(setUser({ ...userDetails, radius: data?.radious }));
        // Handle success (show toast, update UI, etc.)
      }
    } catch (error) {
      console.error('API call failed:', error);
      ErrorMethods.errorHandler(error);
      // Handle error
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isFocused) {
      setPageLoading(true);
      // add delay of 2 seconds
      setTimeout(() => {
        setPageLoading(false);
      }, 100);
    }
  }, [isFocused]);

  // Effect to call API when debounced value changes
  useEffect(() => {
    // Don't call API on initial render (when component mounts)
    // Only call when user actually changes the slider
    if (
      userDetails?.radius &&
      userDetails?.radius !== radious &&
      isCaregiver(userDetails?.role)
    ) {
      updateRadiusOnServer(debouncedRadius);
    }
  }, [debouncedRadius]);

  // Handle slider value change - updates immediately for smooth UI
  const handleSliderChange = (value: number) => {
    const roundedValue = Math.ceil(value);
    setRadious(roundedValue);
  };

  const styles = StyleSheet.create({
    mainContainer: {
      backgroundColor: Colors.secondary_057,
      // backgroundColor: 'lightgreen',
      width: getResponsiveValue(wp(44), wp(28), wp(44), wp(29)),
      height: getResponsiveValue(wp(35), wp(28), wp(35), wp(26)),
      borderRadius: getResponsiveValue(wp(8), wp(3), wp(8), wp(5)),
      borderWidth: wp(0.2),
      borderColor: Colors.secondary_058,
      borderBottomWidth: wp(0.7),
      // elevation: 8, elevation is not working properly on android
      shadowColor: Colors.secondary_059,
    },
    iconCircle: {
      backgroundColor: '#F0E7FF',
      borderRadius: wp(50),
      width: getResponsiveValue(wp(13), wp(8), wp(13), wp(8)),
      height: getResponsiveValue(wp(13), wp(8), wp(13), wp(8)),

      justifyContent: 'center',
      alignItems: 'center',
    },
    itemText: {
      textAlign: 'center',

      flexDirection: 'row',
      alignItems: 'center',
    },
  });

  // ---------------invalid token comming--------------
  const { mutate: mutateLogout, isPending: isPendingLogout } = useMutation({
    mutationKey: [END_POINTS.LOGOUT],
    mutationFn: async () => {
      return await apiServices.postCall(
        END_POINTS.LOGOUT,
        {
          refresh_token: refreshToken,
          mobile_id: getDeviceState().device_id,
        },
        {},
        {
          Authorization: `Bearer ${access_token}`,
          // 'Accept-Language': getLanguage()?.value,
        },
      );
    },
    onSuccess: () => {
      ToastMessage.TOAST_LONG_BOTTOM(translate(lngKey.LogoutSuccessfully));
      setShowLogoutModal(false);
      //Clear storage...
      AsyncStorageController.CLEAR_ALL();
      dispatch(logoutAuth());
      dispatch(logoutDashboard());
      dispatch(logoutAppointment());

      setTimeout(() => {
        navigation.dispatch(
          CommonActions.reset({
            index: 1,
            routes: [{ name: Screens.SignIn }],
          }),
        );
      }, 200);
    },

    onError: (error: errorTypes) => {
      setShowLogoutModal(false);
      ErrorMethods.errorHandler(error);
    },
  });

  const renderHeader = () => {
    return (
      <WWAnimatedView
        type="zoomIn"
      >
        <CommonHeader title={translate(lngKey.Settings)} isBack={true} />
      </WWAnimatedView>
    )
  };

  const truncateName = (name?: string, maxLen: number = 15): string => {
    if (!name) return '';
    if (name.length <= maxLen) return name;
    return name.substring(0, maxLen) + '...';
  };



  const renderProfileBar = () => {
    return (
      <LinearGradientWrapper
        colors={['#8855D8', '#B78AFE']}
        style={{
          width: getResponsiveValue(wp(90), wp(90), wp(90), wp(93)),
          height: getResponsiveValue(hp(10), wp(10), wp(20), wp(12)),
          alignSelf: 'center',
          justifyContent: 'center',
          borderRadius: getResponsiveValue(wp(5), wp(2), wp(5), wp(3.5)),
        }}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => navigation.navigate(Screens.ProfileDetails)}
          style={{
            width: wp(90),
            height: getResponsiveValue(hp(20), wp(10), wp(20), wp(12)),
            alignSelf: 'center',
            justifyContent: 'center',
            borderRadius: wp(5),
          }}>
          <View
            style={{
              flexDirection: 'row',
              // marginTop: hp(2),
              alignItems: 'center',
              paddingHorizontal: wp(4),
            }}>
            <CustomImage
              source={
                userDetails?.profile_picture_url != ''
                  ? { uri: userDetails?.profile_picture_url }
                  : images.emptyProfile
              }
              resizeMode="cover"
              height={getResponsiveValue(wp(13), wp(7), wp(13), wp(7))}
              width={getResponsiveValue(wp(13), wp(7), wp(13), wp(7))}
              style={{
                borderRadius: wp(13) / 2,
                backgroundColor: Colors.secondary_001,
              }}
            />
            <BlankSpace width={wp(3)} />
            <CustomText
              text={truncateName(userDetails?.full_name, 15)}
              ellipsizeMode="tail"
              numberOfLines={1}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={getResponsiveValue(textSize.medium_1x, textSize.small_3x, textSize.medium_1x, textSize.medium_1x)}
              color={Colors.secondary_001}
              style={{ maxWidth: '100%' }}
            />
            <View
              style={{
                backgroundColor: Colors.secondary_007,
                borderRadius: wp(50),
                height: getResponsiveValue(wp(10), wp(5), wp(10), wp(6)),
                width: getResponsiveValue(wp(10), wp(5), wp(10), wp(6)),
                alignItems: 'center',
                justifyContent: 'center',
                position: 'absolute',
                right: wp(4),
              }}>
              <CustomImage
                source={images.rightarrow}
                resizeMode="contain"
                height={getResponsiveValue(wp(4.5), wp(2.5), wp(4.5), wp(3))}
                width={getResponsiveValue(wp(4.5), wp(2.5), wp(4.5), wp(3))}
              />
            </View>
          </View>
        </TouchableOpacity>
      </LinearGradientWrapper>
    );
  };

  const renderEmergencyNotificationRadious = () => {
    return (
      <View
        style={[
          styles.mainContainer,
          {
            // width: getResponsiveValue('90%', ),
            minHeight: hp(15),
            width: '96%',
            height: 'auto',
            alignSelf: 'center',
            borderRadius: getResponsiveValue(wp(5), wp(2), wp(5), wp(3.5)),
            gap: getResponsiveValue(wp(0), wp(1.5), wp(1.5), wp(1)),
            padding: 15,
            // paddingHorizontal: 20
          },
        ]}>
        <CustomText
          text={translate(lngKey.EmergencyRequestNotification)}
          fontFamily={FontsVariant.FigtreeSemiBold}
          fontSize={getResponsiveValue(textSize.small_3x, textSize.small_1xl, textSize.small_3x, textSize.small_1x)}
          color={Colors.secondary_006}
          style={{ paddingHorizontal: 10 }}
        />
        <BlankSpace height={hp(2)} />
        <Slider
          value={radious}
          style={{
            width: '100%',
            // transform: [{ scaleY: 2 }]
          }}
          minimumValue={1}
          maximumValue={15}
          minimumTrackTintColor={Colors.default_001}
          maximumTrackTintColor={Colors.secondary_001}
          thumbTintColor={Colors.default_001}
          onValueChange={(targetedAudience: any) =>
            handleSliderChange(targetedAudience)
          }
        />
        <BlankSpace height={hp(1)} />
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            paddingHorizontal: wp(1.5),
          }}>
          <Text
            style={{
              color: Colors.secondary_002,
              fontSize: getResponsiveValue(textSize.small_4x, textSize.small_4x, textSize.medium_4x, textSize.medium_5x),
              fontFamily: FontsVariant.FigtreeRegular,
            }}>
            1
          </Text>
          <Text
            style={{
              color: Colors.secondary_002,
              fontSize: getResponsiveValue(textSize.small_4x, textSize.small_4x, textSize.medium_4x, textSize.medium_5x),
              fontFamily: FontsVariant.FigtreeRegular,
            }}>
            {radious}
          </Text>
          <Text
            style={{
              color: Colors.secondary_002,
              fontSize: getResponsiveValue(textSize.small_4x, textSize.small_4x, textSize.medium_4x, textSize.medium_5x),
              fontFamily: FontsVariant.FigtreeRegular,
            }}>
            15
          </Text>
        </View>

      </View>
    );
  };


  const getNumColumns = () => {
    if (isTablet) {
      return isPortrait ? 2 : 3; // adjust columns as you like
    }
    return 2;
  };

  const renderTabs = () => {
    return (
      <View style={{ alignSelf: 'center', flex: 1 }}>
        <FlatList
          ListHeaderComponent={<WWAnimatedView
            type="zoomIn"
            duration={300}
          >
            {renderProfileBar()}
            {isCaregiver(userDetails?.role) && (
              <>
                <BlankSpace height={hp(1.5)} />
                {renderEmergencyNotificationRadious()}
              </>
            )}
            <BlankSpace height={hp(1.5)} />
          </WWAnimatedView>}
          showsVerticalScrollIndicator={false}
          data={SettingsData}
          numColumns={getNumColumns()}
          key={getNumColumns().toString()}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item, index }) => (
            <WWAnimatedView
              key={`settings-item-${index}`}
              type="slideScale"
              duration={300}
              delay={index * 100}
            >
              <Pressable
                style={[
                  styles.mainContainer,
                  {
                    marginBottom: hp(2),
                    marginHorizontal: wp(1.5),
                  },
                ]}
                // activeOpacity={0.8}
                onPress={() => {
                  // setSelectedItem(item.id);
                  setTimeout(() => {
                    if (item.id === 3) {
                      navigation.navigate(Screens.History);
                    } else if (item.id === 2) {
                      navigation.navigate(Screens.ChangePassword);
                    } else if (item.id === 1) {
                      navigation.navigate(Screens.Support);
                    } else if (item.id === 5) {
                      navigation.navigate(Screens.LanguageSelection);
                    } else if (item.id === 4) {
                      navigation.navigate(Screens.Assesment);
                    } else if (item.id === 6) {
                      setShowLogoutModal(true);
                    }
                  }, 200);
                }}>
                <View style={{
                  flex: 1,
                  gap: getResponsiveValue(hp(0), hp(4), hp(0), hp(0))
                }}>
                  <View
                    style={[
                      styles.iconCircle,
                      {
                        marginTop: wp(4),
                        marginLeft: wp(4)
                      },

                    ]}>
                    <View
                      style={{
                        backgroundColor: '#9667E01A',
                        borderRadius: wp(50),
                        width: wp(11),
                        height: wp(11),
                        justifyContent: 'center',
                        alignItems: 'center',

                        shadowColor: Colors.default_001,
                        shadowOffset: {
                          width: 0,
                          height: 2,
                        },
                        shadowRadius: 1,
                      }}>
                      <CustomImage
                        source={item.icon}
                        resizeMode="contain"
                        height={getResponsiveValue(wp(6), wp(4), wp(6), wp(4))}
                        width={getResponsiveValue(wp(6), wp(4), wp(6), wp(4))}
                      />
                    </View>
                  </View>
                  <BlankSpace height={hp(1.5)} />
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      marginHorizontal: getResponsiveValue(wp(4), wp(3), wp(4), wp(4)),
                      justifyContent: 'space-between',
                    }}>
                    <CustomText
                      text={translate(item.title)}
                      fontFamily={FontsVariant.FigtreeSemiBold}
                      fontSize={getResponsiveValue(textSize.small_3x, textSize.small_1x, textSize.small_3x, textSize.small_2x)}
                      color={Colors.secondary_006}
                    />
                    <View
                      style={{
                        borderRadius: wp(50),
                        borderWidth: wp(0.4),
                        height: getResponsiveValue(wp(9.5), wp(6), wp(9.5), wp(6)),
                        width: getResponsiveValue(wp(9.5), wp(6), wp(9.5), wp(6)),
                        alignContent: 'center',
                        justifyContent: 'center',
                        borderColor: Colors.secondary_015,
                        alignItems: 'center',
                      }}>
                      <CustomImage
                        source={images.sidearrow}
                        resizeMode="contain"
                        height={getResponsiveValue(wp(4), wp(2.5), wp(4), wp(2.8))}
                        width={getResponsiveValue(wp(4), wp(2.5), wp(4), wp(2.8))}
                      />
                    </View>
                  </View>
                </View>
              </Pressable>
            </WWAnimatedView>
          )}
        />
      </View>
    );
  };


  return (
    <Background isFullWidthEnabled={true}>
      {pageLoading ? <CustomLoader /> : (
        <>
          {renderHeader()}
          <BlankSpace height={hp(2)} />
          {/* {renderProfileBar()}
      {isCaregiver(userDetails?.role) && (
        <>
          <BlankSpace height={hp(1.5)} />
          {renderEmergencyNotificationRadious()}
        </>
      )}
      <BlankSpace height={hp(1.5)} /> */}
          {renderTabs()}
        </>
      )}

      {/* <RBSheetWrapper
        height={500}
        visible={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}>
        <View>
          <TouchableOpacity
            onPress={() => setShowLogoutModal(false)}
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
              backgroundColor: '#F4EEFD',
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
                backgroundColor: Colors.default_001,
                justifyContent: 'center',
                alignItems: 'center',
                marginTop: hp(2),
                bottom: hp(1),
              }}>
              <CustomImage
                source={images.whitelogout}
                resizeMode="contain"
                width={wp(8)}
                height={wp(8)}
              />
            </View>
          </View>
          <CustomText
            text={translate(lngKey.Logout)}
            fontSize={textSize.medium_3x}
            color={'black'}
            fontFamily={FontsVariant.FigtreeSemiBold}
            style={{ marginTop: hp(2), textAlign: 'center' }}
          />
          <BlankSpace height={hp(1)} />
          <CustomText
            text={translate(lngKey.Doyouwanttologout)}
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
              isButtonDisabled={isPendingLogout}
              isButtonLoading={isPendingLogout}
              width={wp(35)}
              height={hp(6)}
              variant={ButtonVariant.defaultBackground}
              onPress={() => {
                // setShowLogoutModal(false);
                mutateLogout();
              }}
              titleSize={getSize(SizeType.small_4x)}
            />
            <Button
              title={translate(lngKey.No)}
              width={wp(35)}
              height={hp(6)}
              variant={ButtonVariant.blueTransparent}
              onPress={() => setShowLogoutModal(false)}
              titleSize={getSize(SizeType.small_4x)}
              isButtonDisabled={false}
            />
          </View>
        </View>
      </RBSheetWrapper> */}
      <RBSheetWrapper
        height={getResponsiveValue(
          hp(40),  // Phone Portrait
          hp(70),  // Phone Landscape
          hp(35),  // Tablet Portrait
          hp(60)   // Tablet Landscape
        )}
        visible={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
      >
        <View style={{ flex: 1 }}>
          {/* Close Button - Smaller in Tablet Landscape */}
          <TouchableOpacity
            onPress={() => setShowLogoutModal(false)}
            style={{
              backgroundColor: '#F4EEFD',
              height: getResponsiveValue(
                wp(10),  // Phone Portrait
                wp(6),  // Phone Landscape
                wp(8),   // Tablet Portrait
                wp(6)    // Tablet Landscape (smaller)
              ),
              width: getResponsiveValue(
                wp(10),  // Phone Portrait
                wp(6),  // Phone Landscape
                wp(8),   // Tablet Portrait
                wp(6)    // Tablet Landscape (smaller)
              ),
              position: 'absolute',
              top: getResponsiveValue(hp(2), hp(5), hp(2), hp(2)),
              right: getResponsiveValue(wp(5), wp(2.5), wp(5), wp(5)),
              zIndex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: getResponsiveValue(
                wp(50),
                wp(50),
                wp(40),
                wp(30)   // Smaller radius for tablet landscape
              ),
            }}
          >
            <CustomImage
              source={images.cross}
              resizeMode="contain"
              height={getResponsiveValue(
                wp(3.5),  // Phone Portrait
                wp(2),  // Phone Landscape
                wp(2.5),  // Tablet Portrait
                wp(2)     // Tablet Landscape (smaller)
              )}
              width={getResponsiveValue(
                wp(3.5),
                wp(2),
                wp(2.5),
                wp(2)
              )}
            />
          </TouchableOpacity>

          {/* Icon Outer Container - Smaller in Tablet Landscape */}
          <View style={{ flex: 1, justifyContent: 'flex-end', paddingBottom: hp(5) }}>
            <View
              style={{
                backgroundColor: '#F4EEFD',
                height: getResponsiveValue(
                  wp(20),  // Phone Portrait
                  wp(11),  // Phone Landscape
                  wp(15),  // Tablet Portrait
                  wp(12)   // Tablet Landscape (smaller)
                ),
                width: getResponsiveValue(
                  wp(20),
                  wp(11),
                  wp(15),
                  wp(12)
                ),
                alignSelf: 'center',
                marginTop: hp(2),
                borderRadius: getResponsiveValue(
                  wp(50),
                  wp(50),
                  wp(40),
                  wp(30)
                ),
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {/* Icon Inner Container - Smaller in Tablet Landscape */}
              <View
                style={{
                  width: getResponsiveValue(
                    wp(15),  // Phone Portrait
                    wp(7.5),  // Phone Landscape
                    wp(11),  // Tablet Portrait
                    wp(9)    // Tablet Landscape (smaller)
                  ),
                  height: getResponsiveValue(
                    wp(15),
                    wp(7.5),
                    wp(11),
                    wp(9)
                  ),
                  borderRadius: getResponsiveValue(
                    wp(9),
                    wp(9),
                    wp(7),
                    wp(5.5)  // Tablet Landscape (smaller)
                  ),
                  backgroundColor: Colors.default_001,
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginTop: hp(2),
                  bottom: hp(1),
                }}
              >
                <CustomImage
                  source={images.whitelogout}
                  resizeMode="contain"
                  width={getResponsiveValue(
                    wp(8),   // Phone Portrait
                    wp(4),   // Phone Landscape
                    wp(6),   // Tablet Portrait
                    wp(5)    // Tablet Landscape (smaller)
                  )}
                  height={getResponsiveValue(
                    wp(8),
                    wp(4),
                    wp(6),
                    wp(5)
                  )}
                />
              </View>
            </View>

            {/* Title */}
            <CustomText
              text={translate(lngKey.Logout)}
              fontSize={getResponsiveValue(
                textSize.medium_3x,  // Phone Portrait
                textSize.small_4x,  // Phone Landscape
                textSize.medium_3x,  // Tablet Portrait
                textSize.small_4x    // Tablet Landscape
              )}
              color="black"
              fontFamily={FontsVariant.FigtreeSemiBold}
              style={{ marginTop: hp(2), textAlign: 'center' }}
            />

            <BlankSpace height={hp(1)} />

            {/* Description */}
            <CustomText
              text={translate(lngKey.Doyouwanttologout)}
              fontSize={getResponsiveValue(
                textSize.small_3x,   // Phone Portrait
                textSize.small_1x,   // Phone Landscape
                textSize.small_3x,   // Tablet Portrait
                textSize.small_1x    // Tablet Landscape
              )}
              color={Colors.secondary_004}
              fontFamily={FontsVariant.FigtreeRegular}
              style={{ textAlign: 'center' }}
            />

            {/* Button Container */}
            <View
              style={{
                flexDirection: 'row',
                alignSelf: 'center',
                gap: wp(3),
                marginTop: getResponsiveValue(
                  hp(3),  // Phone Portrait
                  hp(2),  // Phone Landscape
                  hp(3),  // Tablet Portrait
                  hp(2)   // Tablet Landscape
                ),
                paddingHorizontal: wp(5),
              }}
            >
              <Button
                title={translate(lngKey.Yes)}
                isButtonDisabled={isPendingLogout}
                isButtonLoading={isPendingLogout}
                width={getResponsiveValue(
                  wp(35),  // Phone Portrait
                  wp(35),  // Phone Landscape
                  wp(25),  // Tablet Portrait
                  wp(22)   // Tablet Landscape (smaller)
                )}
                height={getResponsiveValue(
                  hp(6),   // Phone Portrait
                  hp(10),   // Phone Landscape
                  hp(6),   // Tablet Portrait
                  hp(10)    // Tablet Landscape
                )}
                variant={ButtonVariant.defaultBackground}
                onPress={() => mutateLogout()}
                titleSize={getResponsiveValue(getSize(SizeType.small_4x), getSize(SizeType.small_4x), getSize(SizeType.small_4x), getSize(SizeType.medium_5x))}
              />
              <Button
                title={translate(lngKey.No)}
                width={getResponsiveValue(
                  wp(35),
                  wp(35),
                  wp(25),
                  wp(22)
                )}
                height={getResponsiveValue(
                  hp(6),
                  hp(10),
                  hp(6),
                  hp(10)
                )}
                variant={ButtonVariant.blueTransparent}
                onPress={() => setShowLogoutModal(false)}
                titleSize={getResponsiveValue(getSize(SizeType.small_4x), getSize(SizeType.small_4x), getSize(SizeType.small_4x),
                  getSize(SizeType.medium_5x))}
                isButtonDisabled={false}
              />
            </View>
          </View>
        </View>
      </RBSheetWrapper>
    </Background>
  );
};

export default Settings;

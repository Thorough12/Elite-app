import { Image, ScrollView, View } from "react-native";
import { useResponsive } from "../../../../Controller/Styles/useResponsive";
import { BlankSpace } from "../../../Components/BlankSpace";
import { useColor } from "../../../../Model/Color/useColor";
import { SizeType, useSize } from "../../../../Utils/useSize";
import { CustomText } from "../../../Components/CustomText";
import { FontsVariant } from "../../../../Utils/fontsVariant";
import { textSize } from "../../../../Utils/textSize";
import { CustomImage } from "../../../Components/CustomImage";
import { images } from "../../../../Utils/ImagePath";
import Checkbox from "../../../Components/Checkbox";
import { useCallback, useState } from "react";
import CalendarView from "../../../Components/CalenderView";
import { Button, ButtonVariant } from "../../../Components/Button";
import SignatureComp from "../../../Components/SignatureComp";
import { launchImageLibrary } from "react-native-image-picker";
import { permission } from "../../../../Utils/Permissions";
import SignatureModal from "../../../Components/SignatureModal";
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import CommonHeader from "../../../Components/CommonHeader";
import { useAppSelector } from "../../../../Adapter/Redux/Store/useAppSelector";
import { FormSubmission } from "../../../../Types/ComplainsFormType";
import moment from 'moment';
import { formatToMMDDYYYY } from "../../../../Utils/utilsMethods";
import { useMutation } from "@tanstack/react-query";
import { END_POINTS } from "../../../../Utils/constants";
import { UserType } from "../../../../Types/AuthTypes";
import { apiServices } from "../../../../Adapter/Axios/axiosService";
import { colorLog } from "../../../../Utils/colorLog";
import { errorTypes } from "../../../../Types/types";
import { ErrorMethods } from "../../../../Utils/ErrorHandler";
import { useNavigation } from "@react-navigation/native";
import { NavigationProp } from "../../../../Types/CommonTypes";
import { useAppDispatch } from "../../../../Adapter/Redux/Store/useAppDispatch";
import { updateComplianceFormInList } from "../../../../Model/Notification/notificationSlice";

export const ComplianceFormDetails = () => {
    const { wp, hp } = useResponsive();
    const Colors = useColor();
    const { getSize } = useSize();
    const navigation = useNavigation<NavigationProp>();
    const dispatch = useAppDispatch();
    
    const complianceFormDetails: FormSubmission = useAppSelector(state => state.NotificationSlice.COMPLIANCE_FORM_DETAILS);
    const userDetails: UserType = useAppSelector(state => state.AuthSlice.USER);
    const token = useAppSelector(state => state.AuthSlice.TOKEN);

    // If already agreed, set initial state accordingly
    const isAlreadyAgreed = complianceFormDetails?.is_agreed;
    const signatureUrl = complianceFormDetails?.sign_url;



    const [signature, setSignature] = useState<string | null>(null);
    const [isModalVisible, setModalVisible] = useState(false);
    const [isCheckBox, setCheckBox] = useState(false)
    const [DobValue, setDobValue] = useState<string>(complianceFormDetails?.date_of_agreement != null ? formatToMMDDYYYY(complianceFormDetails?.date_of_agreement) : moment().format('MM/DD/YYYY'));
    const [isDatePickerVisible, setDatePickerVisibility] = useState<boolean>(false);





    // Helper to render fields recursively with improved design
    const renderField = (label: string, field: any) => {
        if (typeof field === 'object' && field.type && field.value !== undefined) {
            // It's a leaf field
            if (field.type === 'checkbox') {
                return (
                    <View key={label} style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 6 }}>
                        <CustomText
                            text={label}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                            style={{ flex: 1 }}
                        />
                        <View style={{
                            width: 24,
                            height: 24,
                            borderRadius: 12,
                            backgroundColor: field.value === 'true' ? Colors.default_001 : '#E0E0E0',
                            justifyContent: 'center',
                            alignItems: 'center',
                        }}>
                            {field.value === 'true' && (
                                <CustomText
                                    text={'✓'}
                                    fontFamily={FontsVariant.FigtreeSemiBold}
                                    fontSize={textSize.small_4x}
                                    color={'#fff'}
                                />
                            )}
                        </View>
                    </View>
                );
            }
            // For text or other types
            let displayValue = field.value;
            if (
                typeof displayValue === 'string' &&
                label.toLowerCase().includes('time') &&
                (moment(displayValue, 'HH:mm', true).isValid() || moment(displayValue, 'HH:mm:ss', true).isValid())
            ) {
                // Format as h:mm A
                displayValue = moment(displayValue, ['HH:mm', 'HH:mm:ss']).format('h:mm A');
            }
            return (
                <View key={label} style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 6 }}>
                    <CustomText
                        text={label}
                        fontFamily={FontsVariant.FigtreeRegular}
                        fontSize={textSize.small_4x}
                        color={Colors.secondary_003}
                        style={{ flex: 1 }}
                    />
                    <CustomText
                        text={displayValue}
                        fontFamily={FontsVariant.FigtreeSemiBold}
                        fontSize={textSize.small_4x}
                        color={Colors.secondary_004}
                        style={{ textAlign: 'right', maxWidth: '60%' }}
                    />
                </View>
            );
        } else if (typeof field === 'object') {
            // It's a nested object (e.g., Medical, Companion, etc.)
            return (
                <View key={label} style={{ marginVertical: 10, backgroundColor: '#F7F2FF', borderRadius: 10, padding: 10 }}>
                    <CustomText
                        text={label}
                        fontFamily={FontsVariant.FigtreeSemiBold}
                        fontSize={textSize.small_5x}
                        color={'#482A78'}
                        style={{ marginBottom: 6 }}
                    />
                    <View style={{ marginLeft: 6 }}>
                        {Object.entries(field).map(([subLabel, subField]) => renderField(subLabel, subField))}
                    </View>
                </View>
            );
        }
        return null;
    };


    console.log(complianceFormDetails, 'complianceFormDetails..')
    const showDatePicker = () => {
        setDatePickerVisibility(true);
    };

    const hideDatePicker = () => {
        setDatePickerVisibility(false);
    };

    const handleConfirm = (date: Date) => {
        setDobValue(date.toLocaleDateString());
        hideDatePicker();
    };

    const onImageGalleryClick = useCallback(async () => {
        const isGalleryPermitted = await permission.getGalleryPermission();

        console.log('isGalleryPermitted', isGalleryPermitted);



        if (!isGalleryPermitted) return;
        setTimeout(() => {
            const options = {
                selectionLimit: 1,
                mediaType: 'photo',
                includeBase64: false,
            };

            launchImageLibrary(
                {
                    selectionLimit: 1,
                    mediaType: 'photo',
                    includeBase64: false,
                    maxWidth: 2000,
                    maxHeight: 2000,
                    quality: 0.5,
                },
                res => {
                    if (res.didCancel) {
                        console.log('User cancelled');
                    } else if (res.errorCode) {
                        console.log('ImagePickerError: ', res.errorMessage);
                    } else {
                        console.log('onImageGalleryClick', options, res);
                        setSignature(res?.assets?.[0]?.uri ?? null);
                    }
                },
            );
        }, 200);
    }, []);

    const handleSignatureCaptured = (signature: string) => {
        console.log('signature', signature)
        setSignature(signature);
    };


    const {
        mutate: submitTheForm,
        isPending: isSubmitingPending,
    } = useMutation({
        mutationKey: [`${END_POINTS.AGENT_USER}${userDetails?.id}/form-response/${complianceFormDetails?.form_filled_data_id}`],
        mutationFn: async ({ sign_url }: { sign_url: string }): Promise<any> => {

            return await apiServices.patchCall(
                `${END_POINTS.AGENT_USER}${userDetails?.id}/form-response/${complianceFormDetails?.form_filled_data_id}`,
                { sign_url: sign_url },
                {},
                {
                    Authorization: `Bearer ${token}`,
                }
            );
        },
        onSuccess: (data: any) => {
            colorLog.green(data?.data);
            dispatch(updateComplianceFormInList(data?.data));
            navigation.goBack();

        },
        onError: (error: errorTypes) => {
            console.error('complaince from error', error);
        },
    });


    const doApiCall = (data: any) => {
        const formData = new FormData();
    
        formData.append(`file`, {
          uri: data,
          name: 'signature_user.png',
          type: 'image/png',
        });

        console.log('formData...',formData)
    
        mutate({ body: formData, token: token });
      };
    
      const { mutate, isPending } = useMutation({
        mutationKey: [END_POINTS.FILE_UPLOAD],
        mutationFn: async ({
          body,
          token,
        }: {
          body: any;
          token: string;
        }): Promise<any> => {
          return await apiServices.postCall(
            END_POINTS.FILE_UPLOAD,
            body,
            {},
            {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'multipart/form-data',
            },
          );
        },
        onSuccess: (data: any) => {
          colorLog.green(data.data);
          submitTheForm({sign_url : data?.data?.image_url});
        },
        onError: (error: errorTypes) => {
          ErrorMethods.errorHandler(error);
        },
      });


    return (
        <View style={{ flexGrow: 1, alignItems: 'center', backgroundColor: Colors.secondary_001 }}>
            <CommonHeader title={'Complaince Form'} isBack={true} />
            <BlankSpace height={hp(2)} />
            <ScrollView
                contentContainerStyle={{ paddingBottom: hp(15) }}
                showsVerticalScrollIndicator={false}>
                {/* DYNAMIC FORM FIELDS RENDERING - BEAUTIFIED */}
                {complianceFormDetails?.form_filled_data && (
                    <View style={{ width: wp(90), alignSelf: 'center', marginBottom: hp(2) }}>
                        {Object.entries(complianceFormDetails.form_filled_data).map(([section, fields]) => (
                            <View
                                key={section}
                                style={{
                                    marginBottom: 20,
                                    backgroundColor: '#F4EEFD',
                                    borderRadius: 16,
                                    padding: 16,
                                    borderWidth: 1,
                                    borderColor: Colors.default_001,
                                    shadowColor: '#482A78',
                                    shadowOffset: { width: 0, height: 2 },
                                    shadowOpacity: 0.08,
                                    shadowRadius: 4,
                                    elevation: 2,
                                }}
                            >
                                <CustomText
                                    text={section}
                                    fontFamily={FontsVariant.FigtreeSemiBold}
                                    fontSize={textSize.small_5x}
                                    color={'#482A78'}
                                    style={{ marginBottom: 12 }}
                                />
                                <View style={{}}>
                                    {Object.entries(fields).map(([label, field]) => renderField(label, field))}
                                </View>
                            </View>
                        ))}
                    </View>
                )}
                <BlankSpace height={hp(2)} />

                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Checkbox
                        disabled={isAlreadyAgreed}
                        initialChecked={isAlreadyAgreed || isCheckBox}
                        onChange={(item: boolean) => {
                            if (!isAlreadyAgreed) setCheckBox(item);
                        }}
                    />
                    <BlankSpace width={wp(3)} />
                    <CustomText
                        text={'I Agree & Sign'}
                        fontFamily={FontsVariant.FigtreeSemiBold}
                        fontSize={textSize.small_3x}
                        color={Colors.secondary_004}
                    />
                </View>
                <BlankSpace height={hp(3)} />
                {(isAlreadyAgreed || isCheckBox) && <>
                    <CustomText
                        text={'Draw your signature:'}
                        fontFamily={FontsVariant.FigtreeSemiBold}
                        fontSize={textSize.small_5x}
                        color={Colors.secondary_003}
                    />
                    <BlankSpace height={hp(1)} />
                    {/* Only allow drawing/uploading signature if not already agreed */}
                    {!isAlreadyAgreed && (
                        <SignatureComp onPress={(type: string) => {
                            if (type === 'Draw') {
                                setModalVisible(true)
                            }
                            else {
                                onImageGalleryClick()
                            }
                        }} />
                    )}
                    {/* Show signature image if available */}
                    {(signature || signatureUrl) && (
                        <View style={{ marginTop: hp(2), alignItems: 'center' }}>
                            <View style={{
                                width: wp(90),
                                height: hp(20),
                                borderRadius: wp(5),
                                borderWidth: wp(0.2),
                                borderColor: '#7B689840',
                                justifyContent: 'center',
                                alignItems: 'center',
                                backgroundColor: '#F7F2FF',
                                padding: hp(1)
                            }}>
                                <Image
                                    source={{ uri: (signatureUrl || signature) ?? undefined }}
                                    style={{ width: '90%', height: '80%' }}
                                    resizeMode="contain"
                                />
                            </View>
                            <BlankSpace height={hp(2)} />
                        </View>
                    )}
                    <BlankSpace height={hp(3)} />
                    <CalendarView
                        disabled
                        label={'Date of agreement'}
                        isEditTeachingScreen={true}
                        widthPercentage={90}
                        DobValue={DobValue}
                        DobValueData={DobValue}
                        placeHolder={'dd/mm/yyyy'}
                        onPress={() => {
                            // if (!isAlreadyAgreed) showDatePicker();
                        }}
                    />
                    <BlankSpace height={hp(2.5)} />
                </>}

                {/* Hide the submit button if already agreed */}
                {!isAlreadyAgreed && (
                    <Button
                    
                        title={'Submit Signature'}
                        width={wp(90)}
                        height={hp(6)}
                        variant={ButtonVariant.defaultBackground}
                        onPress={() => doApiCall(signature)}
                        titleSize={getSize(SizeType.small_4x)}
                        style={{ alignSelf: 'center' }}
                        isButtonDisabled={((isAlreadyAgreed || isCheckBox) && (signature || signatureUrl)) ? false : true}
                        isButtonLoading={isPending || isSubmitingPending}

                    />
                )}
            </ScrollView>

            <SignatureModal
                visible={isModalVisible}
                onClose={() => setModalVisible(false)}
                onSignature={handleSignatureCaptured}
            />
            {/* <DateTimePickerModal
                isVisible={isDatePickerVisible}
                mode="date"
                onConfirm={handleConfirm}
                onCancel={hideDatePicker}
                maximumDate={new Date()}
                display="spinner"
            /> */}
        </View>
    );
}
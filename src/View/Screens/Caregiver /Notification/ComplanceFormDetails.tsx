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

export const ComplianceFormDetails = () => {
    const { wp, hp } = useResponsive();
    const Colors = useColor();
    const { getSize } = useSize();


    const [signature, setSignature] = useState<string | null>(null);
    const [isModalVisible, setModalVisible] = useState(false);
    const [isCheckBox, setCheckBox] = useState(false)
    const [DobValue, setDobValue] = useState<string>('Select date');
    const [isDatePickerVisible, setDatePickerVisibility] = useState<boolean>(false);

    const complianceFormDetails: FormSubmission = useAppSelector(state => state.NotificationSlice.COMPLIANCE_FORM_DETAILS);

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
                            backgroundColor: field.value === 'true' ? Colors.secondary_003 : '#E0E0E0',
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


    console.log(complianceFormDetails,'complianceFormDetails..')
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

    return (
        <View style={{ flexGrow: 1, alignItems: 'center', backgroundColor: Colors.secondary_001 }}>
            <CommonHeader title={'Complaince Form'} isBack={true} />
            <BlankSpace height={hp(2)} />
            <ScrollView
                contentContainerStyle={{ paddingBottom: hp(45) }}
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
                        initialChecked={isCheckBox}
                        onChange={(item: boolean) => setCheckBox(item)}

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
                {isCheckBox && <>

                    <CustomText
                        text={'Draw your signature:'}
                        fontFamily={FontsVariant.FigtreeSemiBold}
                        fontSize={textSize.small_5x}
                        color={Colors.secondary_003}
                    />
                    <BlankSpace height={hp(2)} />
                    <SignatureComp onPress={(type: string) => {
                        if (type === 'Draw') {
                            setModalVisible(true)
                        }
                        else {
                            onImageGalleryClick()
                        }

                    }} />

                    {signature && (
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
                                    source={{ uri: signature }}
                                    style={{ width: '90%', height: '80%' }}
                                    resizeMode="contain"
                                />
                            </View>
                            <BlankSpace height={hp(2)} />

                        </View>
                    )}

                    <BlankSpace height={hp(3)} />
                    <CalendarView
                        label={'Date of agreement'}
                        isEditTeachingScreen={true}
                        widthPercentage={90}
                        DobValue={DobValue}
                        DobValueData={DobValue}
                        placeHolder={'dd/mm/yyyy'}
                        onPress={() => {
                            showDatePicker();
                        }}
                    />

                    <BlankSpace height={hp(2.5)} />
                </>}


                <Button
                    title={'Submit Signature'}
                    width={wp(90)}
                    height={hp(6)}
                    variant={ButtonVariant.defaultBackground}
                    onPress={() => console.log('test1')}
                    titleSize={getSize(SizeType.small_4x)}
                    style={{ alignSelf: 'center' }}
                    isButtonDisabled={false}
                />
            </ScrollView>

            <SignatureModal
                visible={isModalVisible}
                onClose={() => setModalVisible(false)}
                onSignature={handleSignatureCaptured}
            />
            <DateTimePickerModal
                isVisible={isDatePickerVisible}
                mode="date"
                onConfirm={handleConfirm}
                onCancel={hideDatePicker}
                maximumDate={new Date()}
                display="spinner"
            />
        </View>
    );
}
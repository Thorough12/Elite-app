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

export const ComplianceFormDetails = () => {
    const { wp, hp } = useResponsive();
    const Colors = useColor();
    const { getSize } = useSize();


    const [signature, setSignature] = useState<string | null>(null);
    const [isModalVisible, setModalVisible] = useState(false);
    const [isCheckBox, setCheckBox] = useState(false)
    const [DobValue, setDobValue] = useState<string>('Select date');
    const [isDatePickerVisible, setDatePickerVisibility] = useState<boolean>(false);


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
        <View style={{ flexGrow: 1, alignItems: 'center' }}>
            <CommonHeader title={'Complaince Form'} isBack={true} />
            <BlankSpace height={hp(2)} />
            <ScrollView
                contentContainerStyle={{ paddingBottom: hp(45) }}
                showsVerticalScrollIndicator={false}>
                <View
                    style={{
                        borderRadius: wp(5),
                        width: wp(90),
                        paddingVertical: hp(4),
                        borderWidth: wp(0.1),
                        borderColor: Colors.default_001,
                    }}>
                    <BlankSpace height={hp(1)} />
                    <View
                        style={{
                            backgroundColor: '#F4EEFD',
                            height: wp(18),
                            width: wp(80),
                            alignSelf: 'center',
                            borderRadius: wp(5),
                            bottom: hp(3),
                        }}>
                        <View
                            style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                            <CustomText
                                text={'Date'}
                                fontFamily={FontsVariant.FigtreeSemiBold}
                                fontSize={textSize.small_2x}
                                color={Colors.secondary_003}
                                style={{ paddingHorizontal: wp(5), marginTop: hp(2) }}
                            />
                            <CustomText
                                text={'Time'}
                                fontFamily={FontsVariant.FigtreeSemiBold}
                                fontSize={textSize.small_2x}
                                color={Colors.secondary_003}
                                style={{ right: wp(25), marginTop: hp(2) }}
                            />
                        </View>
                        <BlankSpace height={hp(1)} />
                        <View style={{ flexDirection: 'row', marginLeft: wp(5) }}>
                            <CustomImage
                                source={images.calender}
                                resizeMode="contain"
                                height={wp(5)}
                                width={wp(5)}
                            />
                            <BlankSpace width={wp(2)} />
                            <CustomText
                                text={'23/03/2025'}
                                fontFamily={FontsVariant.FigtreeRegular}
                                fontSize={textSize.small_4x}
                                color={Colors.secondary_004}
                            />
                            <BlankSpace width={wp(5)} />
                            <View
                                style={{
                                    backgroundColor: Colors.secondary_004,
                                    height: wp(0.4),
                                    width: wp(4),
                                    bottom: hp(-1),
                                }}
                            />
                            <BlankSpace width={wp(6)} />
                            <CustomImage
                                source={images.calender}
                                resizeMode="contain"
                                height={wp(5)}
                                width={wp(5)}
                            />
                            <BlankSpace width={wp(2)} />
                            <CustomText
                                text={'02:00PM'}
                                fontFamily={FontsVariant.FigtreeRegular}
                                fontSize={textSize.small_4x}
                                color={Colors.secondary_004}
                            />
                        </View>
                    </View>

                    {/* -----------------patient details------------- */}
                    <View style={{ paddingHorizontal: wp(5), flexDirection: 'row' }}>
                        <CustomText
                            text={'Patient Name: '}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'Jane Deo'}
                            fontFamily={FontsVariant.FigtreeSemiBold}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                    </View>
                    <BlankSpace height={hp(2)} />
                    <View style={{ paddingHorizontal: wp(5), flexDirection: 'row' }}>
                        <CustomText
                            text={'Address: '}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'Indore, Madhya pradesh'}
                            fontFamily={FontsVariant.FigtreeSemiBold}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                    </View>
                    <BlankSpace height={hp(2)} />

                    <View style={{ paddingHorizontal: wp(5), flexDirection: 'row' }}>
                        <CustomText
                            text={'Phone no: '}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'5215695487'}
                            fontFamily={FontsVariant.FigtreeSemiBold}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                    </View>
                    <BlankSpace height={hp(2)} />

                    <View style={{ paddingHorizontal: wp(5), flexDirection: 'row' }}>
                        <CustomText
                            text={'Date of birth: '}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'23/10/1970'}
                            fontFamily={FontsVariant.FigtreeSemiBold}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                    </View>
                    <BlankSpace height={hp(2)} />

                    <View style={{ paddingHorizontal: wp(5), flexDirection: 'row' }}>
                        <CustomText
                            text={'Diagnosis: '}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'Upper Respiratory Infection'}
                            fontFamily={FontsVariant.FigtreeSemiBold}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                    </View>
                    <BlankSpace height={hp(2)} />

                    <View style={{ paddingHorizontal: wp(5), flexDirection: 'row' }}>
                        <CustomText
                            text={'Anticipated discharge date: '}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'23rd March, 2025'}
                            fontFamily={FontsVariant.FigtreeSemiBold}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                    </View>
                    <BlankSpace height={hp(2)} />

                    <View style={{ paddingHorizontal: wp(5), flexDirection: 'row' }}>
                        <CustomText
                            text={'Discharge Instructions: '}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'Ibuprofen 400mg,\nsaline nasal spray'}
                            fontFamily={FontsVariant.FigtreeSemiBold}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                    </View>
                    <BlankSpace height={hp(2)} />

                    <View style={{ paddingHorizontal: wp(5), flexDirection: 'row' }}>
                        <CustomText
                            text={'Current care settings: '}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'Home Therapy'}
                            fontFamily={FontsVariant.FigtreeSemiBold}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                    </View>
                    <BlankSpace height={hp(2)} />

                    <View style={{ paddingHorizontal: wp(5), flexDirection: 'row' }}>
                        <CustomText
                            text={'Primary doctor: '}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'Jane Deo'}
                            fontFamily={FontsVariant.FigtreeSemiBold}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                    </View>
                    <BlankSpace height={hp(2)} />

                    <View style={{ paddingHorizontal: wp(5), flexDirection: 'row' }}>
                        <CustomText
                            text={'Location: '}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'Indore, Madhya pradesh'}
                            fontFamily={FontsVariant.FigtreeSemiBold}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                    </View>
                    <BlankSpace height={hp(2)} />

                    <View style={{ paddingHorizontal: wp(5), flexDirection: 'row' }}>
                        <CustomText
                            text={'Emergency Contact: '}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'5215695487'}
                            fontFamily={FontsVariant.FigtreeSemiBold}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                    </View>
                    <BlankSpace height={hp(2)} />

                    <View style={{ paddingHorizontal: wp(5), flexDirection: 'row' }}>
                        <CustomText
                            text={'Phone no.: '}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'6548956421'}
                            fontFamily={FontsVariant.FigtreeSemiBold}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                    </View>
                    <BlankSpace height={hp(2)} />

                    <View style={{ paddingHorizontal: wp(5), flexDirection: 'row' }}>
                        <CustomText
                            text={'Relationship: '}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'Mother'}
                            fontFamily={FontsVariant.FigtreeSemiBold}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                    </View>
                    <BlankSpace height={hp(2)} />

                    <View style={{ paddingHorizontal: wp(5), flexDirection: 'row' }}>
                        <CustomText
                            text={'Care conference Date/Location: '}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                        <BlankSpace width={wp(0.1)} />
                        <CustomText
                            text={'23rd March,\n2025'}
                            fontFamily={FontsVariant.FigtreeSemiBold}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                    </View>
                    <BlankSpace height={hp(1)} />

                    <View style={{ paddingHorizontal: wp(5), flexDirection: 'row' }}>
                        <CustomText
                            text={'FHC Apt. Date/Location:'}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'23rd March, 2025'}
                            fontFamily={FontsVariant.FigtreeSemiBold}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                    </View>
                </View>

                <BlankSpace height={hp(2)} />
                <View
                    style={{
                        borderRadius: wp(5),
                        width: wp(90),
                        paddingVertical: hp(2),
                        borderWidth: wp(0.1),
                        borderColor: Colors.default_001,
                    }}>
                    <CustomText
                        text={'Checked Service Needed'}
                        fontFamily={FontsVariant.FigtreeSemiBold}
                        fontSize={textSize.small_5x}
                        color={Colors.secondary_003}
                        style={{ paddingHorizontal: wp(5) }}
                    />
                    <BlankSpace height={hp(2)} />

                    <View style={{ paddingHorizontal: wp(5), flexDirection: 'row' }}>
                        <CustomText
                            text={'Contact: '}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'5465985465'}
                            fontFamily={FontsVariant.FigtreeSemiBold}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                    </View>
                    <BlankSpace height={hp(1)} />
                    <View style={{ paddingHorizontal: wp(5), flexDirection: 'row' }}>
                        <CustomText
                            text={'Title: '}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'Indore, Madhya pradesh'}
                            fontFamily={FontsVariant.FigtreeSemiBold}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                    </View>
                    <BlankSpace height={hp(1)} />
                    <View style={{ paddingHorizontal: wp(5), flexDirection: 'row' }}>
                        <CustomText
                            text={'Phone: '}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'5215695487'}
                            fontFamily={FontsVariant.FigtreeSemiBold}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                    </View>
                    <BlankSpace height={hp(1)} />
                    <View style={{ paddingHorizontal: wp(5), flexDirection: 'row' }}>
                        <CustomText
                            text={'Follow-up Requested: '}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'23/10/1970'}
                            fontFamily={FontsVariant.FigtreeSemiBold}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                    </View>
                </View>
                <BlankSpace height={hp(2)} />
                <View
                    style={{
                        borderRadius: wp(5),
                        width: wp(90),
                        paddingVertical: hp(2),
                        borderWidth: wp(0.1),
                        borderColor: Colors.default_001,
                    }}>
                    <CustomText
                        text={'Checked Service Needed'}
                        fontFamily={FontsVariant.FigtreeSemiBold}
                        fontSize={textSize.small_5x}
                        color={Colors.secondary_003}
                        style={{ paddingHorizontal: wp(5) }}
                    />
                    <BlankSpace height={hp(2)} />

                    <View style={{ paddingHorizontal: wp(5), flexDirection: 'row' }}>
                        <CustomText
                            text={'Contact: '}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'5465985465'}
                            fontFamily={FontsVariant.FigtreeSemiBold}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                    </View>
                    <BlankSpace height={hp(1)} />
                    <View style={{ paddingHorizontal: wp(5), flexDirection: 'row' }}>
                        <CustomText
                            text={'Title: '}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'Indore, Madhya pradesh'}
                            fontFamily={FontsVariant.FigtreeSemiBold}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                    </View>
                    <BlankSpace height={hp(1)} />
                    <View style={{ paddingHorizontal: wp(5), flexDirection: 'row' }}>
                        <CustomText
                            text={'Phone: '}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'5215695487'}
                            fontFamily={FontsVariant.FigtreeSemiBold}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                    </View>
                    <BlankSpace height={hp(1)} />
                    <View style={{ paddingHorizontal: wp(5), flexDirection: 'row' }}>
                        <CustomText
                            text={'Follow-up Requested: '}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'23/10/1970'}
                            fontFamily={FontsVariant.FigtreeSemiBold}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_003}
                        />
                    </View>
                </View>
                <BlankSpace height={hp(2)} />
                <CustomText
                    text={'Checked Service Needed'}
                    fontFamily={FontsVariant.FigtreeSemiBold}
                    fontSize={textSize.small_5x}
                    color={Colors.secondary_003}
                    style={{ paddingHorizontal: wp(1) }}
                />
                <BlankSpace height={hp(2)} />
                <View
                    style={{
                        borderRadius: wp(5),
                        width: wp(90),
                        paddingVertical: hp(2),
                        borderWidth: wp(0.1),
                        borderTopWidth: wp(10),
                        borderColor: '#9667E052',
                    }}>
                    <CustomText
                        text={'Companion'}
                        fontFamily={FontsVariant.FigtreeSemiBold}
                        fontSize={textSize.small_4x}
                        color={'#482A78'}
                        style={{ bottom: hp(5.5), marginLeft: wp(3) }}
                    />
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            paddingHorizontal: wp(3),
                            bottom: hp(2.5),
                        }}>
                        <CustomImage
                            source={images.tick}
                            resizeMode="contain"
                            width={wp(8)}
                            height={wp(8)}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'Support, friendship, socialization'}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_3x}
                            color={Colors.secondary_004}
                        />
                    </View>
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            paddingHorizontal: wp(3),
                            bottom: hp(2.5),
                        }}>
                        <CustomImage
                            source={images.tick}
                            resizeMode="contain"
                            width={wp(8)}
                            height={wp(8)}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'Support, friendship, socialization'}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_3x}
                            color={Colors.secondary_004}
                        />
                    </View>
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            paddingHorizontal: wp(3),
                            bottom: hp(2.5),
                        }}>
                        <CustomImage
                            source={images.tick}
                            resizeMode="contain"
                            width={wp(8)}
                            height={wp(8)}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'Support, friendship, socialization'}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_3x}
                            color={Colors.secondary_004}
                        />
                    </View>
                </View>

                <BlankSpace height={hp(2)} />
                <View
                    style={{
                        borderRadius: wp(5),
                        width: wp(90),
                        paddingVertical: hp(0.5),
                        borderWidth: wp(0.1),
                        borderTopWidth: wp(10),
                        borderColor: '#9667E052',
                    }}>
                    <CustomText
                        text={'Personal Assistance'}
                        fontFamily={FontsVariant.FigtreeSemiBold}
                        fontSize={textSize.small_4x}
                        color={'#482A78'}
                        style={{ bottom: hp(4), marginLeft: wp(3) }}
                    />
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            paddingHorizontal: wp(3),
                            bottom: hp(1.8),
                        }}>
                        <CustomImage
                            source={images.tick}
                            resizeMode="contain"
                            width={wp(8)}
                            height={wp(8)}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'Medication reminders'}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_3x}
                            color={Colors.secondary_004}
                        />
                    </View>
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            paddingHorizontal: wp(3),
                            bottom: hp(1.8),
                        }}>
                        <CustomImage
                            source={images.tick}
                            resizeMode="contain"
                            width={wp(8)}
                            height={wp(8)}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'Laundry/bed linens'}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_3x}
                            color={Colors.secondary_004}
                        />
                    </View>
                </View>
                <BlankSpace height={hp(2)} />
                <View
                    style={{
                        borderRadius: wp(5),
                        width: wp(90),
                        paddingVertical: hp(0.5),
                        borderWidth: wp(0.1),
                        borderTopWidth: wp(10),
                        borderColor: '#9667E052',
                    }}>
                    <CustomText
                        text={'Medical'}
                        fontFamily={FontsVariant.FigtreeSemiBold}
                        fontSize={textSize.small_4x}
                        color={'#482A78'}
                        style={{ bottom: hp(4), marginLeft: wp(3) }}
                    />
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            paddingHorizontal: wp(3),
                            bottom: hp(1),
                        }}>
                        <CustomImage
                            source={images.tick}
                            resizeMode="contain"
                            width={wp(8)}
                            height={wp(8)}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'Medication management services'}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_3x}
                            color={Colors.secondary_004}
                        />
                    </View>
                </View>
                <BlankSpace height={hp(2)} />
                <View
                    style={{
                        borderRadius: wp(5),
                        width: wp(90),
                        paddingVertical: hp(2),
                        borderWidth: wp(0.1),
                        borderTopWidth: wp(10),
                        borderColor: '#9667E052',
                    }}>
                    <CustomText
                        text={'Case Management'}
                        fontFamily={FontsVariant.FigtreeSemiBold}
                        fontSize={textSize.small_4x}
                        color={'#482A78'}
                        style={{ bottom: hp(5.5), marginLeft: wp(3) }}
                    />
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            paddingHorizontal: wp(3),
                            bottom: hp(2.5),
                        }}>
                        <CustomImage
                            source={images.tick}
                            resizeMode="contain"
                            width={wp(8)}
                            height={wp(8)}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'Identifying/coordinating resources & services'}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_3x}
                            color={Colors.secondary_004}
                        />
                    </View>
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            paddingHorizontal: wp(3),
                            bottom: hp(2.5),
                        }}>
                        <CustomImage
                            source={images.tick}
                            resizeMode="contain"
                            width={wp(8)}
                            height={wp(8)}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'Relocation assistance'}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_3x}
                            color={Colors.secondary_004}
                        />
                    </View>
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            paddingHorizontal: wp(3),
                            bottom: hp(2.5),
                        }}>
                        <CustomImage
                            source={images.tick}
                            resizeMode="contain"
                            width={wp(8)}
                            height={wp(8)}
                        />
                        <BlankSpace width={wp(2)} />
                        <CustomText
                            text={'Crisis intervention consultations'}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_3x}
                            color={Colors.secondary_004}
                        />
                    </View>
                </View>
                <BlankSpace height={hp(3)} />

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
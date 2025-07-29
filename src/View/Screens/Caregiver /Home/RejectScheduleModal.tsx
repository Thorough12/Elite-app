import React, { useState } from 'react';
import { View, TouchableOpacity, TextInput } from 'react-native';
import RBSheetWrapper from '../../../../Adapter/BottomSheet/RBSheetWraper';
import { CustomImage } from '../../../Components/CustomImage';
import { images } from '../../../../Utils/ImagePath';
import { BlankSpace } from '../../../Components/BlankSpace';
import { CustomText } from '../../../Components/CustomText';
import { FontsVariant } from '../../../../Utils/fontsVariant';
import { textSize } from '../../../../Utils/textSize';
import { Colors } from 'react-native/Libraries/NewAppScreen';
import { Button, ButtonVariant } from '../../../Components/Button';
import { SizeType, useSize } from '../../../../Utils/useSize';
import { useResponsive } from '../../../../Controller/Styles/useResponsive';

interface RejectScheduleModalProps {
    visible: boolean;
    onClose: () => void;
    onReject: (reason: string) => void;
    isLoading?: boolean;
}

const RejectScheduleModal: React.FC<RejectScheduleModalProps> = ({
    visible,
    onClose,
    onReject,
    isLoading = false,
}) => {
    const { wp, hp } = useResponsive();
    const { getSize } = useSize();
    const [reason, setReason] = useState('');

    return (
        <RBSheetWrapper
            // height={hp(40)}
            visible={visible}
            onClose={onClose}
        >
            <View>
                <TouchableOpacity
                    onPress={onClose}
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
                    }}
                >
                    <CustomImage
                        source={images.cross}
                        resizeMode="contain"
                        height={wp(3.5)}
                        width={wp(3.5)}
                    />
                </TouchableOpacity>
                <View
                    style={{
                        backgroundColor: '#FFCDD2',
                        borderRadius: wp(50),
                        height: wp(25),
                        width: wp(25),
                        alignItems: 'center',
                        justifyContent: 'center',
                        alignSelf: 'center',
                        marginTop: hp(3),
                    }}
                >
                    <View
                        style={{
                            backgroundColor: '#FFF0F0',
                            borderRadius: wp(50),
                            height: wp(18),
                            width: wp(18),
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <CustomImage
                            source={images.cross}
                            resizeMode="contain"
                            height={wp(10)}
                            width={wp(10)}
                        />
                    </View>
                </View>
                <BlankSpace height={hp(2)} />
                <CustomText
                    text={'Reject Shift'}
                    fontFamily={FontsVariant.FigtreeSemiBold}
                    fontSize={textSize.medium_3x}
                    color={'black'}
                    style={{ textAlign: 'center' }}
                />
                <BlankSpace height={hp(0.5)} />
                <CustomText
                    text={'Please provide a reason for rejecting this shift.'}
                    fontFamily={FontsVariant.FigtreeRegular}
                    fontSize={textSize.small_3x}
                    color={Colors.secondary_004}
                    style={{ textAlign: 'center' }}
                />
                <BlankSpace height={hp(1)} />
                <TextInput
                    value={reason}
                    onChangeText={setReason}
                    placeholder="Enter reason"
                    style={{
                        borderWidth: 1,
                        borderColor: '#ccc',
                        borderRadius: 8,
                        padding: 10,
                        minHeight: 60,
                        marginHorizontal: wp(5),
                        fontSize: textSize.small_3x,
                        backgroundColor: '#fff',
                        textAlignVertical: 'top',
                    }}
                    multiline
                    numberOfLines={3}
                />
                <BlankSpace height={hp(2)} />
                <Button
                    isButtonLoading={isLoading}
                    isButtonDisabled={isLoading || reason.trim().length === 0}
                    title={'Reject Shift'}
                    width={wp(90)}
                    height={hp(6.9)}
                    variant={ButtonVariant.defaultBackground}
                    onPress={() => onReject(reason)}
                    titleSize={getSize(SizeType.small_4x)}
                    style={{ alignSelf: 'center' }}

                />
            </View>
            <BlankSpace height={hp(2)} />
        </RBSheetWrapper>
    );
};

export default RejectScheduleModal; 
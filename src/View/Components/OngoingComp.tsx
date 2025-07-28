import React from 'react';
import { Pressable, View } from 'react-native';
import { useResponsive } from '../../Controller/Styles/useResponsive';
import { useColor } from '../../Model/Color/useColor';
import { SizeType, useSize } from '../../Utils/useSize';
import { CustomImage } from './CustomImage';
import { BlankSpace } from './BlankSpace';
import { CustomText } from './CustomText';
import { FontsVariant } from '../../Utils/fontsVariant';
import { textSize } from '../../Utils/textSize';
import { images } from '../../Utils/ImagePath';
import { Button, ButtonVariant } from './Button';
import { UserType } from '../../Types/AuthTypes';
import { useAppSelector } from '../../Adapter/Redux/Store/useAppSelector';
import { isCaregiver } from '../../Utils/utilsMethods';

type OngoingCompProps = {
    item: any;
    isLocation?: boolean;
    onViewDetails?: () => void;
    onCancel?: () => void;
    onReschedule?: () => void;
};

export const OngoingComp: React.FC<OngoingCompProps> = ({ item, isLocation, onViewDetails, onCancel, onReschedule }) => {
    const { wp, hp } = useResponsive();
    const Colors = useColor();
    const { getSize } = useSize();
    const userDetails: UserType = useAppSelector(state => state.AuthSlice.USER);
    const preSelectedTab = isCaregiver(userDetails?.role);
    return (
        <View
            style={{
                width: wp(90),
                backgroundColor: Colors.default_001,
                borderRadius: wp(5),
                marginBottom: hp(2),
                paddingVertical: hp(2),
            }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <View style={{ flexDirection: 'row' }}>
                    <View
                        style={{
                            borderRadius: wp(50),
                            backgroundColor: Colors.secondary_001,
                            height: wp(10),
                            width: wp(10),
                            marginLeft: wp(5),
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}>
                        <CustomImage
                            source={{ uri: preSelectedTab ? item?.client_photo : item?.caregiver_photo || '' }}
                            resizeMode="cover"
                            height={wp(9)}
                            width={wp(9)}
                            style={{ borderRadius: wp(50) }}
                        />
                    </View>
                    <BlankSpace width={wp(3)} />
                    <View>
                        <CustomText
                            text={preSelectedTab ? item?.client_name : item?.caregiver_name}
                            fontFamily={FontsVariant.FigtreeSemiBold}
                            fontSize={textSize.small_4x}
                            color={Colors.secondary_001}
                        />

                        <CustomText
                            text={item.service_type}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_2xl}
                            color={Colors.secondary_001}
                            style={{ marginTop: hp(0.5) }}
                        />
                    </View>
                </View>

                <Pressable
                    style={{
                        borderRadius: wp(50),
                        height: wp(9),
                        width: wp(9),
                        backgroundColor: '#fff',
                        borderWidth: wp(0.2),
                        borderColor: Colors.secondary_043,
                        marginRight: wp(3),
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                    onPress={onViewDetails && onViewDetails}
                >
                    <CustomImage
                        source={images.rightarrow1}
                        resizeMode="contain"
                        height={wp(5)}
                        width={wp(5)}
                    />
                </Pressable>
            </View>
            <BlankSpace height={hp(1)} />
            <View
                style={{
                    width: wp(80),
                    alignSelf: 'center',
                    borderRadius: wp(4),
                    marginTop: hp(0.5),
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    padding: wp(3),
                }}
            >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <CustomText
                        text={`Start: ${item?.start_date}`}
                        fontFamily={FontsVariant.FigtreeSemiBold}
                        fontSize={textSize.small_2x}
                        color={Colors.secondary_001}
                    />
                    <CustomText
                        text={`End: ${item?.end_date}`}
                        fontFamily={FontsVariant.FigtreeSemiBold}
                        fontSize={textSize.small_2x}
                        color={Colors.secondary_001}
                    />
                </View>
            </View>
            <BlankSpace height={hp(1)} />
            <View style={{ paddingHorizontal: wp(5) }}>
                {isLocation && (
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: hp(1) }}>
                        <CustomImage
                            source={images.whitelocation}
                            resizeMode="contain"
                            height={wp(5)}
                            width={wp(5)}
                        />
                        <BlankSpace width={wp(1)} />
                        <CustomText
                            text={item.address}
                            fontFamily={FontsVariant.FigtreeRegular}
                            fontSize={textSize.small_3x}
                            color={Colors.secondary_001}
                        />
                    </View>
                )}
                <View style={{ flexDirection: 'row' }}>
                    <CustomText
                        text={'Service Type: '}
                        fontFamily={FontsVariant.FigtreeRegular}
                        fontSize={textSize.small_4x}
                        color={Colors.secondary_001}
                    />
                    <CustomText
                        text={item.service_type}
                        fontFamily={FontsVariant.FigtreeSemiBold}
                        fontSize={textSize.small_4x}
                        color={Colors.secondary_001}
                    />
                </View>
            </View>

            <View
                style={{
                    marginTop: hp(2),
                    paddingHorizontal: wp(3),
                    flexDirection: 'row',
                    justifyContent: isLocation ? 'center' : 'space-between',
                }}>
                <Button
                    titleSize={getSize(SizeType.small_4x)}
                    height={hp(6)}
                    width={wp(isLocation ? 85 : 40)}
                    title="Cancel"
                    onPress={() => onCancel && onCancel()}
                    variant={ButtonVariant.grayBackground}
                />
                {!isLocation && (
                    <Button
                        titleSize={getSize(SizeType.small_4x)}
                        height={hp(6)}
                        width={wp(40)}
                        title="Reschedule"
                        onPress={() => onReschedule && onReschedule()}
                        variant={ButtonVariant.Transparent}
                    />
                )}
            </View>
        </View>
    );
};

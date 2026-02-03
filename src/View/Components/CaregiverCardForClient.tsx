/* eslint-disable react/react-in-jsx-scope */
import { TouchableOpacity, View } from "react-native"
import { images } from "../../Utils/ImagePath"
import { useResponsive } from "../../Controller/Styles/useResponsive";
import { useColor } from "../../Model/Color/useColor";
import { useSize } from "../../Utils/useSize";
import { CustomImage } from "./CustomImage";
import { CustomText } from "./CustomText";
import { CaregiverProfile } from "../../Types/ClientTypes";
import { FontsVariant } from "../../Utils/fontsVariant";
import { textSize } from "../../Utils/textSize";
import { BlankSpace } from "./BlankSpace";
import { getResponsiveValue } from "../../Controller/Styles/useResponsive";

export const CaregiverCardForClient = ({ item, onPress }: { item: CaregiverProfile, onPress: () => void }) => {
    const { wp, hp } = useResponsive();
    const Colors = useColor();
    const { getSize } = useSize();

    return (
        <TouchableOpacity
            onPress={onPress}
            // eslint-disable-next-line react-native/no-inline-styles
            style={{
                backgroundColor: Colors.secondary_007,
                width: getResponsiveValue(wp(88), wp(88), wp(90), wp(90)),
                height: getResponsiveValue(hp(16), hp(50), hp(18), hp(30)),
                borderRadius: getResponsiveValue(wp(5), wp(3), wp(4), wp(3)),
                // marginTop: hp(2),

                borderWidth: wp(0.1),
                borderColor: Colors.default_001,
                elevation: 5,
                shadowColor: Colors.default_001,
            }}>
            <View style={{
                flexDirection: 'row',
                padding: getResponsiveValue(wp(1.5), wp(1.5), wp(1.5), wp(1)),
            }}>

                <View style={{
                    flex: getResponsiveValue(0.7, 0.3, 0.5, 0.25),
                    alignItems: getResponsiveValue('center', 'flex-start', 'center', 'center'),
                    justifyContent: getResponsiveValue('center', 'flex-start', 'center', 'center'),
                    height: getResponsiveValue(hp(14.5), hp(16), hp(16), hp(27)),
                    paddingHorizontal: getResponsiveValue(wp(0), wp(2), wp(0), wp(0)),
                    paddingVertical: getResponsiveValue(wp(0), wp(2), wp(0), wp(0)),
                    // backgroundColor: 'red'
                }}>
                    <CustomImage
                        source={
                            item?.profile_picture && item?.profile_picture !== ''
                                ? { uri: item?.profile_picture }
                                : images.defultPlaceholder
                        }
                        resizeMode="cover"
                        height={getResponsiveValue(wp(26), wp(15), wp(22), wp(13))}
                        width={getResponsiveValue(wp(29), wp(15), wp(22), wp(13))}
                        style={{
                            alignSelf: 'center',
                            borderRadius: getResponsiveValue(15, 18, 25, 25),
                            backgroundColor: 'white'
                        }}
                    />
                </View>
                <View style={{ flex: 1, height: hp(16), }}>
                    <CustomText
                        text={item.name}
                        fontFamily={FontsVariant.FigtreeSemiBold}
                        fontSize={getResponsiveValue(textSize.small_5x, textSize.small_3x, textSize.small_5x, textSize.small_2x)}
                        color={Colors.secondary_003}
                        style={{ marginTop: hp(2) }}
                    />
                    <BlankSpace height={hp(1.5)} />
                    {(!item?.services || item?.services?.length === 0) ? (
                        <View
                            style={{
                                backgroundColor: Colors.secondary_026,
                                borderWidth: wp(0.4),
                                borderColor: Colors.secondary_027,
                                borderRadius: wp(5),
                                alignItems: 'center',
                                justifyContent: 'center',
                                paddingHorizontal: wp(4),
                                paddingVertical: hp(0.8),
                                alignSelf: 'flex-start',
                            }}>
                            <CustomText
                                text="No service available"
                                fontFamily={FontsVariant.FigtreeRegular}
                                fontSize={getResponsiveValue(textSize.small_2x, textSize.small_2x, textSize.small_2x, textSize.small_1x)}
                                color={Colors.default_001}
                                style={{ textAlign: 'center' }}
                            />
                        </View>
                    ) : (
                        item?.services?.slice(0, 1).map((service, index) => (
                            <View
                                key={index}
                                style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    gap: wp(2),
                                }}>
                                <View
                                    style={{
                                        backgroundColor: Colors.secondary_026,
                                        borderWidth: wp(0.4),
                                        borderColor: Colors.secondary_027,
                                        borderRadius: wp(5),
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        paddingHorizontal: wp(4),
                                        paddingVertical: hp(0.8),
                                        alignSelf: 'flex-start',
                                    }}>
                                    <CustomText
                                        text={service?.name || ''}
                                        fontFamily={FontsVariant.FigtreeRegular}
                                        fontSize={getResponsiveValue(textSize.small_2x, textSize.small_2x, textSize.small_2x, textSize.small_1x)}
                                        color={Colors.default_001}
                                        style={{ textAlign: 'center', maxWidth: wp(25) }}
                                        numberOfLines={1}
                                    />
                                </View>
                                {item?.services?.length > 1 && (
                                    <View
                                        style={{
                                            backgroundColor: Colors.secondary_026,
                                            borderWidth: wp(0.4),
                                            borderColor: Colors.secondary_027,
                                            borderRadius: wp(5),
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            paddingHorizontal: wp(2),
                                            paddingVertical: hp(0.8),
                                            alignSelf: 'flex-start',
                                        }}>
                                        <CustomText
                                            text={`+${item?.services?.length - 1}`}
                                            fontFamily={FontsVariant.FigtreeMedium}
                                            fontSize={getResponsiveValue(textSize.small_2x, textSize.small_2x, textSize.small_2x, textSize.small_1x)}
                                            color={Colors.default_001}
                                        />
                                    </View>
                                )}
                            </View>
                        ))
                    )}

                    {/* <BlankSpace height={hp(1.5)} /> */}
                    {/* { This is comming static } */}
                    {/* <CustomText
                        text={'Home Health Aidedds'}
                        fontFamily={FontsVariant.FigtreeRegular}
                        fontSize={textSize.small_2xl}
                        color={Colors.secondary_003}

                    /> */}
                </View>
            </View>
        </TouchableOpacity>
    )
}
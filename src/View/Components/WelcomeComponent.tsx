/* eslint-disable react-native/no-inline-styles */
/* eslint-disable react/react-in-jsx-scope */
import { View } from "react-native";
import { CustomText } from "./CustomText";
import { CustomImage } from "./CustomImage";
import { images } from "../../Utils/ImagePath";
import { FontsVariant } from "../../Utils/fontsVariant";
import { textSize } from "../../Utils/textSize";
import { getResponsiveValue, useResponsive } from "../../Controller/Styles/useResponsive";
import { useColor } from "../../Model/Color/useColor";
import { useTranslate } from "../../i18n/useTranslate";
import { lngKey } from "../../i18n/lngKey";

const WelcomeComponent = () => {
    const { wp, hp } = useResponsive();
    const Colors = useColor();
    const { translate } = useTranslate();
    return (

        <View
            style={{
                width: '100%',
                flex: 0.9,
                justifyContent: 'center',
                alignItems: 'center',
            }}>
            <View style={{
                alignItems: 'center',
                backgroundColor: '#FFFFFF05',
                height: getResponsiveValue(hp(30), hp(49), hp(30), hp(50)),
                width: '100%',
                borderWidth: 1,
                borderBottomWidth: 3,
                borderColor: 'rgba(150, 103, 224, 0.2)',
                borderRadius: 25,
                paddingVertical: getResponsiveValue(hp(3), hp(3), hp(3), hp(6)),
                paddingHorizontal: hp(1),
            }}>
                <View style={{
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: getResponsiveValue(70, 70, 85, 85),
                    width: getResponsiveValue(70, 70, 85, 85),
                    borderRadius: getResponsiveValue(35, 35, 60, 60),
                    backgroundColor: Colors.default_001
                }}>
                    <View style={{
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: getResponsiveValue(60, 60, 75, 75),
                        width: getResponsiveValue(60, 60, 75, 75),
                        borderRadius: getResponsiveValue(30, 30, 60, 60),
                        backgroundColor: Colors.default_001,
                        borderWidth: 6,
                        borderColor: '#FFFFFF'
                    }}>
                        <CustomImage
                            source={images.thumbUp}
                            resizeMode="contain"
                            height={getResponsiveValue(wp(6), wp(3.6), wp(5.5), wp(3.6))}
                            width={getResponsiveValue(wp(6), wp(3.6), wp(5.5), wp(3.6))}
                            style={{ alignSelf: 'center' }}
                        />
                    </View>
                </View>
                <CustomText
                    text={translate(lngKey.WelcometoElite)}
                    fontFamily={FontsVariant.FigtreeSemiBold}
                    fontSize={getResponsiveValue(textSize.medium_5x, textSize.small_5x, textSize.medium_5x, textSize.medium_3x)}
                    color={Colors.secondary_003}
                    style={{ marginTop: hp(2), }}
                />

                <CustomText
                    text={translate(lngKey.Greattohaveyouhere)}
                    fontFamily={FontsVariant.FigtreeSemiBold}
                    fontSize={getResponsiveValue(textSize.small_3xl, textSize.small_1xl, textSize.small_3xl, textSize.small_2xl)}
                    color={Colors.secondary_003}
                    style={{ marginTop: hp(2) }}
                />
            </View>
        </View >
    );

}

export default WelcomeComponent;
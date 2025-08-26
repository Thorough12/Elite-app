/* eslint-disable react-native/no-inline-styles */
/* eslint-disable react/react-in-jsx-scope */
import { View } from "react-native";
import { CustomText } from "./CustomText";
import { CustomImage } from "./CustomImage";
import { images } from "../../Utils/ImagePath";
import { FontsVariant } from "../../Utils/fontsVariant";
import { textSize } from "../../Utils/textSize";
import { useResponsive } from "../../Controller/Styles/useResponsive";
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
                height: hp(30),
                width: '100%',
                borderWidth: 1,
                borderBottomWidth: 3,
                borderColor: 'rgba(150, 103, 224, 0.2)',
                borderRadius: 25,
                paddingVertical: hp(3)
            }}>
                <View style={{
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: 70, width: 70, borderRadius: 35, backgroundColor: Colors.default_001
                }}>
                    <View style={{
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: 60, width: 60, borderRadius: 30, backgroundColor: Colors.default_001, borderWidth: 6, borderColor: '#FFFFFF'
                    }}>
                        <CustomImage
                            source={images.thumbUp}
                            resizeMode="contain"
                            height={wp(6)}
                            width={wp(6)}
                            style={{ alignSelf: 'center' }}
                        />
                    </View>
                </View>
                <CustomText
                    text={translate(lngKey.WelcometoElite)}
                    fontFamily={FontsVariant.FigtreeSemiBold}
                    fontSize={textSize.medium_5x}
                    color={Colors.secondary_003}
                    style={{ marginTop: hp(2), }}
                />

                <CustomText
                    text={translate(lngKey.Greattohaveyouhere)}
                    fontFamily={FontsVariant.FigtreeSemiBold}
                    fontSize={textSize.small_3xl}
                    color={Colors.secondary_003}
                    style={{ marginTop: hp(2) }}
                />
            </View>
        </View>
    );

}

export default WelcomeComponent;
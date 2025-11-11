import { TouchableOpacity, View, ViewStyle } from 'react-native';
import { CustomText } from './CustomText';
import { textSize } from '../../Utils/textSize';
import { FontsVariant } from '../../Utils/fontsVariant';
import { useColor } from '../../Model/Color/useColor';
import { BlankSpace } from './BlankSpace';
import { CustomImage } from './CustomImage';
import { getOrientationValue, getResponsiveValue, useResponsive } from '../../Controller/Styles/useResponsive';
import { useTranslate } from '../../i18n/useTranslate';
import { lngKey } from '../../i18n/lngKey';

const CategoryHeader = ({
  renderComponent,
  hideViewAllBtn,
  headText,
  onPressViewAll,
  topContainerStyle,
}: {
  renderComponent: JSX.Element;
  hideViewAllBtn?: boolean;
  headText: string;
  onPressViewAll?: () => void;
  topContainerStyle?: ViewStyle;
}) => {
  const Colors = useColor();
  const { translate } = useTranslate();
  const { wp, hp } = useResponsive();
  return (
    <View>
      <View
        style={[
          {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          },
          topContainerStyle,
        ]}>
        <CustomText
          text={headText}
          fontSize={getResponsiveValue(textSize.small_5x, textSize.small_1xl, textSize.small_4x, textSize.small_1xl)}
          fontFamily={FontsVariant.FigtreeMedium}
          color={Colors.secondary_014}
        />
        {!hideViewAllBtn && (
          <TouchableOpacity
            onPress={() => onPressViewAll && onPressViewAll()}
            style={{ flexDirection: 'row', alignItems: 'center' }}>
            <CustomText
              text={translate(lngKey.Viewall)}
              fontSize={getResponsiveValue(textSize.small_4x,textSize.small_3x,textSize.small_2xl,textSize.small_1x)}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.default_001}
            />
            <BlankSpace width={getOrientationValue(wp(3),hp(3))} />
            <CustomImage
              source={require('../../Assets/Images/sidearrow.png')}
              height={getResponsiveValue(wp(4),hp(4),wp(3),hp(3))}
              width={getResponsiveValue(wp(4),hp(4),wp(3),hp(3))}
              resizeMode="contain"
            //   style={{borderRadius: wp(50)}}
            />
          </TouchableOpacity>
        )}
      </View>
      <BlankSpace height={hp(2)} />
      {renderComponent}
    </View>
  );
};

export default CategoryHeader;

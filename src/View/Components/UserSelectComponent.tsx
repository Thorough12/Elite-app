/* eslint-disable react/react-in-jsx-scope */
/* eslint-disable react-native/no-inline-styles */
import { memo } from "react";
import { useColor } from "../../Model/Color/useColor";
import { TouchableOpacity } from "react-native";
import { CustomText } from "./CustomText";
import { FontsVariant } from "../../Utils/fontsVariant";
import { textSize } from "../../Utils/textSize";
import { getOrientationValue, getResponsiveValue } from "../../Controller/Styles/useResponsive";
import { useDimensions } from "../../Hooks/responsive";

export const UserTypeButton = memo(
    ({
      item,
      isSelected,
      onPress,
      Colors,
      translate,
      wp,
      hp,
    }: {
      item: {label: string; value: string};
      isSelected: boolean;
     
      onPress: () => void;
      Colors: ReturnType<typeof useColor>;
      translate: (key: string) => string;
      wp: (percentage: number) => number;
      hp: (percentage: number) => number;
    }) => {
       const {isPortrait,isTablet}=useDimensions();
      return (
        <TouchableOpacity
          onPress={onPress}
          style={{
            height: getResponsiveValue(hp(6), wp(6), hp(6), wp(6)),
            // flex : 1,
            paddingHorizontal: wp(4),
            backgroundColor: isSelected
              ? Colors.default_001
              : Colors.secondary_001,
            borderRadius: getOrientationValue(wp(6),hp(6)),
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: wp(0.5),
            borderColor: Colors.secondary_013,
          }}>
          <CustomText
            text={translate(item.label)}
            fontFamily={FontsVariant.FigtreeMedium}
            fontSize={isPortrait?textSize.small_3x:textSize.small_1x}
            color={isSelected ? Colors.secondary_001 : Colors.default_001}
          />
        </TouchableOpacity>
      );
    },
    (prevProps, nextProps) =>
      prevProps.isSelected === nextProps.isSelected &&
      prevProps.item.value === nextProps.item.value,
  );

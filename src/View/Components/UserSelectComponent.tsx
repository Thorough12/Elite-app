import { memo } from "react";
import { useColor } from "../../Model/Color/useColor";
import { TouchableOpacity } from "react-native";
import { CustomText } from "./CustomText";
import { FontsVariant } from "../../Utils/fontsVariant";
import { textSize } from "../../Utils/textSize";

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
      return (
        <TouchableOpacity
          onPress={onPress}
          style={{
            height: hp(4.5),
            paddingHorizontal: wp(4),
            backgroundColor: isSelected
              ? Colors.default_001
              : Colors.secondary_001,
            borderRadius: wp(3.5),
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: wp(0.5),
            borderColor: Colors.secondary_013,
          }}>
          <CustomText
            text={translate(item.label)}
            fontFamily={FontsVariant.FigtreeMedium}
            fontSize={textSize.small_3x}
            color={isSelected ? Colors.secondary_001 : Colors.default_001}
          />
        </TouchableOpacity>
      );
    },
    (prevProps, nextProps) =>
      prevProps.isSelected === nextProps.isSelected &&
      prevProps.item.value === nextProps.item.value,
  );
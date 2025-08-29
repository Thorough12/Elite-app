/* eslint-disable react/react-in-jsx-scope */
import { View } from 'react-native';
import { CustomText } from './CustomText';
import { FontsVariant } from '../../Utils/fontsVariant';
import { textSize } from '../../Utils/textSize';
import { BlankSpace } from './BlankSpace';
import { useResponsive } from '../../Controller/Styles/useResponsive';
import { useColor } from '../../Model/Color/useColor';

export const ProfileDetailsListCard = ({
  heading, details,
}: { heading: string, details: string }) => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  return (
    <>
      <View style={{ paddingHorizontal: wp(5), marginTop: hp(2) }}>
        <CustomText
          text={heading}
          fontFamily={FontsVariant.FigtreeRegular}
          fontSize={textSize.small_3x}
          color={Colors.secondary_004}
        />
        <BlankSpace height={hp(1.5)} />
        <CustomText
          text={details}
          fontFamily={FontsVariant.FigtreeSemiBold}
          fontSize={textSize.small_4x}
          color={Colors.secondary_003}
        />
      </View>
      <BlankSpace height={hp(2)} />
      {/* <BlankSpace
        height={wp(0.3)}
        backgroundColor={Colors.secondary_018}
        width={wp(89.4)}
      /> */}
    </>
  );
};

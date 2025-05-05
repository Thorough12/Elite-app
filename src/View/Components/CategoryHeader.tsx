import {TouchableOpacity, View, ViewStyle} from 'react-native';
import {CustomText} from './CustomText';
import {textSize} from '../../Utils/textSize';
import {FontsVariant} from '../../Utils/fontsVariant';
import {useColor} from '../../Model/Color/useColor';
import {BlankSpace} from './BlankSpace';
import {CustomImage} from './CustomImage';
import {useResponsive} from '../../Controller/Styles/useResponsive';

const CategoryHeader = ({
  renderComponent,
  hideViewAllBtn,
  headText,
  onPressViewAll,
  topContainerStyle
}: {
  renderComponent: JSX.Element;
  hideViewAllBtn?: boolean;
  headText: string;
  onPressViewAll?:()=>void
  topContainerStyle?:ViewStyle
}) => {
  const Colors = useColor();
  const {wp, hp} = useResponsive();
  return (
    <View>
      <View
        style={[{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        },topContainerStyle]}>
        <CustomText
          text={headText}
          fontSize={textSize.small_5x}
          fontFamily={FontsVariant.FigtreeMedium}
          color={Colors.secondary_014}
        />
        {!hideViewAllBtn && (
          <TouchableOpacity 
          onPress={()=> onPressViewAll && onPressViewAll()}
          style={{flexDirection: 'row', alignItems: 'center'}}>
            <CustomText
              text="View all"
              fontSize={textSize.small_4x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.default_001}
            />
            <BlankSpace width={wp(3)} />
            <CustomImage
              source={require('../../Assets/Images/sidearrow.png')}
              height={wp(4)}
              width={wp(4)}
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

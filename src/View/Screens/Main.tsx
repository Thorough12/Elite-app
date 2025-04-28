// import {Image, StyleSheet, Text, View} from 'react-native';
// import React from 'react';
// import {FontsVariant} from '../../Utils/fontsVariant';
// import Checkbox from '../Components/Checkbox';
// import {useResponsive} from '../../Controller/Styles/useResponsive';
// import {useColor} from '../../Model/Color/useColor';
// import {SizeType, useSize} from '../../Utils/useSize';
// import {Button, ButtonVariant} from '../Components/Button';
// import {lngKey} from '../../i18n/lngKey';
// import {InputField, InputVariant} from '../Components/InputField';
// import {textSize} from '../../Utils/textSize';
// import {images} from '../../Utils/ImagePath';
// import {CustomText} from '../Components/CustomText';
// import CommonHeader from '../Components/CommonHeader';
// import Background from '../Components/Background';

// const Main = () => {
//   const {wp, hp} = useResponsive();
//   const Colors = useColor();
//   const {getSize} = useSize();
//   return (
//     <>
//       <Background isFullHeightEnabled={true}>
//         <CustomText
//           text={'Main'}
//           fontFamily={FontsVariant.FigtreeBoldItalic}
//           fontSize={textSize.small_4x}
//           color={Colors.default_001}
//         />
//         {/* <Checkbox/> */}

//         {/* <Button
//           titleSize={getSize(SizeType.small_4x)}
//           height={hp(6.9)}
//           width={wp(90)}
//           title={'Save Changes'}
//           onPress={() => console.log('test')}
//           variant={ButtonVariant.blueTransparent} 
//         /> */}

//         {/* <InputField
//         inputTextFont={FontsVariant.FigtreeRegular}
//         inputTextSize={textSize.small_2xl}
//         variant={InputVariant.SECONDARY}
//         placeHolder={'Enter Email addresss'}
//         keyboardType="default"
//         label={'Email Address'}
//         leftIcon={true}
//         leftImage={images.lock}
//         showPasswordEye={true}
//       /> */}
//         <CommonHeader title={'cdsafs'} isBack={true} />
//       </Background>
//     </>
//   );
// };

// export default Main;

// const styles = StyleSheet.create({});

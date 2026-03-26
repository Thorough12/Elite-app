// import { TextInput, View } from "react-native"
// import RBSheetWrapper from "../../../Adapter/BottomSheet/RBSheetWraper"
// import { CustomImage } from "../CustomImage"
// import { CustomText } from "../CustomText"
// import { BlankSpace } from "../BlankSpace"
// import { Button, ButtonVariant } from "../Button"
// import { createRef, useEffect, useState } from "react"
// import { useResponsive } from "../../../Controller/Styles/useResponsive"
// import { useColor } from "../../../Model/Color/useColor"
// import { SizeType, useSize } from "../../../Utils/useSize"
// import { textSize } from "../../../Utils/textSize"
// import { FontsVariant } from "../../../Utils/fontsVariant"
// import { produce } from "immer"
// import { images } from "../../../Utils/ImagePath"

// const RegisterPinForCaregiver = ()=>{
//   const {wp, hp} = useResponsive();
//   const Colors = useColor();
//   const {getSize} = useSize();
//      const TPIN_INPUTSIZE = 6;
    
//       const [tpin, setTpin] = useState<string[]>(Array(TPIN_INPUTSIZE).fill(''));
//       const [confirmTpin, setConfirmTpin] = useState<string[]>(
//         Array(TPIN_INPUTSIZE).fill(''),
//       );
    
//       const [inputRefs, setInputRefs] = useState(
//         Array(TPIN_INPUTSIZE * 2)
//           .fill('')
//           .map(() => createRef<TextInput>()),
//       );
      
//       const renderPinInput = (isRetype: boolean) => {
//         const input_JSX: JSX.Element[] = [];
    
//         let curr_index = 0;
//         let max_limit: number = TPIN_INPUTSIZE;
    
//         //if retype tpin continue than
//         if (isRetype) {
//           curr_index = TPIN_INPUTSIZE;
//           max_limit = TPIN_INPUTSIZE * 2;
//         }
    
//         for (let i = curr_index; i < max_limit; i++) {
//           input_JSX.push(
//             <TextInput
//               // caretHidden={true}
//               ref={inputRefs[i]}
//               key={i}
//               maxLength={1}
//               value={!isRetype ? tpin[i] : confirmTpin[i - TPIN_INPUTSIZE]}
//               keyboardType="numeric"
//               placeholder="0"
//               textAlign="center"
//               multiline={true}
//               placeholderTextColor={Colors.secondary_004}
//               style={{
//                 width: wp(13.5),
//                 height: wp(15),
//                 borderWidth: wp(0.2),
//                 borderColor: Colors.secondary_005,
//                 borderRadius: wp(5),
//                 backgroundColor: Colors.secondary_001,
//                 color: Colors.secondary_002,
//                 textAlign: 'center',
//                 fontSize: textSize.medium_1x,
//                 fontFamily: FontsVariant.FigtreeRegular,
//                 marginLeft: i === 6 ? 0 : wp(2),
//                 right: wp(6),
//               }}
//               onKeyPress={({nativeEvent: {key}}) => {
//                 // update tpin
//                 !isRetype
//                   ? setTpin(
//                       produce(draft => {
//                         draft[i] = key === 'Backspace' ? '' : key;
//                         return draft;
//                       }),
//                     )
//                   : setConfirmTpin(
//                       produce(draft => {
//                         draft[i - TPIN_INPUTSIZE] = key === 'Backspace' ? '' : key;
//                         return draft;
//                       }),
//                     );
    
//                 //change focus of tpin
//                 if (key === 'Backspace') {
//                   inputRefs[i - 1]?.current?.focus();
//                 } else {
//                   inputRefs[i + 1]?.current?.focus();
//                 }
//               }}
//             />,
//           );
//         }
//         return (
//           <View
//             style={{
//               width: wp(60),
//               flexDirection: 'row',
//               justifyContent: 'space-between',
//               paddingHorizontal: wp(5),
//             }}>
//             {input_JSX}
//           </View>
//         );
//       };


//     return(
        
//         <View>
//           <View
//             style={{
//               backgroundColor: Colors.secondary_001,
//               height: wp(20),
//               width: wp(20),
//               borderWidth: wp(1),
//               borderColor: Colors.default_001,
//               alignSelf: 'center',
//               marginTop: hp(2),
//               borderRadius: wp(50),
//               alignItems: 'center',
//               justifyContent: 'center',
//             }}>
//             <View
//               style={{
//                 width: wp(16),
//                 height: wp(16),
//                 borderRadius: wp(9),
//                 backgroundColor: Colors.default_001,
//                 justifyContent: 'center',
//                 alignItems: 'center',
//                 marginTop: hp(2),
//                 bottom: hp(1),
//               }}>
//               <CustomImage
//                 source={require('../../../Assets/Images/tick.png')}
//                 resizeMode="contain"
//                 tintColor={Colors.secondary_001}
//                 width={wp(8)}
//                 height={wp(8)}
//               />
//             </View>
//           </View>
//           <CustomText
//             text={'Registration Successful!'}
//             fontSize={textSize.medium_3x}
//             color={'black'}
//             fontFamily={FontsVariant.FigtreeSemiBold}
//             style={{marginTop: hp(2), textAlign: 'center'}}
//           />
//           <BlankSpace height={hp(2.5)} />
//           <CustomText
//             text={'Your account has been successfully\nregistered.'}
//             fontSize={textSize.small_3x}
//             color={Colors.secondary_004}
//             fontFamily={FontsVariant.FigtreeRegular}
//             style={{textAlign: 'center'}}
//           />
//           <BlankSpace height={hp(2)} />
//           <CustomText
//             text={'Your pin'}
//             fontSize={textSize.medium_2x}
//             color={Colors.secondary_006}
//             fontFamily={FontsVariant.FigtreeSemiBold}
//             style={{textAlign: 'center'}}
//           />

//           <BlankSpace height={hp(2)} />
//           <View style={{paddingHorizontal: wp(5)}}>{renderPinInput(true)}</View>
//           <BlankSpace height={hp(4)} />
//           <Button
//             title={'Ok'}
//             width={wp(25)}
//             height={hp(6)}
//             variant={ButtonVariant.defaultBackground}
//             onPress={() => {}}
//             titleSize={getSize(SizeType.small_4x)}
//             style={{alignSelf: 'center'}}
//           />
//         </View>
    
//     )
// }

// export default RegisterPinForCaregiver;
import {StyleSheet, Text, View} from 'react-native';
import React, {useState} from 'react';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {useColor} from '../../../Model/Color/useColor';
import {useSize} from '../../../Utils/useSize';
import CommonHeader from '../../Components/CommonHeader';
import Background from '../../Components/Background';
import {CustomText} from '../../Components/CustomText';
import {FontsVariant} from '../../../Utils/fontsVariant';
import {textSize} from '../../../Utils/textSize';
import {BlankSpace} from '../../Components/BlankSpace';
import {InputField, InputVariant} from '../../Components/InputField';
import {images} from '../../../Utils/ImagePath';
import {produce} from 'immer';

const Help = () => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();
  const styles = StyleSheet.create({});
  const [signInDetails, setSignInDetails] = useState<{
    help: string;
  }>({
    help: '',
  });

  const renderHeader = () => {
    return <CommonHeader title={'Help'} isBack={true} />;
  };

  const renderInputFields = () => {
    return (
      <View style={{alignSelf: 'center'}}>
        <CustomText
          text={
            'If you are experiencing any issues,please let us know. We will try to solve them as soon as possible.'
          }
          fontFamily={FontsVariant.FigtreeRegular}
          fontSize={textSize.small_3x}
          color={Colors.secondary_004}
          style={{width: wp(90), textAlign: 'center'}}
        />
        <BlankSpace height={hp(3)} />
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={'Enter your title here'}
          keyboardType="default"
          label={'Title'}
          leftIcon={true}
          onChangeText={txt =>
            setSignInDetails(
              produce(draft => {
                draft.help = txt;
              }),
            )
          }
        />
      </View>
    );
  };

  return (
    <Background isFullWidthEnabled={true}>
      {renderHeader()}
      <BlankSpace height={hp(8)} />
      {renderInputFields()}
    </Background>
  );
};

export default Help;

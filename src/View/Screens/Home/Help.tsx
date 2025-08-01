import {
  StyleSheet,
  View,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import React, {useState} from 'react';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {useColor} from '../../../Model/Color/useColor';
import {SizeType, useSize} from '../../../Utils/useSize';
import CommonHeader from '../../Components/CommonHeader';
import Background from '../../Components/Background';
import {CustomText} from '../../Components/CustomText';
import {FontsVariant} from '../../../Utils/fontsVariant';
import {textSize} from '../../../Utils/textSize';
import {BlankSpace} from '../../Components/BlankSpace';
import {InputField, InputVariant} from '../../Components/InputField';
import {produce} from 'immer';
import {Button, ButtonVariant} from '../../Components/Button';
import {useTranslate} from '../../../i18n/useTranslate';
import {lngKey} from '../../../i18n/lngKey';

const Help = () => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {translate} = useTranslate();
  const {getSize} = useSize();

  const [showHelp, setShowHelp] = useState<{
    help: string;
  }>({
    help: '',
  });

  return (
    <Background isFullWidthEnabled={true}>
      <CommonHeader title={'Help'} isBack={true} />

      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={hp(5)}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View
            style={{
              flex: 1,
              justifyContent: 'space-between',
              paddingHorizontal: wp(5),
              alignSelf: 'center',
            }}>
            <View>
              <BlankSpace height={hp(7)} />
              <CustomText
                text={translate(lngKey.Ifyouareexperiencinganyissues)}
                fontFamily={FontsVariant.FigtreeRegular}
                fontSize={textSize.small_3x}
                color={Colors.secondary_004}
                style={{textAlign: 'center'}}
              />
              <BlankSpace height={hp(3)} />
              <InputField
                inputTextFont={FontsVariant.FigtreeRegular}
                inputTextSize={textSize.small_2xl}
                variant={InputVariant.SECONDARY}
                placeHolder={translate(lngKey.Enteryourtitlehere)}
                keyboardType="default"
                label={translate(lngKey.Title)}
                multiline={true}
                leftIcon={true}
                onChangeText={txt =>
                  setShowHelp(
                    produce(draft => {
                      draft.help = txt;
                    }),
                  )
                }
              />
              <BlankSpace height={hp(2.5)} />
              <InputField
                height={hp(16)}
                inputTextSize={textSize.small_3x}
                variant={InputVariant.SECONDARY}
                label={translate(lngKey.Explaintheproblem)}
                placeHolder={translate(lngKey.Typeyourqueryhere)}
                keyboardType="default"
                multiline={true}
                textAlignVertical="top"
                style={{paddingVertical: wp(4)}}
                borderRadius={wp(2.5)}
                onChangeText={txt =>
                  setShowHelp(
                    produce(draft => {
                      draft.help = txt;
                    }),
                  )
                }
              />
            </View>

            {/* Footer Section */}
            <View style={{alignItems: 'center', paddingBottom: hp(3)}}>
              <Button
                titleSize={getSize(SizeType.small_4x)}
                height={hp(6.9)}
                width={wp(90)}
                title={translate(lngKey.Submit)}
                onPress={() => console.log('testing')}
                variant={ButtonVariant.defaultBackground}
              />
              <BlankSpace height={hp(2)} />
              <CustomText
                text={translate(lngKey.Youcancontactusonhisnumber)}
                fontFamily={FontsVariant.FigtreeRegular}
                fontSize={textSize.small_2xl}
                color={Colors.secondary_003}
              />
              <BlankSpace height={hp(1.5)} />
              <CustomText
                text={'5485421365'}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={textSize.small_4x}
                color={Colors.default_001}
                style={{textAlign: 'center'}}
              />
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </Background>
  );
};

export default Help;

import {
  StyleSheet,
  View,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  Alert,
  ScrollView,
} from 'react-native';
import React, { useState } from 'react';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { SizeType, useSize } from '../../../Utils/useSize';
import CommonHeader from '../../Components/CommonHeader';
import Background from '../../Components/Background';
import { CustomText } from '../../Components/CustomText';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { textSize } from '../../../Utils/textSize';
import { BlankSpace } from '../../Components/BlankSpace';
import { InputField, InputVariant } from '../../Components/InputField';
import { produce } from 'immer';
import { Button, ButtonVariant } from '../../Components/Button';
import { useTranslate } from '../../../i18n/useTranslate';
import { lngKey } from '../../../i18n/lngKey';
import { useHelpSupport } from '../../../Utils/apiCommonMethods';
import { useAppSelector } from '../../../Adapter/Redux/Store/useAppSelector';
import { ToastMessage } from '../../../Adapter/Alert/ToastMessage';

const Help = () => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { translate } = useTranslate();
  const { getSize } = useSize();

  const [showHelp, setShowHelp] = useState<{
    title: string;
    titleError: boolean;
    help: string;
    helpError: boolean;
  }>({
    title: '',
    titleError: false,
    help: '',
    helpError: false
  });

  const accessToken = useAppSelector((state) => state.AuthSlice.TOKEN);
  const { submitHelpSupport, isSubmittingSupport } = useHelpSupport(accessToken);

  // Function to clear input fields
  const clearInputFields = () => {
    setShowHelp({
      title: '',
      titleError: false,
      help: '',
      helpError: false
    });
  };

  const handleSubmit = async () => {
    let errorCount = 0;

    if (showHelp.title.trim().length === 0) {
      errorCount++;
      setShowHelp(
        produce(draft => {
          draft.titleError = true;
        }),
      )
    }

    if (showHelp.help.trim().length === 0) {
      errorCount++;
      setShowHelp(
        produce(draft => {
          draft.helpError = true;
        }),
      )
    }

    if (errorCount === 0) {
      try {
        await submitHelpSupport({
          subject: showHelp.title,
          description: showHelp.help
        });

        // Show success toast
        ToastMessage.TOAST_SHORT_CENTER(translate(lngKey.SuccessfullySubmittedHelp))
        // Clear input fields
        clearInputFields();

      } catch (error) {
        // Show error toast
      }
    }
  }

  return (
    <Background isFullWidthEnabled={true} isFullHeightEnabled>
      <CommonHeader title={'Help'} isBack={true} />

      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View
          style={{
            flex: 1,
            paddingHorizontal: wp(5),
            alignSelf: 'center',
          }}>
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ flexGrow: 1, paddingBottom: hp(2) }}
            keyboardShouldPersistTaps="handled"
            bounces={false}
            showsVerticalScrollIndicator={false}
          >
            <View>
              <BlankSpace height={hp(7)} />
              <CustomText
                text={translate(lngKey.Ifyouareexperiencinganyissues)}
                fontFamily={FontsVariant.FigtreeRegular}
                fontSize={textSize.small_3x}
                color={Colors.secondary_004}
                style={{ textAlign: 'center' }}
              />
              <BlankSpace height={hp(3)} />
              <View style={{ marginLeft: wp(2) }}>
                <InputField
                  width={wp(88)}
                  inputTextFont={FontsVariant.FigtreeRegular}
                  inputTextSize={textSize.small_2xl}
                  variant={InputVariant.SECONDARY}
                  placeHolder={translate(lngKey.Enteryourtitlehere)}
                  keyboardType="default"
                  label={translate(lngKey.Title)}
                  multiline={true}
                  leftIcon={true}
                  value={showHelp.title} // Add value prop
                  onChangeText={txt =>
                    setShowHelp(
                      produce(draft => {
                        draft.title = txt;
                        draft.titleError = false;
                      }),
                    )
                  }
                />
              </View>
              {showHelp.titleError && <CustomText
                text={translate(lngKey.PleaseEnterTitle)}
                fontSize={textSize.small_4x}
                fontFamily={FontsVariant.FigtreeLight}
                style={{ color: Colors.secondary_055 }}
              />}
              <BlankSpace height={hp(2.5)} />
              <View style={{ marginLeft: wp(2) }}>
                <InputField
                  width={wp(88)}
                  height={hp(16)}
                  inputTextSize={textSize.small_3x}
                  variant={InputVariant.SECONDARY}
                  label={translate(lngKey.Explaintheproblem)}
                  placeHolder={translate(lngKey.Typeyourqueryhere)}
                  keyboardType="default"
                  multiline={true}
                  textAlignVertical="top"
                  style={{ paddingVertical: wp(4) }}
                  borderRadius={wp(2.5)}
                  value={showHelp.help} // Add value prop
                  onChangeText={txt =>
                    setShowHelp(
                      produce(draft => {
                        draft.help = txt;
                        draft.helpError = false;
                      }),
                    )
                  }
                />
              </View>
              {showHelp.helpError && <CustomText
                text={translate(lngKey.PleaseExplainYourProblem)}
                fontSize={textSize.small_4x}
                fontFamily={FontsVariant.FigtreeLight}
                style={{ color: Colors.secondary_055 }}
              />}
            </View>
          </ScrollView>

          {/* Footer Section */}
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={hp(5)}
          >
            <View style={{ alignItems: 'center', paddingBottom: hp(3) }}>
              <Button
                titleSize={getSize(SizeType.small_4x)}
                height={hp(6.9)}
                width={wp(90)}
                title={translate(lngKey.Submit)}
                onPress={() => handleSubmit()}
                variant={ButtonVariant.defaultBackground}
                isButtonLoading={isSubmittingSupport}
                loaderColor={Colors.secondary_001}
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
                style={{ textAlign: 'center' }}
              />
            </View>
          </KeyboardAvoidingView>
        </View>
      </TouchableWithoutFeedback>
    </Background>
  );
};

export default Help;

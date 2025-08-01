import {
  Platform,
  StyleSheet,
  Text,
  View,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
} from 'react-native';
import React, {useState} from 'react';
import {useResponsive} from '../../../../Controller/Styles/useResponsive';
import {useColor} from '../../../../Model/Color/useColor';
import {SizeType, useSize} from '../../../../Utils/useSize';
import CommonHeader from '../../../Components/CommonHeader';
import {InputField, InputVariant} from '../../../Components/InputField';
import {textSize} from '../../../../Utils/textSize';
import {produce} from 'immer';
import {BlankSpace} from '../../../Components/BlankSpace';
import {Button, ButtonVariant} from '../../../Components/Button';
import {FontsVariant} from '../../../../Utils/fontsVariant';
import {useMutation} from '@tanstack/react-query';
import {END_POINTS} from '../../../../Utils/constants';
import {apiServices} from '../../../../Adapter/Axios/axiosService';
import {ToastMessage} from '../../../../Adapter/Alert/ToastMessage';
import {useNavigation} from '@react-navigation/native';
import {errorTypes, NavigationProp} from '../../../../Types/types';
import {ErrorMethods} from '../../../../Utils/ErrorHandler';
import {useAppSelector} from '../../../../Adapter/Redux/Store/useAppSelector';
import {addNoteInAppointmentDetails} from '../../../../Model/Appointment/appointmentSlice';
import {useAppDispatch} from '../../../../Adapter/Redux/Store/useAppDispatch';
import {useTranslate} from '../../../../i18n/useTranslate';
import {lngKey} from '../../../../i18n/lngKey';

const WrittenNote = () => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();
  const {translate} = useTranslate();
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();

  const accessToken = useAppSelector(state => state.AuthSlice.TOKEN);
  const appointmentDetails = useAppSelector(
    state => state.AppointmentSlice.APPOINTMENT_DETAILS,
  );

  const {care_plan, schedule} = appointmentDetails;

  const [writtenNotes, setShowWrittenNotes] = useState<{
    note: string;
    title: string;
  }>({
    note: '',
    title: '',
  });

  // Function to dismiss keyboard
  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  const validateTheNote = (data: {note: string; title: string}): boolean => {
    if (data?.note == '' && data?.title == '') {
      ToastMessage.TOAST_LONG_BOTTOM(translate(lngKey.Pleaseaddthenote));
      return false;
    }

    if (data?.note == '') {
      ToastMessage.TOAST_LONG_BOTTOM(translate(lngKey.Pleaseaddthenote));
      return false;
    }
    if (data?.title == '') {
      ToastMessage.TOAST_LONG_BOTTOM(translate(lngKey.Pleaseaddthetitle));
      return false;
    }

    return true;
  };

  const {mutate, isPending} = useMutation({
    mutationKey: [END_POINTS.SAVE_NOTE],
    mutationFn: async ({
      body,
    }: {
      body: {
        title: string;
        voice_note_url?: string;
        voice_note_text?: string;
        schedule_id: string;
      };
    }): Promise<any> => {
      return await apiServices.postCall(
        END_POINTS.SAVE_NOTE,
        body,
        {},
        {
          Authorization: `Bearer ${accessToken}`,
        },
      );
    },
    onSuccess: (data: any) => {
      ToastMessage.TOAST_LONG_BOTTOM(data?.message);
      dispatch(addNoteInAppointmentDetails(data?.data));
      navigation.goBack();
    },
    onError: (error: errorTypes) => {
      ErrorMethods.errorHandler(error);
    },
  });

  const handleSubmit = () => {
    // Dismiss keyboard first
    dismissKeyboard();

    // Then validate and submit after a small delay to ensure keyboard is dismissed
    setTimeout(() => {
      if (validateTheNote(writtenNotes)) {
        mutate({
          body: {
            title: writtenNotes?.title,
            voice_note_text: writtenNotes?.note,
            schedule_id: schedule?.id,
          },
        });
      }
    }, 100);
  };

  const renderHeader = () => {
    return (
      <>
        {Platform.OS == 'ios' && <BlankSpace height={hp(3)} />}
        <CommonHeader title={translate(lngKey.WrittenNote)} isBack={true} />
      </>
    );
  };

  const renderInputField = () => {
    return (
      <View style={{paddingHorizontal: wp(5.5)}}>
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={translate(lngKey.Entertitle)}
          keyboardType="default"
          label={translate(lngKey.Title)}
          leftIcon={false}
          // leftImage={images.user}
          // onBlur={handleBlur('first_name')}
          value={writtenNotes.title}
          // error={errors.first_name}
          // isEnableError={!!(errors.first_name && touched.first_name)}
          onChangeText={txt => {
            setShowWrittenNotes(
              produce(draft => {
                draft.title = txt;
              }),
            );
          }}
          style={{paddingVertical: wp(2)}}
          borderRadius={wp(2.5)}
        />

        <BlankSpace height={hp(2)} />
        <InputField
          value={writtenNotes.note}
          height={hp(25)}
          inputTextSize={textSize.small_3x}
          variant={InputVariant.SECONDARY}
          label={translate(lngKey.WriteaNote)}
          placeHolder={translate(lngKey.Writeyournotes)}
          keyboardType="default"
          multiline={true}
          textAlignVertical="top"
          style={{paddingVertical: wp(4)}}
          borderRadius={wp(2.5)}
          onChangeText={txt =>
            setShowWrittenNotes(
              produce(draft => {
                draft.note = txt;
              }),
            )
          }
        />
      </View>
    );
  };

  const renderButton = () => {
    return (
      <View
        style={{
          paddingHorizontal: wp(5),
          paddingBottom: wp(5),
          paddingTop: wp(3),
        }}>
        <Button
          isButtonDisabled={isPending}
          isButtonLoading={isPending}
          titleSize={getSize(SizeType.small_4x)}
          height={hp(6.9)}
          width={wp(90)}
          title={translate(lngKey.Submit)}
          onPress={handleSubmit}
          variant={ButtonVariant.defaultBackground}
        />
      </View>
    );
  };

  return (
    <View style={{flex: 1, backgroundColor: Colors.secondary_001}}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{flex: 1}}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}>
        <TouchableWithoutFeedback onPress={dismissKeyboard}>
          <View style={{flex: 1}}>
            {renderHeader()}
            <BlankSpace height={hp(2)} />

            <ScrollView
              contentContainerStyle={{flexGrow: 1}}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}>
              {renderInputField()}

              {/* Spacer to push button down */}
              <BlankSpace height={hp(5)} />
              {renderButton()}
            </ScrollView>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </View>
  );
};

export default WrittenNote;

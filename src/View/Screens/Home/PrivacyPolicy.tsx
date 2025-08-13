import {StyleSheet, ScrollView, TextStyle, Platform} from 'react-native';
import React, {useEffect, useState} from 'react';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {useColor} from '../../../Model/Color/useColor';
import Background from '../../Components/Background';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {ScreenParamList, Screens} from '../../../Adapter/Navigation/screenTypes';
import CommonHeader from '../../Components/CommonHeader';
import {BlankSpace} from '../../Components/BlankSpace';
import {useTranslate} from '../../../i18n/useTranslate';
import {lngKey} from '../../../i18n/lngKey';
import HTMLView from 'react-native-htmlview';
import {useMutation} from '@tanstack/react-query';
import {apiServices} from '../../../Adapter/Axios/axiosService';
import {END_POINTS} from '../../../Utils/constants';
import {colorLog} from '../../../Utils/colorLog';
import {errorTypes} from '../../../Types/types';
import PolicyContentSkeleton from '../../../Model/Skeleton/PolicyContentSkeleton';

type Props = NativeStackScreenProps<ScreenParamList, Screens.PrivacyPolicy>;
const PrivacyPolicy = ({navigation}: Props): JSX.Element => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {translate} = useTranslate();

  const [htmlContent, setHtmlContent] = useState('');
  const [showSkeleton, setShowSkeleton] = useState(true);

  const {
    mutate: fetchPrivacyPolicy,
    isPending: isFetchingPrivacyPolicy,
  } = useMutation({
    mutationKey: [END_POINTS.PRIVACY_POLICY],
    mutationFn: async (): Promise<any> => {
      return await apiServices.getCall(END_POINTS.PRIVACY_POLICY, {}, {});
    },
    onSuccess: (data: any) => {
      colorLog.green(data?.data);
      const {title, id, content} = data?.data;
      setHtmlContent(content);
      setShowSkeleton(false);
    },
    onError: (error: errorTypes) => {
      console.error('Privacy policy fetch failed', error);
      setShowSkeleton(false);
    },
  });

  useEffect(() => {
    setShowSkeleton(true);
    const timer = setTimeout(() => setShowSkeleton(false), 500);
    fetchPrivacyPolicy();
    return () => clearTimeout(timer);
  }, []);

  const renderHeader = () => {
    return (
      <CommonHeader title={translate(lngKey.PrivacyPolicy)} isBack={true} />
    );
  };

  const renderBody = () => {
    const isEmptyHtml = !htmlContent || htmlContent.trim().length === 0;
    return (
      <>
        {showSkeleton || isEmptyHtml || isFetchingPrivacyPolicy ? (
          <ScrollView
            contentContainerStyle={{paddingHorizontal: wp(4), paddingBottom: hp(4)}}
            showsVerticalScrollIndicator={false}
          >
            <PolicyContentSkeleton />
          </ScrollView>
        ) : (
          <ScrollView
            contentContainerStyle={{paddingHorizontal: wp(4), paddingBottom: hp(4)}}
            showsVerticalScrollIndicator={false}
          >
            <HTMLView value={htmlContent} stylesheet={htmlStyles} />
          </ScrollView>
        )}
      </>
    );
  };

  return (
    <Background isFullWidthEnabled={true} isFullHeightEnabled>
      {renderHeader()}
      <BlankSpace height={hp(6)} />
      {renderBody()}
    </Background>
  );
};

export default PrivacyPolicy;

const boldStyle: TextStyle = {fontWeight: 'bold', color: '#000000'};
const italicStyle: TextStyle = {fontStyle: 'italic', color: '#000000'};
const underlineStyle: TextStyle = {textDecorationLine: 'underline', color: '#000000'};
const strikethroughStyle: TextStyle = {textDecorationLine: 'line-through', color: '#000000'};
const codeStyle: TextStyle = {
  fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  color: '#000000',
};

const htmlStyles = StyleSheet.create({
  b: boldStyle,
  strong: boldStyle,
  i: italicStyle,
  em: italicStyle,
  u: underlineStyle,
  s: strikethroughStyle,
  strike: strikethroughStyle,
  pre: codeStyle,
  code: codeStyle,
  a: {
    fontWeight: 'bold',
    color: '#007AFF',
  },
  h1: {fontWeight: 'bold', fontSize: 36, color: '#000000'},
  h2: {fontWeight: 'bold', fontSize: 30, color: '#000000'},
  h3: {fontWeight: 'bold', fontSize: 24, color: '#000000'},
  h4: {fontWeight: 'bold', fontSize: 18, color: '#000000'},
  h5: {fontWeight: 'bold', fontSize: 14, color: '#000000'},
  h6: {fontWeight: 'bold', fontSize: 12, color: '#000000'},
  p: {color: '#000000', textAlign: 'auto'},
});

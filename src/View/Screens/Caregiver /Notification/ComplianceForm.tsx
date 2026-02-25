import { ScrollView, StyleSheet, Text, View, Image } from 'react-native';
import React, { useCallback, useEffect, useState } from 'react';

import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { useResponsive } from '../../../../Controller/Styles/useResponsive';
import { useColor } from '../../../../Model/Color/useColor';
import { SizeType, useSize } from '../../../../Utils/useSize';
import { CustomText } from '../../../Components/CustomText';
import { FontsVariant } from '../../../../Utils/fontsVariant';
import { textSize } from '../../../../Utils/textSize';
import { BlankSpace } from '../../../Components/BlankSpace';
import { Button, ButtonVariant } from '../../../Components/Button';
import { CustomImage } from '../../../Components/CustomImage';
import { images } from '../../../../Utils/ImagePath';
import SignatureModal from '../../../Components/SignatureModal';
import CalendarView from '../../../Components/CalenderView';
import Checkbox from '../../../Components/Checkbox';
import SignatureComp from '../../../Components/SignatureComp';
import { permission } from '../../../../Utils/Permissions';
import { launchImageLibrary } from 'react-native-image-picker';
import { useAppSelector } from '../../../../Adapter/Redux/Store/useAppSelector';
import { UserType } from '../../../../Types/AuthTypes';
import { useComplainsListGet } from '../../../../Utils/apiComplainsForm';
import { ComplainceFormResp } from '../../../../Types/ComplainsFormType';
import { CustomPaginatedFlatList } from '../../../Components/CustomPaginatedFlatList';
import { CapitalTheFastLetter } from '../../../../Utils/utilsMethods';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../../../Types/types';
import { useAppDispatch } from '../../../../Adapter/Redux/Store/useAppDispatch';
import { Screens } from '../../../../Adapter/Navigation/screenTypes';
import { setTheFormDetails } from '../../../../Model/Notification/notificationSlice';
import ComplianceFormSkeleton from '../../../../Model/Skeleton/ComplianceFormSkeleton';
import { useTranslate } from '../../../../i18n/useTranslate';
import { lngKey } from '../../../../i18n/lngKey';
import { WWAnimatedView } from '../../../Components/atoms';

const ComplianceForm = () => {
  const { wp, hp } = useResponsive();

  const Colors = useColor();
  const { translate } = useTranslate();
  const { getSize } = useSize();
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();

  const token = useAppSelector(state => state.AuthSlice.TOKEN);
  const userDetails: UserType = useAppSelector(state => state.AuthSlice.USER);
  const complianceFormResp: ComplainceFormResp = useAppSelector(
    state => state.NotificationSlice.COMPLIANCE_FORM_LIST,
  );
  const { form_submission, pagination } = complianceFormResp;
  const { fetchComplainsList, isFetchingComplainsList, currentPage } =
    useComplainsListGet(token, userDetails?.id);

  const [isRefreshing, setIsRefreshing] = React.useState(false);

  // Initial fetch on mount
  React.useEffect(() => {
    fetchComplainsList({ page: 1, limit: 10 });
  }, []);

  // Set isFirstLoad to false after first fetch completes

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchComplainsList({ page: 1, limit: 10 });
  };

  React.useEffect(() => {
    if (!isFetchingComplainsList && isRefreshing) {
      setIsRefreshing(false);
    }
  }, [isFetchingComplainsList, isRefreshing]);

  const handleLoadMore = () => {
    if (isFetchingComplainsList) return;
    if (currentPage && currentPage < pagination.total_pages) {
      fetchComplainsList({ page: currentPage + 1, limit: 10 });
    }
  };

  // Card renderer for each item
  const renderHomeHealthService = ({ item, index }: { item: any, index: number }) => {
    return (
      <WWAnimatedView key={`compliance-${item?.form_filled_data_id || index}`} type="slideScale" duration={200} delay={index * 50}>
        <View
          style={{
            borderRadius: wp(5),
            height: wp(71),
            width: wp(90),
            backgroundColor: '#F4EEFD',
            borderWidth: wp(0.1),
            borderColor: Colors.default_001,
            marginBottom: hp(2),
          }}>
          <CustomText
            text={item?.form_title || translate(lngKey.Homehealthservicesofcare)}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={textSize.small_5x}
            color={Colors.secondary_006}
            style={{ marginTop: hp(1.5), paddingHorizontal: wp(5) }}
          />
          <BlankSpace height={hp(2)} />
          <View
            style={{
              width: wp(80),
              borderRadius: wp(5),
              height: wp(40),
              marginLeft: wp(5),
              backgroundColor: '#E9E5F3',
            }}>
            <View
              style={{
                paddingHorizontal: wp(5),
                marginTop: hp(2),
                flexDirection: 'row',
              }}>
              <CustomText
                text={translate(lngKey.Contact)}
                fontFamily={FontsVariant.FigtreeRegular}
                fontSize={textSize.small_4x}
                color={Colors.secondary_003}
              />
              <BlankSpace width={wp(2)} />
              <CustomText
                text={item?.contact || translate(lngKey.NA)}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={textSize.small_4x}
                color={Colors.secondary_003}
              />
            </View>

            <View
              style={{
                paddingHorizontal: wp(5),
                marginTop: hp(2),
                flexDirection: 'row',
              }}>
              <CustomText
                text={translate(lngKey.Address)}
                fontFamily={FontsVariant.FigtreeRegular}
                fontSize={textSize.small_4x}
                color={Colors.secondary_003}
              />
              <BlankSpace width={wp(2)} />
              <CustomText
                text={item?.address || '...'}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={textSize.small_4x}
                color={Colors.secondary_003}
                style={{ width: '80%' }}
              />
            </View>
            <View
              style={{
                paddingHorizontal: wp(5),
                marginTop: hp(2),
                flexDirection: 'row',
              }}>
              <CustomText
                text={translate(lngKey.AcceptAgrement)}
                fontFamily={FontsVariant.FigtreeRegular}
                fontSize={textSize.small_4x}
                color={Colors.secondary_003}
              />
              <BlankSpace width={wp(2)} />
              <CustomText
                text={CapitalTheFastLetter(item?.is_agreed) || 'False'}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={textSize.small_4x}
                color={Colors.secondary_003}
              />
            </View>
          </View>
          <BlankSpace height={hp(1.5)} />
          <View style={{ alignSelf: 'center' }}>
            <Button
              titleSize={getSize(SizeType.small_4x)}
              height={hp(5.5)}
              width={wp(85)}
              title={translate(lngKey.View)}
              onPress={() => {
                dispatch(setTheFormDetails(item));
                navigation.navigate(Screens.ComplianceFormDetails);
              }}
              variant={ButtonVariant.defaultBackground}
              isButtonDisabled={false}
            />
          </View>
        </View>
      </WWAnimatedView>
    );
  };

  return (
    <View style={{ flexGrow: 1, alignItems: 'center' }}>
      {isFetchingComplainsList && (!form_submission || form_submission?.length === 0) ? <ComplianceFormSkeleton /> :
        <CustomPaginatedFlatList
          data={
            (form_submission || []).filter(
              (item: any) =>
                item?.is_agreed !== true
            )
          }
          renderItem={renderHomeHealthService}
          keyExtractor={(item, index) => item?.form_filled_data_id?.toString?.() || index.toString()}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
          onEndReached={handleLoadMore}
          isPaginating={isFetchingComplainsList && (pagination?.page ?? 1) > 1}
          isLoading={isFetchingComplainsList && form_submission.length === 0}
          contentContainerStyle={{ paddingVertical: 20, alignItems: 'center' }}
        />
      }
    </View>
  );
};

export default ComplianceForm;

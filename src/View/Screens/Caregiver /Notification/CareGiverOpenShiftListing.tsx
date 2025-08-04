import {FlatList, StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {useResponsive} from '../../../../Controller/Styles/useResponsive';
import {useColor} from '../../../../Model/Color/useColor';
import {useSize} from '../../../../Utils/useSize';
import CareGiverOpenShiftComp from '../../../Components/CareGiverOpenShiftComp';
import CommonHeader from '../../../Components/CommonHeader';
import {BlankSpace} from '../../../Components/BlankSpace';
import {useTranslate} from '../../../../i18n/useTranslate';
import {lngKey} from '../../../../i18n/lngKey';

const CareGiverOpenShiftListing = () => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {translate} = useTranslate();
  const {getSize} = useSize();
  const styles = StyleSheet.create({});

  const renderHeader = () => {
    return (
      <>
        <CommonHeader title={translate(lngKey.OpenShift)} isBack={true} />
      </>
    );
  };

  const renderList = () => {
    return (
      <View style={{paddingHorizontal: wp(5)}}>
        <FlatList
          showsVerticalScrollIndicator={false}
          data={[1, 2, 3, 4, 5, 6, 7]}
          renderItem={({item}) => (
            <>
              <CareGiverOpenShiftComp cardWidth={wp(90)} />
              <BlankSpace height={hp(1.5)} />
            </>
          )}
        />
      </View>
    );
  };
  return (
    <View>
      {renderHeader()}
      <BlankSpace height={hp(6)} />
      {renderList()}
    </View>
  );
};

export default CareGiverOpenShiftListing;

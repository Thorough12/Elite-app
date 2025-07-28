import { StyleSheet, View } from 'react-native';
import React, { PropsWithChildren, useState } from 'react';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { useSize } from '../../../Utils/useSize';
import { BlankSpace } from '../../Components/BlankSpace';
import { useNavigation } from '@react-navigation/native';
import OngoingComp from '../../Components/OngoingComp';

type OngoingType = {
  islocation?: boolean;
  onCancel?: (item: any) => void;
  onReschedule?: (item: any) => void;
};

const Ongoing: React.FC<PropsWithChildren<OngoingType>> = ({ islocation, onCancel, onReschedule }) => {
  const navigation = useNavigation();
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { getSize } = useSize();
  const [showDetails, setShowDetails] = useState<boolean>(false);

  //   useLayoutEffect(() => {
  //     navigation.getParent()?.setOptions({
  //       tabBarStyle: {display: showDetails ? 'none' : 'flex'},
  //     });
  //   }, [showDetails]);
  const styles = StyleSheet.create({});

  const renderCard = () => {
    return (
      <>
        <OngoingComp
          islocation={islocation}
          onCancel={(item: any) => onCancel && onCancel(item)}
          onReschedule={(item: any) => onReschedule && onReschedule(item)}
        />
      </>
    );
  };

  return (
    <View>
      <BlankSpace height={hp(2)} />
      {renderCard()}
    </View>
  );
};

export default Ongoing;

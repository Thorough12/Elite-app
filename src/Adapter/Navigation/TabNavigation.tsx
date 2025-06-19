import {
  Image,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  StatusBar,
} from 'react-native';
import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {useResponsive} from '../../Controller/Styles/useResponsive';
import {Screens} from './screenTypes';
import {images} from '../../Utils/ImagePath';
import {useColor} from '../../Model/Color/useColor';

import {FontsVariant} from '../../Utils/fontsVariant';
import Dashboard from '../../View/Screens/Home/Dashboard';
import History from '../../View/Screens/Home/History';
import Emergency from '../../View/Screens/Home/Emergency';
import Settings from '../../View/Screens/Home/Settings';
import Assesment from '../../View/Screens/Home/Assesment';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

const Bottom = createBottomTabNavigator();

// Custom TabBar component
const CustomTabBar = ({state, descriptors, navigation}: any) => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();

  return (
    <View
      style={[
        styles.tabBar,
        {backgroundColor: Colors.secondary_001, height: hp(8)},
      ]}>
      {state.routes.map((route: any, index: number) => {
        const {options} = descriptors[route.key];
        const label = options.tabBarLabel || route.name;
        const isFocused = state.index === index;

        const icons: any = {
          [Screens.Dashboard]: isFocused
            ? images.activeHome
            : images.inactiveHome,
          // [Screens.History]: isFocused
          //   ? images.activeHistory
          //   : images.inactiveHistory,
          [Screens.Emergency]: isFocused
            ? images.activeEmergency
            : images.inactiveEmergency,
          // [Screens.Assesment]: isFocused
          //   ? images.activeassesment
          //   : images.inactiveassesment,
          [Screens.Settings]: isFocused
            ? images.activeSetting
            : images.inactiveSetting,
        };

        const source = icons[route.name];

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            style={styles.tabItem}>
            {/* Indicator above the icon */}
            <View style={styles.indicatorContainer}>
              {isFocused && <View style={[styles.indicator, {}]} />}
            </View>
            {/* Icon */}
            <Image
              source={source}
              style={{
                width: 24 * wp(0.25), // Adjusted for responsiveness
                height: 24 * wp(0.25),

                resizeMode: 'contain',
                alignSelf: 'center',
              }}
            />
            {/* Label */}
            <Text
              style={[
                styles.label,
                {
                  color: isFocused ? Colors.default_001 : Colors.secondary_004,
                },
              ]}>
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    width: '100%',
    paddingBottom: 11,

    // borderTopWidth: 1,
    elevation: 0,
    justifyContent: 'space-around',
    alignItems: 'center',
    // height: '2100%',
    // backgroundColor: 'red',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    // backgroundColor: 'red',
    borderTopWidth: 0.3,
    height: 60,
    // elevation:0.1,
    // elevation:2,
    borderTopColor: '#E3E3E3',
  },
  indicatorContainer: {
    height: Platform.OS === 'ios' ? 4 : 4,
    width: 30,
    marginBottom: 1,
  },
  indicator: {
    height: 3,
    borderRadius: 2,
    width: 50,
    alignSelf: 'center',
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    fontFamily: FontsVariant.FigtreeMedium,
    marginTop: 3,
    bottom: 2,
  },
});

const TabNavigation = () => {
  const Colors = useColor();
  
  return (
    <>
      <StatusBar
        backgroundColor={Colors.secondary_001}
        barStyle="dark-content"
      
      />

      <Bottom.Navigator
        tabBar={props => <CustomTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          tabBarHideOnKeyboard: true,
          tabBarShowLabel: true,
        
        }}>
        <Bottom.Screen name={Screens.Dashboard} component={Dashboard} />
        {/* <Bottom.Screen name={Screens.History} component={History} /> */}
        <Bottom.Screen name={Screens.Emergency} component={Emergency} />
        {/* <Bottom.Screen name={Screens.Assesment} component={Assesment} /> */}
        <Bottom.Screen name={Screens.Settings} component={Settings} />
      </Bottom.Navigator>
    </>
  );
};

export default TabNavigation;

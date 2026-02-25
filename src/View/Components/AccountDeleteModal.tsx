
import React, { JSX, useState } from 'react';
import { StyleSheet, View, Text, Modal } from 'react-native';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { useAppDispatch } from '../../Adapter/Redux/Store/useAppDispatch';
import { useAppSelector } from '../../Adapter/Redux/Store/useAppSelector';
import { NavigationProp } from '../../Types/types';
import { useTranslate } from '../../i18n/useTranslate';
import { lngKey } from '../../i18n/lngKey';
import { Button, ButtonVariant } from './Button';
import { logoutAuth, setShowAccountDelete } from '../../Model/Auth/authSlice';
import { AsyncStorageController } from '../../Adapter/AsyncStorage/AsyncStorageController';
import { logoutDashboard } from '../../Model/Client/dashboardSlice';
import { logoutAppointment } from '../../Model/Appointment/appointmentSlice';
import { Screens } from '../../Adapter/Navigation/screenTypes';
import { ToastMessage } from '../../Adapter/Alert/ToastMessage';
import { END_POINTS } from '../../Utils/constants';
import { apiServices } from '../../Adapter/Axios/axiosService';
import { getDeviceState } from '../../Utils/utilsMethods';

const styles = StyleSheet.create({
    modalContainer: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: 'white',
        borderRadius: 12,
        padding: 24,
        width: '100%',
        maxWidth: 340,
        alignItems: 'center',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 12,
    },
    modalMessage: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        marginBottom: 24,
        lineHeight: 22,
    },
});

export const AccountDeleteModal = (): JSX.Element => {
    const navigation = useNavigation<NavigationProp>();
    const dispatch = useAppDispatch();
    const { translate } = useTranslate();
    const isShowAccountDelete = useAppSelector(state => state.AuthSlice.isShowAccountDelete);
    const access_token = useAppSelector(state => state.AuthSlice.TOKEN);
    const refreshToken = useAppSelector(state => state.AuthSlice.REF_TOKEN);
    const [isLoading, setIsLoading] = useState(false);

    const handleReload = async () => {
        setIsLoading(true);
        try {
            await apiServices.postCall(
                END_POINTS.LOGOUT,
                {
                    refresh_token: refreshToken,
                    mobile_id: getDeviceState().device_id,
                },
                {},
                {
                    Authorization: `Bearer ${access_token}`,
                },
            );
        } catch (error) {
            console.log('AccountDeleteModal logout error:', error);
        } finally {
            setIsLoading(false);
            dispatch(setShowAccountDelete(false));
            await AsyncStorageController.CLEAR_ALL();
            dispatch(logoutAuth());
            dispatch(logoutDashboard());
            dispatch(logoutAppointment());

            navigation.dispatch(
                CommonActions.reset({
                    index: 0,
                    routes: [{ name: Screens.SignIn }],
                }),
            );
            ToastMessage.TOAST_SHORT_BOTTOM('Logout successfully');
        }
    };

    return (
        <Modal
            visible={isShowAccountDelete}
            transparent
            animationType="fade"
            statusBarTranslucent
        >
            <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                    <Text style={styles.modalTitle}>{translate(lngKey.AccountRemoved)}</Text>
                    <Text style={styles.modalMessage}>{translate(lngKey.AccountRemovedMessage)}</Text>
                    <Button
                        variant={ButtonVariant.defaultBackground}
                        title={translate(lngKey.Logout)}
                        onPress={handleReload}
                        width={'100%'}
                        titleSize={16}
                        isButtonLoading={isLoading}
                        isButtonDisabled={isLoading}
                    />
                </View>
            </View>
        </Modal>
    );
};

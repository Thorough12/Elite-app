import { showMessage } from 'react-native-flash-message';


type MessageData = {
  message: string;
  description?: string;
  animationDuration?: number;
};



export const successMsg = (data: MessageData) => {
    showMessage({
      message: data.message,
      type: 'success',
      animationDuration: data.animationDuration || 400,
      color: 'black',
      position: 'top',
      icon: 'success',
      statusBarHeight: 6,
      description: data.description,
      titleStyle: { color: '#FFFFFF' },
      textStyle: { color: '#FFFFFF' },
    });
}
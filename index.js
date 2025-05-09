/**
 * @format
 */
import './src/i18n/config';
import {AppRegistry} from 'react-native';
import App from './App';
import {name as appName} from './app.json';
import { LogBox } from 'react-native';


LogBox.ignoreAllLogs(true);
AppRegistry.registerComponent(appName, () => App);

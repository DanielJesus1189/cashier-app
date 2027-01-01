import { requireNativeComponent, type ViewProps } from 'react-native';

// React Native's public SafeAreaView only selects the native view on iOS.
export default requireNativeComponent<ViewProps>('RCTSafeAreaView');

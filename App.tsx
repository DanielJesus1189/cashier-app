import { StatusBar } from 'expo-status-bar';
import CashierScreen from './src/features/cashier/CashierScreen';

export default function App() {
  return (
    <>
      <StatusBar style="dark" />
      <CashierScreen />
    </>
  );
}

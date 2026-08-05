import { useAuth } from '@/context/AuthContext';
import { OtpScreen } from '@/screens/Auth/OtpScreen';
import { Redirect } from 'expo-router';

export default function OtpRoute() {
  return <OtpScreen />;
}


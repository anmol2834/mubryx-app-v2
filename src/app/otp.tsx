import { useAuth } from '@/context/AuthContext';
import { OtpScreen } from '@/screens/Auth/OtpScreen';
import { Redirect } from 'expo-router';

export default function OtpRoute() {
  const { user, isLoading } = useAuth();

  if (!isLoading && user) {
    return <Redirect href="/" />;
  }

  return <OtpScreen />;
}


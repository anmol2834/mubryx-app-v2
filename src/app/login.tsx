import { useAuth } from '@/context/AuthContext';
import { LoginScreen } from '@/screens/Auth/LoginScreen';
import { Redirect } from 'expo-router';

export default function LoginRoute() {
  const { user, isLoading } = useAuth();

  if (!isLoading && user) {
    return <Redirect href="/" />;
  }

  return <LoginScreen />;
}


import { redirect } from 'next/navigation';
import { isOwner } from '@/server/auth';
import LoginForm from './LoginForm';

export const metadata = { title: 'Log in' };

export default async function LoginPage() {
  if (await isOwner()) redirect('/');
  return <LoginForm />;
}

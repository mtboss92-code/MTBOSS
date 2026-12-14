import { redirect } from 'next/navigation';

export default async function SignupPage({ searchParams }) {
  const { redirect: destination } = await searchParams;
  redirect(typeof destination === 'string' ? `/login?redirect=${encodeURIComponent(destination)}` : '/login');
}

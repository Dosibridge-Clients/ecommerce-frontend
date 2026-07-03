import { auth } from '@/auth';
import { redirect } from 'next/navigation';

export default async function LoginSuccess() {
  const session = await auth();
  
  console.log("SESSION IN LOGIN SUCCESS:", JSON.stringify(session, null, 2));
  
  if (session?.user && (session.user as any).isStaff) {
    redirect('/dashboard/profile');
  } else {
    redirect('/profile');
  }
}

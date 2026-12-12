import { LoginForm, SignupForm } from '@/components';
import { Button } from '@/components/base';
import { CheckIcon } from 'lucide-react';
import { useState } from 'react';

export default function AuthenticationLayout() {
  const [isLogin, setIsLogin] = useState(true);

  const handleChangeForm = () => setIsLogin(!isLogin);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-muted/20 flex px-4 py-6">
      <div className="m-auto flex w-full flex-col items-center">
        <div className="mb-6 flex flex-col items-center gap-4">
          <div className="size-14 bg-[#e05a4b] rounded-2xl flex items-center justify-center shadow-md">
            <CheckIcon className="text-white size-7" strokeWidth={3} />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-foreground">Welcome back</h1>
            <p className="text-muted-foreground mt-1 text-sm">Sign in to your Kronos account</p>
          </div>
        </div>
        {isLogin ? <LoginForm /> : <SignupForm handleRedirectToLogin={handleChangeForm} />}
        <p className="mt-6 text-sm text-muted-foreground">
          {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
          <Button
            variant="link"
            onClick={handleChangeForm}
            className="h-auto p-0 text-sm font-bold text-foreground"
          >
            {isLogin ? 'Sign up free' : 'Sign In'}
          </Button>
        </p>
      </div>
    </div>
  );
}

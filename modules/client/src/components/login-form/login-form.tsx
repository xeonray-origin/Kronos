import { authApi } from '@/api';
import { Button, Card, CardContent, Input } from '@/components/base';
import { authActions, useAppDispatch } from '@/store';
import { EyeIcon, EyeOffIcon } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const dispatch = useAppDispatch();
  let navigate = useNavigate();
  const handleSubmit = async () => {
    try {
      const response = await authApi.initateLogin({ email, password });
      if (response.token) {
        dispatch(authActions.setToken(response.token));
        navigate('/dashboard');
      }
    } catch (e) {}
  };

  return (
    <Card className="w-full max-w-md">
      <CardContent className="flex flex-col gap-4 pt-2 pb-2">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-foreground">Email address</label>
          <Input
            type="email"
            placeholder="alex@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-foreground">Password</label>
            <Button variant="link" className="h-auto p-0 text-sm font-normal">
              Forgot password?
            </Button>
          </div>
          <div className="relative">
            <Input
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pr-9"
            />
            <Button
              variant="ghost"
              size="icon-sm"
              type="button"
              aria-label="Toggle password visibility"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-1 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </Button>
          </div>
        </div>

        <Button
          className="w-full h-10 bg-foreground text-background hover:bg-foreground/85"
          type="button"
          onClick={handleSubmit}
        >
          Sign in
        </Button>
      </CardContent>
    </Card>
  );
}

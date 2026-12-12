import React, { useState } from 'react';
import { EyeIcon, EyeOffIcon } from 'lucide-react';
import { Button, Card, CardContent, Input } from '@/components/base';
import { authApi } from '@/api';
import { useNavigate } from 'react-router';

interface ISignUpFormProps {
  handleRedirectToLogin: () => void;
}

export function SignupForm(props: ISignUpFormProps) {
  const { handleRedirectToLogin } = props;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = async () => {
    try {
      const [firstName, ...rest] = name.trim().split(/\s+/);
      const lastName = rest.join(' ');
      const trimmedPhoneNumber = phoneNumber.trim();
      await authApi.initiateRegister({
        name: { firstName: firstName!, lastName },
        email,
        ...(trimmedPhoneNumber && { phoneNumber: trimmedPhoneNumber }),
        password,
        confirmPassword,
        role: 'user',
      });
      handleRedirectToLogin();
    } catch (e) {}
  };

  return (
    <Card className="w-full max-w-md">
      <CardContent className="flex flex-col gap-4 pt-2 pb-2">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-foreground">Full name</label>
          <Input
            type="text"
            placeholder="Alex Johnson"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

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
          <label className="text-sm font-medium text-foreground">Phone number (optional)</label>
          <Input
            type="tel"
            placeholder="+1 555 123 4567"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-foreground">Password</label>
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

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-foreground">Confirm password</label>
          <div className="relative">
            <Input
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="pr-9"
            />
            <Button
              variant="ghost"
              size="icon-sm"
              type="button"
              aria-label="Toggle confirm password visibility"
              onClick={() => setShowConfirmPassword((v) => !v)}
              className="absolute right-1 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showConfirmPassword ? <EyeOffIcon /> : <EyeIcon />}
            </Button>
          </div>
        </div>

        <Button
          className="w-full h-10 bg-foreground text-background hover:bg-foreground/85"
          type="button"
          onClick={handleSubmit}
        >
          Sign up
        </Button>
      </CardContent>
    </Card>
  );
}

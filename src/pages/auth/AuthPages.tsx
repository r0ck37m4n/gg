import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Button, Input, Label } from '../../components/ui/Primitives';

export const LoginPage: React.FC = () => {
  const { loginWithEmail, switchDemoRole, navigate } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginWithEmail(email, password);
    if (!res.ok) {
      setError(res.error || 'Unable to sign in.');
      return;
    }
    navigate('/dashboard');
  };

  return (
    <div className="max-w-[440px] mx-auto px-4 py-14">
      <div className="rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] p-7 sm:p-8">
        <h1 className="font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4]">
          Sign in to LogoStore
        </h1>
        <p className="mt-1.5 text-sm text-[#737373] dark:text-[#A3A3A3]">
          Access your purchased vector archives, licenses, and studio messages.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <Label htmlFor="login-email">Email Address</Label>
            <Input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="clara@nordiccraft.co"
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <Label htmlFor="login-password" className="mb-0">
                Password
              </Label>
              <button
                type="button"
                onClick={() => navigate('/auth/forgot-password')}
                className="text-xs text-[#737373] hover:text-[#171717] dark:hover:text-[#F5F5F4] cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <Input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          {error && <p className="text-xs text-[#DC2626]">{error}</p>}

          <Button type="submit" variant="primary" size="lg" className="w-full">
            Sign in
          </Button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#E5E5E5] dark:border-[#262624] space-y-2">
          <p className="text-xs text-[#737373]">Quick demo access:</p>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                switchDemoRole('buyer');
                navigate('/dashboard');
              }}
            >
              Buyer Account
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                switchDemoRole('admin');
                navigate('/admin');
              }}
            >
              Store Owner
            </Button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-[#737373]">
          New to LogoStore?{' '}
          <button
            type="button"
            onClick={() => navigate('/auth/register')}
            className="font-medium text-[#171717] dark:text-[#F5F5F4] hover:underline cursor-pointer"
          >
            Create an account
          </button>
        </p>
      </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const { registerAccount, navigate } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = registerAccount({ name, email, company, password });
    if (!res.ok) {
      setError(res.error || 'Could not create account.');
      return;
    }
    navigate('/dashboard');
  };

  return (
    <div className="max-w-[440px] mx-auto px-4 py-14">
      <div className="rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] p-7 sm:p-8">
        <h1 className="font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4]">
          Create Buyer Account
        </h1>
        <p className="mt-1.5 text-sm text-[#737373] dark:text-[#A3A3A3]">
          Save favorite marks, manage commercial licenses, and message the studio.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <Label htmlFor="reg-name">Full Name</Label>
            <Input
              id="reg-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Morgan"
            />
          </div>
          <div>
            <Label htmlFor="reg-email">Work Email</Label>
            <Input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@company.com"
            />
          </div>
          <div>
            <Label htmlFor="reg-company">Company (Optional)</Label>
            <Input
              id="reg-company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Morgan Ventures"
            />
          </div>
          <div>
            <Label htmlFor="reg-password">Password (min 6 characters)</Label>
            <Input
              id="reg-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          {error && <p className="text-xs text-[#DC2626]">{error}</p>}

          <Button type="submit" variant="primary" size="lg" className="w-full">
            Create Account
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-[#737373]">
          Already have an account?{' '}
          <button
            type="button"
            onClick={() => navigate('/auth/login')}
            className="font-medium text-[#171717] dark:text-[#F5F5F4] hover:underline cursor-pointer"
          >
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const { navigate } = useStore();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSent(true);
  };

  return (
    <div className="max-w-[440px] mx-auto px-4 py-14">
      <div className="rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] p-7 sm:p-8">
        <h1 className="font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4]">
          Reset your password
        </h1>
        <p className="mt-1.5 text-sm text-[#737373] dark:text-[#A3A3A3]">
          Enter your account email and we will send a password recovery link.
        </p>

        {sent ? (
          <div className="mt-6 space-y-4">
            <div className="p-4 rounded-lg bg-[#F8F8F7] dark:bg-[#1E1E1C] border border-[#E5E5E5] dark:border-[#262624] flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
              <p className="text-xs text-[#171717] dark:text-[#F5F5F4] leading-relaxed">
                Recovery link queued for <strong>{email}</strong> (Resend integration boundary).
              </p>
            </div>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => navigate('/auth/reset-password')}
            >
              Preview Reset Password Screen
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <Label htmlFor="forgot-email">Email Address</Label>
              <Input
                id="forgot-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="clara@nordiccraft.co"
              />
            </div>
            <Button type="submit" variant="primary" size="lg" className="w-full">
              Send Recovery Link
            </Button>
          </form>
        )}

        <p className="mt-6 text-center text-xs text-[#737373]">
          <button
            type="button"
            onClick={() => navigate('/auth/login')}
            className="hover:underline cursor-pointer"
          >
            Back to Sign in
          </button>
        </p>
      </div>
    </div>
  );
};

export const ResetPasswordPage: React.FC = () => {
  const { navigate, notify } = useStore();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6 || password !== confirm) {
      setError('Passwords must match and be at least 6 characters.');
      return;
    }
    notify('Password updated', 'You can now sign in with your new password.', 'success');
    navigate('/auth/login');
  };

  return (
    <div className="max-w-[440px] mx-auto px-4 py-14">
      <div className="rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] p-7 sm:p-8">
        <h1 className="font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4]">
          Choose New Password
        </h1>
        <p className="mt-1.5 text-sm text-[#737373] dark:text-[#A3A3A3]">
          Set a strong password for your LogoStore buyer account.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <Label htmlFor="new-pass">New Password</Label>
            <Input
              id="new-pass"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          <div>
            <Label htmlFor="confirm-pass">Confirm Password</Label>
            <Input
              id="confirm-pass"
              type="password"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          {error && <p className="text-xs text-[#DC2626]">{error}</p>}
          <Button type="submit" variant="primary" size="lg" className="w-full">
            Update Password
          </Button>
        </form>
      </div>
    </div>
  );
};

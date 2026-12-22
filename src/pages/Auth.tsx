import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { lovable } from '@/integrations/lovable';
import { safeDestination } from '@/lib/authDestination';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { processReferral } from '@/hooks/useReferral';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Eye, EyeOff, Globe } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useTranslation } from 'react-i18next';
import logoImg from '@/assets/logo.png';
import { usePagePresence } from '@/hooks/usePagePresence';

export default function Auth() {
  usePagePresence('auth');

  // Load GerenciarROI UTM script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://zwylxoajyyjflvvcwpvz.supabase.co/functions/v1/utms/latest.js';
    script.async = true;
    script.defer = true;
    script.setAttribute('data-gerenciaroi-prevent-xcod-sck', '');
    script.setAttribute('data-gerenciaroi-prevent-subids', '');
    document.body.appendChild(script);
    return () => { document.body.removeChild(script); };
  }, []);

  // Meta Pixels
  useEffect(() => {
    const script = document.createElement('script');
    script.innerHTML = `
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
      n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
      document,'script','https://connect.facebook.net/en_US/fbevents.js');
      fbq('init','26621257560825002');
      fbq('init','1641404680335617');
      fbq('init','1111316097827689');
      fbq('track','PageView');
    `;
    document.head.appendChild(script);

    // noscript fallback images
    const ns1 = document.createElement('img');
    ns1.height = 1; ns1.width = 1; ns1.style.display = 'none';
    ns1.src = 'https://www.facebook.com/tr?id=1641404680335617&ev=PageView&noscript=1';
    document.body.appendChild(ns1);

    const ns2 = document.createElement('img');
    ns2.height = 1; ns2.width = 1; ns2.style.display = 'none';
    ns2.src = 'https://www.facebook.com/tr?id=1111316097827689&ev=PageView&noscript=1';
    document.body.appendChild(ns2);

    return () => {
      document.head.removeChild(script);
      document.body.removeChild(ns1);
      document.body.removeChild(ns2);
    };
  }, []);

  // GerenciaROI - Rastreamento ao Vivo
  useEffect(() => {
    const uid = "0d6e183b-9b25-4bb6-a59c-187fd39f35fe";
    const sid = Math.random().toString(36).substr(2, 12) + Date.now().toString(36);
    const url = "https://zwylxoajyyjflvvcwpvz.supabase.co/functions/v1/track-visitor";
    const send = (action: string) => {
      const data = JSON.stringify({ user_id: uid, session_id: sid, page_url: location.href, action });
      if (navigator.sendBeacon) { navigator.sendBeacon(url, data); }
      else { fetch(url, { method: "POST", body: data, headers: { "Content-Type": "application/json" }, keepalive: true }); }
    };
    send("heartbeat");
    const interval = setInterval(() => send("heartbeat"), 15000);
    const handleUnload = () => send("leave");
    const handleVisibility = () => { if (document.hidden) send("leave"); else send("heartbeat"); };
    window.addEventListener("beforeunload", handleUnload);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      clearInterval(interval);
      window.removeEventListener("beforeunload", handleUnload);
      document.removeEventListener("visibilitychange", handleVisibility);
      send("leave");
    };
  }, []);
  const [params] = useSearchParams();
  const destination = safeDestination(params.get('next'));
  const [isLogin, setIsLogin] = useState(params.get('signup') !== '1');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { user, signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  useEffect(() => { if (user) navigate(destination, { replace: true }); }, [user, destination, navigate]);

  const handleGoogle = async () => {
    setLoading(true);
    sessionStorage.setItem('orbikut-auth-next', destination);
    try {
      const result = await lovable.auth.signInWithOAuth('google', { redirect_uri: `${window.location.origin}/auth/callback` });
      if (result.error) throw result.error;
      if (result.redirected) return;
    } catch (error) { toast.error(error instanceof Error ? error.message : t('auth.error')); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await signIn(email, password);
        if (error) throw error;
        toast.success(t('auth.loginSuccess'));
        navigate(destination);
      } else {
        const { error } = await signUp(email, password, '', '');
        if (error) throw error;
        // Process referral after successful signup
        const { data: { session: newSession } } = await supabase.auth.getSession();
        if (newSession?.user) {
          await processReferral(newSession.user.id);
        }
        if (newSession) { toast.success(t('auth.accountCreated')); navigate(destination); }
        else toast.success(t('deals.confirmEmail'));
      }
    } catch (error: any) {
      toast.error(error.message || t('auth.error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-start sm:items-center justify-center bg-background p-4 pt-8 sm:pt-4 overflow-y-auto relative">
      {/* Language selector */}
      <div className="absolute top-4 right-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
              <Globe className="w-5 h-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {[
              { code: 'pt', flag: '🇧🇷', label: 'Português' },
              { code: 'en', flag: '🇺🇸', label: 'English' },
              { code: 'es', flag: '🇪🇸', label: 'Español' },
              { code: 'fr', flag: '🇫🇷', label: 'Français' },
              { code: 'de', flag: '🇩🇪', label: 'Deutsch' },
              { code: 'it', flag: '🇮🇹', label: 'Italiano' },
              { code: 'ja', flag: '🇯🇵', label: '日本語' },
              { code: 'ko', flag: '🇰🇷', label: '한국어' },
              { code: 'zh', flag: '🇨🇳', label: '中文' },
            ].map((lang) => (
              <DropdownMenuItem
                key={lang.code}
                onClick={() => i18n.changeLanguage(lang.code)}
                className={i18n.language === lang.code ? 'bg-accent' : ''}
              >
                <span className="mr-2">{lang.flag}</span>
                {lang.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center mb-4">
            <img src={logoImg} alt="Orbikut" className="w-16 h-16 rounded-2xl object-cover" />
          </div>
          <CardTitle className="text-3xl font-bold text-gradient-brand">
            Orbikut
          </CardTitle>
          <CardDescription>
            {isLogin ? t('auth.loginTitle') : t('auth.signupTitle')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button type="button" variant="outline" className="google-sign-in w-full h-11 mb-4 gap-2.5" disabled={loading} onClick={handleGoogle}>
            <svg aria-hidden="true" className="w-[18px] h-[18px]" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>{t('deals.google')}
          </Button>
          <p className="text-xs text-center text-muted-foreground mb-4">{t('deals.orEmail')}</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">{t('auth.email')}</Label>
              <Input
                id="email"
                type="email"
                placeholder={t('auth.emailPlaceholder')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">{t('auth.password')}</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <Button 
              type="submit" 
              className="w-full gradient-brand hover:opacity-90 glow-primary"
              disabled={loading}
            >
              {loading ? t('auth.loading') : isLogin ? t('auth.login') : t('auth.createAccount')}
            </Button>
          </form>
          {isLogin && (
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={async () => {
                  if (!email.trim()) {
                    toast.error(t('auth.enterEmailFirst'));
                    return;
                  }
                  try {
                    const { error } = await supabase.auth.resetPasswordForEmail(email, {
                      redirectTo: `${window.location.origin}/reset-password`,
                    });
                    if (error) throw error;
                    toast.success(t('auth.recoveryEmailSent'));
                  } catch (err: any) {
                    toast.error(err.message || t('auth.recoveryEmailError'));
                  }
                }}
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                {t('auth.forgotPassword')}
              </button>
            </div>
          )}
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              {isLogin ? t('auth.noAccount') : t('auth.hasAccount')}
            </button>
          </div>
          <p className="text-xs text-muted-foreground text-center mt-5 leading-relaxed">{t('deals.legalNote')} <Link to="/terms" className="underline">{t('deals.terms')}</Link> · <Link to="/privacy" className="underline">{t('deals.privacy')}</Link></p>
        </CardContent>
      </Card>
    </div>
  );
}

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Mail,
  Lock,
  User,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Terminal,
  Github,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useModal } from '@/hooks/useModal';
import { AWS_ICONS } from '@/data/awsIconsData';
import { preloadAuthPopup, getFirebaseAuthErrorMessage } from '@/services/firebase';
import { COLORS } from '@constants';

const LAMBDA_ICON = AWS_ICONS.find((i) => i.id === 'lambda');
const S3_ICON = AWS_ICONS.find((i) => i.id === 's3');
const EC2_ICON = AWS_ICONS.find((i) => i.id === 'ec2');
const DYNAMO_ICON = AWS_ICONS.find((i) => i.id === 'dynamodb');
const AMPLIFY_ICON = AWS_ICONS.find((i) => i.id === 'amplify');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const AuthModal = ({ isOpen, onClose }) => {
  const {
    loginWithGoogle,
    loginWithGithub,
    loginWithEmail,
    registerWithEmail,
    resetPassword,
    devLogin,
    isAuthenticated,
    hasPendingGithubLink,
    clearPendingGithubLink,
  } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [touched, setTouched] = useState({ fullName: false, email: false, password: false });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [googlePending, setGooglePending] = useState(false);
  const [githubPending, setGithubPending] = useState(false);
  const [emailPending, setEmailPending] = useState(false);
  const [devPending, setDevPending] = useState(false);

  const oauthAttemptRef = useRef(0);

  useModal({ isOpen, onClose });

  useEffect(() => {
    if (isOpen) {
      preloadAuthPopup();
    } else {
      oauthAttemptRef.current += 1;
      setGooglePending(false);
      setGithubPending(false);
      setTouched({ fullName: false, email: false, password: false });
      clearPendingGithubLink();
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && isAuthenticated) {
      onClose();
    }
  }, [isOpen, isAuthenticated, onClose]);

  useEffect(() => {
    setTouched({ fullName: false, email: false, password: false });
  }, [mode]);

  const minPasswordLen = mode === 'register' ? 8 : 6;
  const fullNameTrimmed = fullName.trim();
  const emailTrimmed = email.trim();

  const fullNameError =
    mode === 'register' && (touched.fullName || fullName.length > 0)
      ? fullNameTrimmed.length === 0
        ? 'Ingresa tu nombre completo.'
        : fullNameTrimmed.length < 2
          ? 'Ingresa al menos 2 caracteres.'
          : ''
      : '';

  const emailError =
    touched.email || email.length > 0
      ? emailTrimmed.length === 0
        ? 'Ingresa tu correo electrónico.'
        : !EMAIL_REGEX.test(emailTrimmed)
          ? 'Ingresa un correo electrónico válido.'
          : ''
      : '';

  const passwordError =
    mode !== 'forgot' && (touched.password || password.length > 0)
      ? password.length === 0
        ? 'Ingresa tu contraseña.'
        : password.length < minPasswordLen
          ? mode === 'register'
            ? `Faltan ${minPasswordLen - password.length} carácter${minPasswordLen - password.length === 1 ? '' : 'es'} (mínimo ${minPasswordLen}).`
            : `Ingresa al menos ${minPasswordLen} caracteres.`
          : ''
      : '';

  const isFullNameValid = mode !== 'register' || fullNameTrimmed.length >= 2;
  const isEmailValid = EMAIL_REGEX.test(emailTrimmed);
  const isPasswordValid = mode === 'forgot' || password.length >= minPasswordLen;
  const isFormValid = isFullNameValid && isEmailValid && isPasswordValid;

  if (!isOpen) return null;

  const cancelOAuthWait = () => {
    oauthAttemptRef.current += 1;
    setGooglePending(false);
    setGithubPending(false);
  };

  const handleGoogleLogin = async () => {
    if (googlePending) {
      cancelOAuthWait();
      return;
    }
    const attemptId = ++oauthAttemptRef.current;
    setError('');
    setSuccess('');
    setGooglePending(true);
    try {
      await loginWithGoogle();
      if (attemptId !== oauthAttemptRef.current) return;
      onClose();
    } catch (err) {
      if (attemptId !== oauthAttemptRef.current) return;
      const msg = getFirebaseAuthErrorMessage(err, 'Error al iniciar sesión con Google.');
      if (msg) setError(msg);
    } finally {
      if (attemptId === oauthAttemptRef.current) {
        setGooglePending(false);
      }
    }
  };

  const handleGithubLogin = async () => {
    if (githubPending) {
      cancelOAuthWait();
      return;
    }
    const attemptId = ++oauthAttemptRef.current;
    setError('');
    setSuccess('');
    setGithubPending(true);
    try {
      await loginWithGithub();
      if (attemptId !== oauthAttemptRef.current) return;
      onClose();
    } catch (err) {
      if (attemptId !== oauthAttemptRef.current) return;
      const msg = getFirebaseAuthErrorMessage(err, 'Error al iniciar sesión con GitHub.');
      if (msg) setError(msg);
    } finally {
      if (attemptId === oauthAttemptRef.current) {
        setGithubPending(false);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setTouched({ fullName: true, email: true, password: true });

    if (!isFormValid) {
      return;
    }

    setEmailPending(true);

    try {
      if (mode === 'login') {
        await loginWithEmail(emailTrimmed, password);
        onClose();
      } else if (mode === 'register') {
        await registerWithEmail(emailTrimmed, password, fullNameTrimmed);
        setPassword('');
        setMode('login');
        setSuccess(
          'Cuenta creada. Revisa tu correo (o carpeta de spam) y verifica tu dirección antes de iniciar sesión.'
        );
      } else if (mode === 'forgot') {
        await resetPassword(emailTrimmed);
        setSuccess('Enlace de recuperación enviado a tu correo electrónico.');
      }
    } catch (err) {
      const msg = getFirebaseAuthErrorMessage(err, 'Error en la autenticación.');
      if (msg) setError(msg);
    } finally {
      setEmailPending(false);
    }
  };

  const handleDevRole = async (role) => {
    setError('');
    setSuccess('');
    setDevPending(true);
    try {
      await devLogin(role);
      onClose();
    } catch (err) {
      setError(err.message || 'Error en el inicio de sesión Sandbox');
    } finally {
      setDevPending(false);
    }
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 bg-slate-950/80 backdrop-blur-2xl animate-fadeIn overflow-y-auto cursor-pointer"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Autenticación de Usuario"
    >
      {/* Esferas de luz ambiental difusa (Mesh Glow multicromático estilo Dribbble + AWS) */}
      <div className="fixed top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] bg-[#9333ea]/25 blur-[160px] rounded-full pointer-events-none -z-10" />
      <div className="fixed top-1/3 right-1/4 translate-x-1/3 -translate-y-1/4 w-[480px] h-[480px] bg-[#f97316]/20 blur-[150px] rounded-full pointer-events-none -z-10" />
      <div className="fixed bottom-1/4 right-1/3 w-[550px] h-[500px] bg-sbg-sky/25 blur-[160px] rounded-full pointer-events-none -z-10" />
      <div className="fixed bottom-1/3 left-1/3 w-[450px] h-[450px] bg-[#ec4899]/15 blur-[140px] rounded-full pointer-events-none -z-10" />

      {/* Malla técnica de fondo */}
      <div className="fixed inset-0 bg-grid-pattern opacity-25 pointer-events-none -z-10" />
      <div className="fixed inset-0 bg-pixel-dots opacity-20 pointer-events-none -z-10" />

      {/* Tarjeta Split Glassmorphic Principal (2 Columnas: Imagen Izquierda, Formulario Derecha) */}
      <div
        className="relative w-full max-w-4xl bg-slate-950/75 backdrop-blur-3xl rounded-[28px] sm:rounded-[32px] border border-white/20 shadow-[0_25px_80px_-15px_rgba(0,0,0,0.85)] text-white overflow-hidden my-auto flex flex-col lg:flex-row cursor-default animate-in fade-in zoom-in-95 duration-200 max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <style>{`
          @keyframes borderBeamRun {
            0% { transform: translateX(-150%); }
            100% { transform: translateX(350%); }
          }
        `}</style>

        {/* Botón de cierre flotante */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-40 w-8 h-8 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white border border-white/15 backdrop-blur-md transition-all cursor-pointer"
          aria-label="Cerrar modal"
        >
          <X className="w-4 h-4" />
        </button>

        {/* ============================================================ */}
        {/* MITAD IZQUIERDA: Banner y Showcase Comunitario (Split 50/50 Integrado) */}
        {/* ============================================================ */}
        <div className="hidden lg:flex lg:w-1/2 relative bg-white text-slate-900 flex-col justify-between p-7 overflow-hidden">
          {/* Tira superior del lado izquierdo con los colores idénticos a los del header del formulario */}
          <div className="absolute left-0 -right-px top-0 h-[4px] z-20 overflow-hidden pointer-events-none">
            <div
              className="w-full h-full"
              style={{ background: `linear-gradient(to right, ${COLORS.awsOrange} 0%, ${COLORS.ugBlue} 35%, ${COLORS.sky} 70%, #9333ea 100%)` }}
            />
            <div
              className="absolute inset-y-0 w-1/3 h-full bg-gradient-to-r from-transparent via-white to-transparent blur-[0.5px]"
              style={{ animation: 'borderBeamRun 3s ease-in-out infinite' }}
            />
            <div
              className="absolute inset-y-0 w-1/4 h-full bg-gradient-to-r from-transparent via-sbg-sky to-transparent blur-[3px]"
              style={{ animation: 'borderBeamRun 3s ease-in-out infinite' }}
            />
          </div>
          {/* Cuadrícula técnica idéntica a todas las páginas del portal */}
          <div className="absolute inset-0 bg-grid-pattern opacity-70 pointer-events-none" />
          <div className="absolute inset-0 bg-pixel-dots opacity-30 pointer-events-none" />
          <div className="absolute -top-16 -right-16 w-52 h-52 bg-sbg-sky/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-52 h-52 bg-aws-orange/10 rounded-full blur-3xl pointer-events-none" />

          {/* Iconos AWS animados flotantes nativos del sistema de diseño (.aos / index.css) */}
          {LAMBDA_ICON && (
            <svg
              className="absolute top-12 right-8 w-14 h-14 text-aws-orange/30 pointer-events-none animate-float-right"
              viewBox={LAMBDA_ICON.viewBox}
            >
              <path fill="currentColor" d={LAMBDA_ICON.path} />
            </svg>
          )}
          {S3_ICON && (
            <svg
              className="absolute bottom-28 left-8 w-12 h-12 text-[#00e582]/30 pointer-events-none animate-float-left"
              viewBox={S3_ICON.viewBox}
            >
              <path fill="currentColor" d={S3_ICON.path} />
            </svg>
          )}
          {EC2_ICON && (
            <svg
              className="absolute top-[44%] right-6 w-12 h-12 text-sbg-sky/35 pointer-events-none animate-float-right-wide"
              viewBox={EC2_ICON.viewBox}
            >
              <path fill="currentColor" d={EC2_ICON.path} />
            </svg>
          )}
          {DYNAMO_ICON && (
            <svg
              className="absolute bottom-8 right-12 w-11 h-11 text-[#9333ea]/25 pointer-events-none animate-float-left-wide"
              viewBox={DYNAMO_ICON.viewBox}
            >
              <path fill="currentColor" d={DYNAMO_ICON.path} />
            </svg>
          )}
          {AMPLIFY_ICON && (
            <svg
              className="absolute top-32 left-6 w-10 h-10 text-sbg-blue/25 pointer-events-none animate-float-bottom"
              viewBox={AMPLIFY_ICON.viewBox}
            >
              <path fill="currentColor" d={AMPLIFY_ICON.path} />
            </svg>
          )}

          {/* Snippet de código Python sin background centrado */}
          <div className="relative z-10 flex items-center justify-center font-mono text-xs">
            <span className="flex items-center gap-1.5">
              <span className="text-blue-600 font-bold">print</span>
              <span className="text-slate-800 font-medium">(&quot;We grow together&quot;)</span>
            </span>
          </div>

          {/* Fotografía comunitaria oficial (WhatsApp Event) limpia sin sobretexto */}
          <div className="relative z-10 my-auto space-y-3 py-1">
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-md group">
              <img
                src="/images/auth_banner.jpg"
                alt="Comunidad AWS Student Builder Group UG"
                className="w-full h-40 sm:h-44 object-cover object-[center_65%] filter saturate-105 group-hover:scale-105 transition-transform duration-700 ease-out"
              />
            </div>

            <div>
              <h4 className="text-base font-black text-slate-900 leading-snug tracking-tight">
                Construye, compite y certifícate con la comunidad cloud de la UG.
              </h4>
              <p className="text-[11.5px] text-slate-600 mt-1 leading-relaxed">
                Laboratorios guiados, mentorías especializadas y preparación para certificaciones oficiales de AWS.
              </p>
            </div>
          </div>

          {/* Bash ls de futuros logros en inglés */}
          <div className="relative z-10 pt-2.5 font-mono text-[11px] border-t border-slate-200/70">
            <div className="flex items-center gap-1.5 text-slate-700 font-semibold mb-1">
              <span className="text-blue-600 font-bold">$</span>
              <span className="text-slate-800">ls ./future-achievements</span>
            </div>
            <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[10.5px]">
              <span className="text-blue-600 font-medium truncate" title="aws-certified-practitioners/">
                aws-certified-practitioners/
              </span>
              <span className="text-sbg-blue font-medium truncate" title="solutions-architects/">
                solutions-architects/
              </span>
              <span className="text-emerald-600 font-medium truncate" title="hackathon-champions/">
                hackathon-champions/
              </span>
              <span className="text-purple-600 font-medium truncate" title="community/">
                community/
              </span>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* MITAD DERECHA: Contenido y Formulario de Autenticación */}
        {/* ============================================================ */}
        <div className="w-full lg:w-1/2 flex flex-col justify-between p-6 sm:p-7 overflow-y-auto max-h-[92vh] overscroll-contain">
          <div>
            {/* Header con la paleta de colores de la comunidad */}
            <div className="flex items-center mb-3">
              <div className="flex items-center gap-1.5">
                <span className="w-5 h-2 rounded-full bg-aws-orange shadow-sm" title="AWS Orange" />
                <span className="w-5 h-2 rounded-full bg-sbg-blue shadow-sm" title="Azul UG" />
                <span className="w-2.5 h-2 rounded-full bg-sbg-sky shadow-sm" title="Cyan Cloud" />
                <span className="w-2.5 h-2 rounded-full bg-[#9333ea] shadow-sm" title="Morado Builders" />
              </div>
            </div>

            {/* Título de bienvenida */}
            <div className="mb-3.5">
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {mode === 'login' && 'Bienvenido'}
                {mode === 'register' && 'Crear Cuenta'}
                {mode === 'forgot' && 'Recuperar Clave'}
              </h2>
              <p className="text-xs text-slate-300 mt-1">
                {mode === 'login' && 'Ingresa tus credenciales para acceder a la plataforma'}
                {mode === 'register' && 'Únete a los retos y certificaciones de la comunidad'}
                {mode === 'forgot' && 'Te enviaremos el enlace de recuperación a tu correo'}
              </p>
            </div>

            {/* Mensajes de error o éxito */}
            {error && (
              <div className="mb-3 flex items-start gap-2 p-2.5 text-xs text-red-200 bg-red-950/70 border border-red-500/40 rounded-xl">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-400" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="mb-3 flex items-start gap-2 p-2.5 text-xs text-emerald-200 bg-emerald-950/70 border border-emerald-500/40 rounded-xl">
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-400" />
                <span>{success}</span>
              </div>
            )}

            {hasPendingGithubLink && (
              <div className="mb-3 flex items-start justify-between gap-2 p-2.5 text-xs text-sky-200 bg-sky-950/70 border border-sky-500/40 rounded-xl">
                <span>
                  Inicia sesión con Google o tu correo para completar la vinculación de tu cuenta de GitHub.
                </span>
                <button
                  type="button"
                  onClick={clearPendingGithubLink}
                  className="text-sky-300 hover:text-white underline shrink-0 cursor-pointer"
                >
                  Omitir
                </button>
              </div>
            )}

            {/* Botones OAuth (Google & GitHub) */}
            {mode !== 'forgot' && (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={emailPending || devPending || githubPending}
                  className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-white font-medium text-xs transition-all shadow-sm active:scale-[0.99] disabled:opacity-50 cursor-pointer backdrop-blur-sm"
                >
                  {googlePending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-sbg-sky" />
                      <span>Esperando a Google… · Cancelar</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4 shrink-0" width="16" height="16" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                        />
                      </svg>
                      <span>Continuar con Google</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleGithubLogin}
                  disabled={emailPending || devPending || googlePending}
                  className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-white font-medium text-xs transition-all shadow-sm active:scale-[0.99] disabled:opacity-50 cursor-pointer backdrop-blur-sm"
                >
                  {githubPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-sbg-sky" />
                      <span>Esperando a GitHub… · Cancelar</span>
                    </>
                  ) : (
                    <>
                      <Github className="w-4 h-4 shrink-0 text-white" />
                      <span>Continuar con GitHub</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Separador de línea */}
            {mode !== 'forgot' && (
              <div className="flex items-center gap-3 my-3">
                <div className="flex-1 border-t border-white/10" />
                <span className="text-[11px] font-mono text-slate-400">
                  or signin with
                </span>
                <div className="flex-1 border-t border-white/10" />
              </div>
            )}

            {/* Formulario */}
            <form onSubmit={handleSubmit} noValidate className="space-y-2.5">
              {mode === 'register' && (
                <div>
                  <label htmlFor="auth-fullname" className="block text-[11px] font-mono font-medium uppercase tracking-wider text-slate-400 mb-1">
                    Nombre Completo
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    <input
                      id="auth-fullname"
                      type="text"
                      required
                      minLength={2}
                      autoComplete="name"
                      aria-invalid={Boolean(fullNameError)}
                      aria-describedby={fullNameError ? 'auth-fullname-feedback' : undefined}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      onBlur={() => setTouched((prev) => ({ ...prev, fullName: true }))}
                      placeholder="Ada Lovelace"
                      className={`w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-black/40 border text-white placeholder:text-slate-500 focus:bg-slate-900/90 focus:ring-2 focus:outline-none transition-all ${
                        fullNameError
                          ? 'border-red-500/80 focus:border-red-400 focus:ring-red-500/20'
                          : fullNameTrimmed.length >= 2
                            ? 'border-emerald-500/60 focus:border-emerald-400 focus:ring-emerald-500/20'
                            : 'border-white/15 focus:border-sbg-sky focus:ring-sbg-sky/20'
                      }`}
                    />
                  </div>
                  {fullNameError && (
                    <p id="auth-fullname-feedback" className="mt-1 text-[10.5px] font-mono text-red-400 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{fullNameError}</span>
                    </p>
                  )}
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-[11px] font-mono font-medium uppercase tracking-wider text-slate-400 mb-1">
                  Correo Electrónico
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    autoComplete="email"
                    aria-invalid={Boolean(emailError)}
                    aria-describedby={emailError ? 'auth-email-feedback' : undefined}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
                    placeholder="usuario@ug.edu.ec"
                    className={`w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-black/40 border text-white placeholder:text-slate-500 focus:bg-slate-900/90 focus:ring-2 focus:outline-none transition-all ${
                      emailError
                        ? 'border-red-500/80 focus:border-red-400 focus:ring-red-500/20'
                        : email.length > 0 && isEmailValid
                          ? 'border-emerald-500/60 focus:border-emerald-400 focus:ring-emerald-500/20'
                          : 'border-white/15 focus:border-sbg-sky focus:ring-sbg-sky/20'
                    }`}
                  />
                </div>
                {emailError && (
                  <p id="auth-email-feedback" className="mt-1 text-[10.5px] font-mono text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    <span>{emailError}</span>
                  </p>
                )}
              </div>

              {mode !== 'forgot' && (
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label htmlFor="auth-password" className="block text-[11px] font-mono font-medium uppercase tracking-wider text-slate-400">
                      Contraseña
                    </label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => {
                          setError('');
                          setSuccess('');
                          setMode('forgot');
                        }}
                        className="text-[11px] text-sbg-sky hover:underline font-medium cursor-pointer"
                      >
                        ¿Olvidaste tu clave?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={minPasswordLen}
                      autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                      aria-invalid={Boolean(passwordError)}
                      aria-describedby={passwordError || mode === 'register' ? 'auth-password-feedback' : undefined}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
                      placeholder="••••••••"
                      className={`w-full pl-9 pr-9 py-2 text-xs rounded-xl bg-black/40 border text-white placeholder:text-slate-500 focus:bg-slate-900/90 focus:ring-2 focus:outline-none transition-all ${
                        passwordError
                          ? 'border-red-500/80 focus:border-red-400 focus:ring-red-500/20'
                          : password.length >= minPasswordLen
                            ? 'border-emerald-500/60 focus:border-emerald-400 focus:ring-emerald-500/20'
                            : 'border-white/15 focus:border-sbg-sky focus:ring-sbg-sky/20'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-0.5 cursor-pointer"
                      aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  {passwordError ? (
                    <p id="auth-password-feedback" className="mt-1 text-[10.5px] font-mono text-red-400 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{passwordError}</span>
                    </p>
                  ) : mode === 'register' && password.length >= minPasswordLen ? (
                    <p id="auth-password-feedback" className="mt-1 text-[10.5px] font-mono text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 shrink-0" />
                      <span>Contraseña válida ({password.length} caracteres).</span>
                    </p>
                  ) : mode === 'register' ? (
                    <p id="auth-password-feedback" className="mt-1 text-[10.5px] font-mono text-slate-400">
                      Mínimo 8 caracteres.
                    </p>
                  ) : null}
                </div>
              )}

              {/* Botón principal con el azul oficial UG institucional (#0F47AD) */}
              <button
                type="submit"
                disabled={emailPending || !isFormValid}
                className="w-full py-2.5 px-4 rounded-xl bg-sbg-blue hover:bg-sbg-blueHover text-white font-extrabold text-sm transition-all shadow-md shadow-sbg-blue/30 hover:shadow-lg hover:shadow-sbg-blue/40 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer mt-2"
              >
                {emailPending ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Procesando...</span>
                  </>
                ) : (
                  <>
                    {mode === 'login' && 'Sign in'}
                    {mode === 'register' && 'Sign up'}
                    {mode === 'forgot' && 'Enviar correo de recuperación'}
                  </>
                )}
              </button>
            </form>

            {/* Alternar login / registro */}
            <div className="text-center text-xs text-slate-400 pt-2.5 border-t border-white/10 mt-2.5">
              {mode === 'login' && (
                <p>
                  ¿No tienes cuenta?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setSuccess('');
                      setMode('register');
                    }}
                    className="text-sbg-sky font-bold hover:underline cursor-pointer ml-1"
                  >
                    Sign up
                  </button>
                </p>
              )}
              {mode === 'register' && (
                <p>
                  ¿Ya tienes cuenta?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setSuccess('');
                      setMode('login');
                    }}
                    className="text-sbg-sky font-bold hover:underline cursor-pointer ml-1"
                  >
                    Sign in
                  </button>
                </p>
              )}
              {mode === 'forgot' && (
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setSuccess('');
                    setMode('login');
                  }}
                  className="text-sbg-sky font-bold hover:underline cursor-pointer"
                >
                  Volver al inicio de sesión
                </button>
              )}
            </div>
          </div>

          {/* Simulador rápido de roles: solo en desarrollo local (npm run dev), nunca en builds de producción */}
          {import.meta.env.DEV && (
          <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span className="flex items-center gap-1 text-[10.5px]">
              <Terminal className="w-3 h-3 text-sbg-sky" />
              <span>Sandbox:</span>
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => handleDevRole('participant')}
                className="py-0.5 px-2 text-[10.5px] font-mono bg-white/5 border border-white/10 hover:border-sbg-sky hover:text-sbg-sky text-slate-300 rounded-md transition-all cursor-pointer"
              >
                Hacker
              </button>
              <button
                type="button"
                onClick={() => handleDevRole('judge')}
                className="py-0.5 px-2 text-[10.5px] font-mono bg-white/5 border border-white/10 hover:border-sbg-sky hover:text-sbg-sky text-slate-300 rounded-md transition-all cursor-pointer"
              >
                Jurado
              </button>
              <button
                type="button"
                onClick={() => handleDevRole('organizer')}
                className="py-0.5 px-2 text-[10.5px] font-mono bg-white/5 border border-white/10 hover:border-sbg-sky hover:text-sbg-sky text-slate-300 rounded-md transition-all cursor-pointer"
              >
                Staff
              </button>
            </div>
          </div>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent;
};

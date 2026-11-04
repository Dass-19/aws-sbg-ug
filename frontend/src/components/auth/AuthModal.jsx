import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, LogIn, Mail, Lock, User, AlertCircle, CheckCircle2, Sparkles, Shield } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useModal } from '@/hooks/useModal';

export const AuthModal = ({ isOpen, onClose }) => {
  const { loginWithGoogle, loginWithEmail, registerWithEmail, resetPassword, devLogin } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useModal({ isOpen, onClose });

  if (!isOpen) return null;

  const handleGoogleLogin = async () => {
    setError('');
    setIsSubmitting(true);
    try {
      await loginWithGoogle();
      onClose();
    } catch (err) {
      setError(err.message || 'Error al iniciar sesión con Google');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsSubmitting(true);

    try {
      if (mode === 'login') {
        await loginWithEmail(email, password);
        onClose();
      } else if (mode === 'register') {
        if (!fullName.trim()) throw new Error('Por favor ingresa tu nombre completo');
        await registerWithEmail(email, password, fullName);
        onClose();
      } else if (mode === 'forgot') {
        await resetPassword(email);
        setSuccess('Enlace de recuperación enviado a tu correo electrónico.');
      }
    } catch (err) {
      setError(err.message || 'Error en la autenticación');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDevRole = async (role) => {
    await devLogin(role);
    onClose();
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn cursor-pointer"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Autenticación de Usuario"
    >
      <div
        className="relative w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-semibold bg-[#161d26] text-[#42b4ff] border border-[#232f3e]">
              AWS SBG UG
            </span>
            <h3 className="font-sans font-bold text-slate-900 text-lg">
              {mode === 'login' && 'Iniciar Sesión'}
              {mode === 'register' && 'Crear Cuenta'}
              {mode === 'forgot' && 'Recuperar Contraseña'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {error && (
            <div className="flex items-start gap-2 p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-start gap-2 p-3 text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl">
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {/* Google 1-Click Button */}
          {mode !== 'forgot' && (
            <button
              onClick={handleGoogleLogin}
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium transition-all shadow-sm hover:shadow"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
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
            </button>
          )}

          {mode !== 'forgot' && (
            <div className="relative flex items-center justify-center">
              <div className="border-t border-slate-200 w-full" />
              <span className="bg-white px-3 text-xs font-mono text-slate-400 uppercase">o con correo</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold uppercase font-mono text-slate-600 mb-1">Nombre Completo</label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ada Lovelace"
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#08265E] focus:border-transparent"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase font-mono text-slate-600 mb-1">Correo Electrónico</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="usuario@ug.edu.ec"
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#08265E] focus:border-transparent"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-semibold uppercase font-mono text-slate-600">Contraseña</label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setMode('forgot')}
                      className="text-xs text-[#0F47AD] hover:underline"
                    >
                      ¿Olvidaste tu clave?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#08265E] focus:border-transparent"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 rounded-xl bg-[#08265E] hover:bg-[#0c357d] text-white font-medium transition-all shadow-md hover:shadow-lg disabled:opacity-50"
            >
              {mode === 'login' && 'Entrar al Portal'}
              {mode === 'register' && 'Registrarse'}
              {mode === 'forgot' && 'Enviar Correo de Recuperación'}
            </button>
          </form>

          {/* Toggle login/register */}
          <div className="text-center text-xs text-slate-600 pt-2 border-t border-slate-100">
            {mode === 'login' && (
              <p>
                ¿No tienes cuenta?{' '}
                <button onClick={() => setMode('register')} className="text-[#0F47AD] font-semibold hover:underline">
                  Inscríbete aquí
                </button>
              </p>
            )}
            {mode === 'register' && (
              <p>
                ¿Ya estás registrado?{' '}
                <button onClick={() => setMode('login')} className="text-[#0F47AD] font-semibold hover:underline">
                  Inicia sesión
                </button>
              </p>
            )}
            {mode === 'forgot' && (
              <button onClick={() => setMode('login')} className="text-[#0F47AD] font-semibold hover:underline">
                Volver al inicio de sesión
              </button>
            )}
          </div>

          {/* Developer Quick-Role Switcher (Local testing) */}
          <div className="p-3 bg-slate-50 border border-dashed border-slate-300 rounded-xl">
            <div className="flex items-center gap-1.5 text-xs font-mono text-slate-500 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Simulador Rápido de Roles (Testing):</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleDevRole('participant')}
                className="py-1 px-2 text-xs font-mono bg-white border border-slate-200 hover:border-[#08265E] text-slate-700 rounded-lg transition-colors"
              >
                Hacker
              </button>
              <button
                type="button"
                onClick={() => handleDevRole('judge')}
                className="py-1 px-2 text-xs font-mono bg-white border border-slate-200 hover:border-[#08265E] text-slate-700 rounded-lg transition-colors"
              >
                Jurado
              </button>
              <button
                type="button"
                onClick={() => handleDevRole('organizer')}
                className="py-1 px-2 text-xs font-mono bg-white border border-slate-200 hover:border-[#08265E] text-slate-700 rounded-lg transition-colors"
              >
                Staff
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent;
};

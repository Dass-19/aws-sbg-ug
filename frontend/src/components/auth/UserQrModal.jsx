import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { QRCodeSVG } from 'qrcode.react';
import { X, CheckCircle2, Clock, Users, Github } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useModal } from '@/hooks/useModal';
import { hackathonApi } from '@/services/hackathonApi';
import { getFirebaseAuthErrorMessage } from '@/services/firebase';
import { AWS_ICONS } from '@/data/awsIconsData';
import { COLORS } from '@constants';

const ICONS_BY_ID = Object.fromEntries(AWS_ICONS.map((i) => [i.id, i]));
const lambdaIcon = ICONS_BY_ID.lambda;
const s3Icon = ICONS_BY_ID.s3;
const dynamoIcon = ICONS_BY_ID.dynamodb;
const cognitoIcon = ICONS_BY_ID.cognito;

export function UserQrModal({ isOpen, onClose, teamName: propTeamName }) {
  const { userProfile, user, token, linkGithubAccount } = useAuth();
  const [teamName, setTeamName] = useState(propTeamName || '');
  const [linkingGithub, setLinkingGithub] = useState(false);
  const [githubMsg, setGithubMsg] = useState('');

  useModal({ isOpen, onClose });

  useEffect(() => {
    let active = true;
    if (propTeamName) {
      setTeamName(propTeamName);
      return () => {
        active = false;
      };
    }

    if (!token) {
      setTeamName('');
      return () => {
        active = false;
      };
    }

    if (isOpen) {
      setTeamName('');
      hackathonApi.getMyTeam(token)
        .then((team) => {
          if (active) setTeamName(team?.name || '');
        })
        .catch(() => {
          if (active) setTeamName('');
        });
    }

    return () => {
      active = false;
    };
  }, [isOpen, token, propTeamName, userProfile?.id]);

  if (!isOpen || !userProfile) return null;

  const qrValue = userProfile.qr_code_hash || `sbg:user:${userProfile.id}`;
  const isCheckedIn = !!userProfile.checked_in;
  const displayTeam = propTeamName || teamName || userProfile?.team_name;

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150 overflow-y-auto cursor-pointer"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Ticket QR del Participante"
    >
      <div
        className="relative w-full max-w-sm my-auto max-h-[92vh] overflow-y-auto overscroll-contain bg-white rounded-3xl border border-slate-200/90 shadow-2xl p-6 sm:p-7 text-center space-y-4 cursor-default"
        style={{ borderTopWidth: '4px', borderTopColor: COLORS.ugBlue, borderTopStyle: 'solid' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Background cyber mesh patterns matching the portal */}
        <div className="absolute inset-0 bg-grid-pattern opacity-60 pointer-events-none" />
        <div className="absolute inset-0 bg-pixel-dots opacity-25 pointer-events-none" />

        {/* Floating decorative AWS service icons in the background */}
        {lambdaIcon && (
          <div className="absolute top-8 left-3 opacity-20 pointer-events-none text-aws-orange animate-float-left">
            <svg className="w-8 h-8" viewBox={lambdaIcon.viewBox} fill="currentColor" aria-hidden="true">
              <path d={lambdaIcon.path} />
            </svg>
          </div>
        )}
        {dynamoIcon && (
          <div className="absolute top-14 right-3 opacity-18 pointer-events-none text-sbg-sky animate-float-right">
            <svg className="w-8 h-8" viewBox={dynamoIcon.viewBox} fill="currentColor" aria-hidden="true">
              <path d={dynamoIcon.path} />
            </svg>
          </div>
        )}
        {s3Icon && (
          <div className="absolute bottom-16 left-3 opacity-18 pointer-events-none text-sbg-blue animate-float-bottom">
            <svg className="w-8 h-8" viewBox={s3Icon.viewBox} fill="currentColor" aria-hidden="true">
              <path d={s3Icon.path} />
            </svg>
          </div>
        )}
        {cognitoIcon && (
          <div className="absolute bottom-20 right-3 opacity-16 pointer-events-none text-sbg-violet animate-float-right-wide">
            <svg className="w-7 h-7" viewBox={cognitoIcon.viewBox} fill="currentColor" aria-hidden="true">
              <path d={cognitoIcon.path} />
            </svg>
          </div>
        )}

        {/* Header with technical code line (centered) */}
        <div className="relative z-10 flex items-center justify-center border-b border-slate-100 pb-3">
          <p className="font-mono text-[11px] sm:text-xs tracking-tight text-slate-500 text-center">
            <span className="text-slate-400 mr-1.5">bash</span>
            <span className="font-bold text-sbg-blue">$ </span>
            <span>sbg-pass --verify</span>
          </p>

          <button
            type="button"
            onClick={onClose}
            className="absolute right-0 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Cerrar modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* QR Canvas with community pixel-corners frame */}
        <div className="relative z-10 p-3.5 bg-white/95 border border-slate-200/90 rounded-2xl inline-block shadow-sm mx-auto pixel-corners backdrop-blur-xs">
          <QRCodeSVG
            value={qrValue}
            size={185}
            level="H"
            includeMargin={true}
            className="mx-auto rounded-lg"
          />
        </div>

        {/* User and Team metadata in YAML format */}
        <div className="relative z-10 text-left font-mono text-[11px] sm:text-xs bg-slate-50/90 border border-slate-200/90 rounded-xl p-3 sm:p-3.5 shadow-2xs backdrop-blur-xs space-y-1">
          <div className="pb-1 border-b border-slate-200/60 text-[10px] text-slate-400 font-mono">
            <span># identity.yaml</span>
          </div>
          <div className="pt-1.5 space-y-1 text-slate-700 leading-relaxed">
            <p>
              <span className="text-sbg-blue font-bold">hacker</span>
              <span className="text-slate-400">:</span>
            </p>
            <p className="pl-3.5 flex items-baseline gap-1.5">
              <span className="text-aws-orange font-semibold">name</span>
              <span className="text-slate-400">:</span>
              <span className="text-slate-900 font-bold truncate">
                {userProfile.full_name || user?.displayName || 'Participante'}
              </span>
            </p>
            <p className="pl-3.5 flex items-baseline gap-1.5 truncate">
              <span className="text-sky-600 font-semibold">email</span>
              <span className="text-slate-400">:</span>
              <span className="text-slate-600 font-mono truncate">
                {userProfile.email || user?.email}
              </span>
            </p>
            {displayTeam && (
              <p className="pl-3.5 flex items-baseline gap-1.5">
                <span className="text-emerald-600 font-semibold">team</span>
                <span className="text-slate-400">:</span>
                <span className="text-sbg-blue font-bold">
                  {displayTeam}
                </span>
              </p>
            )}
            {userProfile.github_login && (
              <p className="pl-3.5 flex items-baseline gap-1.5">
                <span className="text-slate-600 font-semibold">github</span>
                <span className="text-slate-400">:</span>
                <span className="text-slate-900 font-bold">
                  @{userProfile.github_login}
                </span>
              </p>
            )}
          </div>
        </div>

        {/* G1=b: Vincular cuenta GitHub desde el perfil cuando es sesión Firebase */}
        {token && !String(token).startsWith('dev:') && !userProfile.github_login && (
          <div className="relative z-10 space-y-1.5">
            <button
              type="button"
              disabled={linkingGithub}
              onClick={async () => {
                setGithubMsg('');
                setLinkingGithub(true);
                try {
                  await linkGithubAccount();
                  setGithubMsg('Cuenta de GitHub vinculada correctamente.');
                } catch (err) {
                  const msg = getFirebaseAuthErrorMessage(err, 'No se pudo vincular GitHub.');
                  if (msg) setGithubMsg(msg);
                } finally {
                  setLinkingGithub(false);
                }
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-slate-200 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Github className="w-3.5 h-3.5" />
              <span>{linkingGithub ? 'Vinculando GitHub...' : 'Vincular cuenta de GitHub'}</span>
            </button>
            {githubMsg && (
              <p className="text-[11px] text-slate-600 font-medium">{githubMsg}</p>
            )}
          </div>
        )}

        {/* Check-in status badge (No ID text) */}
        <div className="relative z-10 pt-3 border-t border-slate-100">
          <span
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono font-bold shadow-2xs ${
              isCheckedIn
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-amber-50 text-amber-800 border border-amber-200'
            }`}
          >
            {isCheckedIn ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Check-in realizado</span>
              </>
            ) : (
              <>
                <Clock className="w-4 h-4 text-amber-600" />
                <span>Presentar en Registro</span>
              </>
            )}
          </span>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent;
}

export default UserQrModal;

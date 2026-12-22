import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { safeDestination } from '@/lib/authDestination';
import { processReferral } from '@/hooks/useReferral';
export default function AuthCallback(){const {user}=useAuth();const navigate=useNavigate();useEffect(()=>{if(!user)return;const next=safeDestination(sessionStorage.getItem('orbikut-auth-next'));sessionStorage.removeItem('orbikut-auth-next');void processReferral(user.id);navigate(next,{replace:true});},[user,navigate]);return <div className="min-h-screen flex items-center justify-center"><p role="status">Conectando sua conta... <button className="text-primary underline" onClick={()=>navigate('/auth')}>Voltar ao login</button></p></div>;}

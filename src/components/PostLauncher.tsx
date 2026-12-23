import { Dialog,DialogContent,DialogHeader,DialogTitle,DialogTrigger,DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Avatar,AvatarFallback,AvatarImage } from '@/components/ui/avatar';
import { CreatePost } from '@/components/CreatePost';
import { CreateOffer } from '@/components/CreateOffer';
import { Plus } from 'lucide-react';
import { useProfile } from '@/hooks/useProfile';
import { useAuth } from '@/contexts/AuthContext';
export function PostLauncher({floating=false}:{floating?:boolean}){const {user}=useAuth();const {data:profile}=useProfile(user?.id);if(!user)return null;
 return <Dialog><DialogTrigger asChild>{floating?<Button size="icon" className="fixed z-40 right-4 bottom-36 md:hidden w-14 h-14 rounded-full shadow-lg" aria-label="Publicar um achadinho"><Plus className="w-7 h-7"/></Button>:<button className="sticky top-0 z-20 bg-card w-full rounded-2xl border border-primary/20 p-4 mb-4 flex items-center gap-3 text-left"><Avatar className="w-10 h-10"><AvatarImage src={profile?.avatar_url??undefined}/><AvatarFallback>{(profile?.full_name||profile?.username||'Você')[0]}</AvatarFallback></Avatar><span className="font-semibold text-sm">Achou uma oferta boa? Posta aqui 👇</span></button>}</DialogTrigger><DialogContent><DialogHeader><DialogTitle>Compartilhe seu achadinho</DialogTitle><DialogDescription>Escolha como quer publicar na comunidade.</DialogDescription></DialogHeader><div className="grid gap-3"><CreatePost large/><CreateOffer large/></div></DialogContent></Dialog>;
}

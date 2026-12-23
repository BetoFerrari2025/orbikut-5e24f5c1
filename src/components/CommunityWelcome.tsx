import { useQuery,useMutation,useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
export function CommunityWelcome(){const {user}=useAuth();const client=useQueryClient();const {data}=useQuery({queryKey:['community-welcome',user?.id],enabled:!!user,queryFn:async()=>{const {data,error}=await supabase.from('profiles').select('community_welcome_dismissed').eq('id',user!.id).single();if(error)throw error;return data;}});const dismiss=useMutation({mutationFn:async()=>{const {error}=await supabase.from('profiles').update({community_welcome_dismissed:true}).eq('id',user!.id);if(error)throw error;},onSuccess:()=>client.invalidateQueries({queryKey:['community-welcome',user?.id]})});
 if(!data||data.community_welcome_dismissed)return null;
 return <aside className="rounded-xl bg-primary/5 border border-primary/20 p-4 mb-4"><p className="text-sm">Aqui você vê as ofertas do dia, comenta, responde as amigas e posta os achados que encontrar. Bem-vinda! 💗</p><Button variant="ghost" size="sm" disabled={dismiss.isPending} onClick={()=>dismiss.mutate(undefined,{onError:()=>toast.error('Não foi possível fechar o aviso')})}>Entendi, fechar aviso</Button></aside>;
}

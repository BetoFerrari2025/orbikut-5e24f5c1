import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Bell } from 'lucide-react';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { toast } from 'sonner';
export function OfferPushPrompt(){const {supported,subscribed,permission,loading,subscribe}=usePushNotifications();const [dismissed,setDismissed]=useState(false);
 if(dismissed||subscribed||!supported||permission!=='default')return null;
 return <aside className="rounded-2xl border border-primary/20 bg-card p-4 mb-4"><div className="flex gap-3"><Bell className="w-5 h-5 text-primary shrink-0"/><div><h2 className="font-semibold">Quer saber quando chegar um achadinho?</h2><p className="text-sm text-muted-foreground mt-1">Ative os avisos de novas ofertas. Você pode desativar quando quiser.</p></div></div><div className="flex gap-2 mt-3"><Button size="sm" disabled={loading} onClick={async()=>{if(await subscribe())toast.success('Avisos ativados');else toast.info('Não foi possível ativar. Confira as permissões do navegador.');}}>Ativar avisos</Button><Button size="sm" variant="ghost" onClick={()=>setDismissed(true)}>Agora não</Button></div></aside>;
}

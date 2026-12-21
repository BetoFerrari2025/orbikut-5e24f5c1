import { Bookmark, BookmarkCheck, Pin, Star, ExternalLink, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSavedPost, useToggleSave } from '@/hooks/usePostExtras';
import { useCanPublishOffer, usePinOffer } from '@/hooks/useOffers';
import { useAuth } from '@/contexts/AuthContext';
import { brl } from '@/lib/offers';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
export type OfferPost = {id:string;image_url:string|null;offer_title?:string|null;original_price?:number|null;current_price?:number|null;offer_rating?:number|null;coupon?:string|null;link_url:string|null;is_pinned?:boolean;offer_category?:string|null};
export function OfferCard({post,preview=false}:{post:OfferPost;preview?:boolean}) {
 const {user}=useAuth();const {data:saved}=useSavedPost(post.id);const toggle=useToggleSave();const canPublish=useCanPublishOffer();const pin=usePinOffer();
 const trackClick=()=>{supabase.from('link_clicks').insert({post_id:post.id,user_id:user?.id??null}).then(()=>{});};
 return <article className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
  <div className="relative bg-muted aspect-square"><img src={post.image_url??''} alt={post.offer_title??'Oferta'} className="h-full w-full object-contain" loading="lazy" />
   <span className="absolute left-3 top-3 rounded-full bg-background/95 px-3 py-1 text-xs font-semibold text-primary">{post.is_pinned?'📌 Oferta fixada':'Achadinhos VIP'}</span>
  </div>
  <div className="p-4 space-y-3"><p className="text-xs text-muted-foreground uppercase tracking-wider">{post.offer_category==='beleza'?'Beleza':'Casa'}</p><h3 className="font-semibold text-lg leading-snug">{post.offer_title}</h3>
   {post.offer_rating!=null && <div className="flex items-center gap-1 text-primary" aria-label={`Avaliação: ${post.offer_rating} de 5`}><Star className="w-4 h-4 fill-current"/><span className="text-sm">{post.offer_rating} / 5</span></div>}
   <div>{post.original_price!=null&&<p className="text-sm text-muted-foreground"><s>{brl(post.original_price)}</s></p>}<p className="text-2xl font-bold text-primary">{brl(post.current_price??0)}</p></div>
   {post.coupon&&<Button variant="outline" className="w-full border-dashed justify-between" onClick={async()=>{try{await navigator.clipboard.writeText(post.coupon!);toast.success('Cupom copiado');}catch{toast.error('Não foi possível copiar o cupom');}}}><span className="truncate">Cupom: {post.coupon}</span><Copy className="w-4 h-4 shrink-0"/></Button>}
   <div className="flex gap-2">{post.link_url&&<Button asChild className="flex-1 h-11 rounded-xl"><a href={post.link_url} target="_blank" rel="noopener noreferrer sponsored" onClick={trackClick}>{preview?'Ver oferta':'Pegar oferta'}<ExternalLink className="w-4 h-4 ml-2"/></a></Button>}
    {!preview&&(user?<Button variant="outline" aria-label={saved?.isSaved?'Remover dos favoritos':'Salvar oferta'} disabled={toggle.isPending} onClick={()=>toggle.mutate({postId:post.id,isSaved:saved?.isSaved??false},{onError:()=>toast.error('Não foi possível salvar')})}>{saved?.isSaved?<BookmarkCheck className="w-5 h-5 text-primary"/>:<Bookmark className="w-5 h-5"/>}</Button>:<Button variant="outline" asChild><Link to="/auth" aria-label="Entrar para salvar oferta"><Bookmark className="w-5 h-5"/></Link></Button>)}
   </div>
   {!preview&&canPublish&&<Button variant="ghost" size="sm" disabled={pin.isPending} onClick={()=>pin.mutate({id:post.id,pinned:!post.is_pinned},{onError:()=>toast.error('Não foi possível fixar')})}><Pin className="w-4 h-4 mr-1"/>{post.is_pinned?'Desafixar oferta':'Fixar oferta'}</Button>}
   <p className="text-xs text-muted-foreground">Preço e disponibilidade podem mudar. Confira as condições na loja.</p>
  </div>
 </article>;
}

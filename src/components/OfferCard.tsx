import { Bookmark, BookmarkCheck, Pin, Star, ExternalLink, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSavedPost, useToggleSave } from '@/hooks/usePostExtras';
import { useCanPinOfficialOffer, useOfficialCommunity, usePinOffer } from '@/hooks/useOffers';
import { useAuth } from '@/contexts/AuthContext';
import { brl } from '@/lib/offers';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { PostActions } from '@/components/PostActions';
import { Link } from 'react-router-dom';
export type OfferPost = {id:string;image_url:string|null;offer_title?:string|null;original_price?:number|null;current_price?:number|null;offer_rating?:number|null;coupon?:string|null;link_url?:string|null;user_id?:string;is_pinned?:boolean;offer_category?:string|null};
export function OfferCard({post,preview=false}:{post:OfferPost;preview?:boolean}) {
 const {user}=useAuth();const {data:saved}=useSavedPost(post.id);const toggle=useToggleSave();const {data:community}=useOfficialCommunity();const allowedPin=useCanPinOfficialOffer();const canPublish=allowedPin && post.user_id===user?.id;const pin=usePinOffer();
 const trackClick=()=>{supabase.from('link_clicks').insert({post_id:post.id,user_id:user?.id??null}).then(()=>{});};
 return <article className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
  <div className="relative bg-muted aspect-square">{preview?<Link to={`/auth?signup=1&next=${encodeURIComponent(`/post/${post.id}`)}`} aria-label={`Entrar para ver ${post.offer_title}`}><img src={post.image_url??''} alt={post.offer_title??'Oferta'} className="h-full w-full object-contain" loading="lazy" /></Link>:<img src={post.image_url??''} alt={post.offer_title??'Oferta'} className="h-full w-full object-contain" loading="lazy"/>}
   <span className="absolute left-3 top-3 rounded-full bg-background/95 px-3 py-1 text-xs font-semibold text-primary">{post.is_pinned?'📌 Oferta fixada':'Achadinhos VIP'}</span>
  </div>
  <div className="p-4 space-y-3"><p className="text-xs text-muted-foreground uppercase tracking-wider">{post.offer_category==='beleza'?'Beleza':'Casa'}</p><h3 className="font-semibold text-lg leading-snug">{post.offer_title}</h3>
   {post.offer_rating!=null && <div className="flex items-center gap-1 text-primary" aria-label={`Avaliação: ${post.offer_rating} de 5`}><Star className="w-4 h-4 fill-current"/><span className="text-sm">{post.offer_rating} / 5</span></div>}
   <div>{post.original_price!=null&&<p className="text-sm text-muted-foreground"><s>{brl(post.original_price)}</s></p>}<p className="text-2xl font-bold text-primary">{brl(post.current_price??0)}</p></div>
   {!preview&&user&&post.coupon&&<Button variant="outline" className="w-full border-dashed justify-between" onClick={async()=>{try{await navigator.clipboard.writeText(post.coupon!);toast.success('Cupom copiado');}catch{toast.error('Não foi possível copiar o cupom');}}}><span className="truncate">Cupom: {post.coupon}</span><Copy className="w-4 h-4 shrink-0"/></Button>}
   {preview || !user ? <Button asChild className="w-full h-auto min-h-11 py-3 whitespace-normal rounded-xl"><Link to={`/auth?signup=1&next=${encodeURIComponent(`/post/${post.id}`)}`}>🔒 Entre grátis para pegar essa oferta</Link></Button> : post.link_url && <Button asChild className="w-full h-12 rounded-xl offer-cta"><a href={post.link_url} target="_blank" rel="noopener noreferrer sponsored" onClick={trackClick}>Pegar oferta<ExternalLink className="w-4 h-4 ml-2"/></a></Button>}
   {!preview && user && <PostActions postId={post.id} ownerId={post.user_id ?? community?.owner_id ?? ''} />}
   {!preview&&canPublish&&<Button variant="ghost" size="sm" disabled={pin.isPending} onClick={()=>pin.mutate({id:post.id,pinned:!post.is_pinned},{onError:()=>toast.error('Não foi possível fixar')})}><Pin className="w-4 h-4 mr-1"/>{post.is_pinned?'Desafixar oferta':'Fixar oferta'}</Button>}
   <p className="text-xs text-muted-foreground">Preço e disponibilidade podem mudar. Confira as condições na loja.</p>
  </div>
 </article>;
}

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select,SelectContent,SelectItem,SelectTrigger,SelectValue } from '@/components/ui/select';
import { Dialog,DialogContent,DialogHeader,DialogTitle,DialogTrigger } from '@/components/ui/dialog';
import { useCanPublishOffer,useCanPinOfficialOffer,useCreateOffer,useOfficialCommunity } from '@/hooks/useOffers';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
export function CreateOffer({large=false}:{large?:boolean}){
 const {user}=useAuth();const {data:community}=useOfficialCommunity();const canPin=useCanPinOfficialOffer();
 const allowed=useCanPublishOffer();const mutation=useCreateOffer();const [open,setOpen]=useState(false);const [category,setCategory]=useState<'beleza'|'casa'>('beleza');
 if(!allowed)return null;
 return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button variant={large?"outline":"default"} className={large?"w-full min-h-20 text-lg":"rounded-full"}>{large?"Postar oferta":"Publicar oferta"}</Button></DialogTrigger><DialogContent className="max-h-[90dvh] overflow-y-auto"><DialogHeader><DialogTitle>Nova oferta de Achadinhos VIP</DialogTitle></DialogHeader>
 <form className="space-y-3" onSubmit={async e=>{e.preventDefault();const form=new FormData(e.currentTarget);const file=form.get('photo') as File;
 try{await mutation.mutateAsync({file,offer:{title:String(form.get('title')),category,currentPrice:Number(form.get('price')),originalPrice:form.get('oldPrice')?Number(form.get('oldPrice')):undefined,rating:form.get('rating')?Number(form.get('rating')):undefined,coupon:String(form.get('coupon')||''),link:String(form.get('link')),pinned:form.get('pinned')==='on'}});toast.success('Oferta publicada');setOpen(false);}catch(err){toast.error(err instanceof Error?err.message:'Não foi possível publicar');}}}>
 <div><Label htmlFor="offer-photo">Foto do produto</Label><Input id="offer-photo" name="photo" type="file" accept="image/*" required/></div>
 <div><Label htmlFor="offer-title">Título da oferta</Label><Input id="offer-title" name="title" maxLength={160} required/></div>
 <div><Label htmlFor="offer-category">Categoria</Label><Select value={category} onValueChange={v=>setCategory(v as 'beleza'|'casa')}><SelectTrigger id="offer-category"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="beleza">Beleza</SelectItem><SelectItem value="casa">Casa</SelectItem></SelectContent></Select></div>
 <div className="grid grid-cols-2 gap-3"><div><Label htmlFor="offer-price">Preço atual (R$)</Label><Input id="offer-price" name="price" type="number" min="0.01" step="0.01" required/></div><div><Label htmlFor="offer-old">Preço antigo (opcional)</Label><Input id="offer-old" name="oldPrice" type="number" min="0.01" step="0.01"/></div></div>
 <div><Label htmlFor="offer-rating">Avaliação real (0 a 5, opcional)</Label><Input id="offer-rating" name="rating" type="number" min="0" max="5" step="0.1"/></div>
 <div><Label htmlFor="offer-coupon">Cupom (opcional)</Label><Input id="offer-coupon" name="coupon" maxLength={100}/></div>
 <div><Label htmlFor="offer-link">Link da Shopee ou Mercado Livre</Label><Input id="offer-link" name="link" type="url" required placeholder="https://"/></div>
 {canPin&&<label className="flex items-center gap-2 text-sm"><input type="checkbox" name="pinned"/>Fixar no topo da comunidade</label>}
 <Button type="submit" className="w-full" disabled={mutation.isPending}>{mutation.isPending?'Publicando...':'Publicar achadinho'}</Button>
 </form></DialogContent></Dialog>;
}

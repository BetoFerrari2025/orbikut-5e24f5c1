import { Link,useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useCommunityPosts,useCommunityMembership,useJoinCommunity } from '@/hooks/useOffers';
import { OfferCard } from '@/components/OfferCard';
import { PostCard } from '@/components/PostCard';
import { CreateOffer } from '@/components/CreateOffer';
import { COMMUNITY_LOGO } from '@/lib/offers';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
export function CommunityFeed({compact=false}:{compact?:boolean}){
 const [params,setParams]=useSearchParams();const category=compact?'all':params.get('category')||'all';const saved=!compact&&params.get('saved')==='1';
 const {data,isLoading,error,fetchNextPage,hasNextPage,isFetchingNextPage,refetch}=useCommunityPosts(category,saved);const {user}=useAuth();const {data:member}=useCommunityMembership();const join=useJoinCommunity();
 const posts=data?.pages.flatMap(p=>p.posts)??[];
 return <section className="space-y-4 mb-6"><div className="rounded-2xl border border-primary/15 bg-primary/5 p-5"><div className="flex items-center gap-3"><img src={COMMUNITY_LOGO} alt="Achadinhos VIP" className="w-14 h-14 rounded-xl"/><div><h1 className="text-xl font-bold">Achadinhos VIP</h1><p className="text-sm text-muted-foreground">Beleza, casa e cupons. Grátis para participar.</p></div></div><div className="flex flex-wrap gap-2 mt-4"><CreateOffer/>{compact&&<Button variant="outline" asChild className="rounded-full"><Link to="/community/achadinhos-vip">Ver comunidade</Link></Button>}{user&&member===false&&<Button variant="outline" disabled={join.isPending} onClick={()=>join.mutate(undefined,{onSuccess:()=>toast.success('Você entrou na comunidade'),onError:()=>toast.error('Não foi possível entrar')})}>Participar grátis</Button>}</div></div>
 {!compact&&<div className="flex flex-wrap gap-2" aria-label="Filtrar ofertas">{[['all','Todas'],['beleza','Beleza'],['casa','Casa']].map(([value,label])=><Button key={value} variant={category===value?'default':'outline'} className="rounded-full" onClick={()=>setParams(prev=>{prev.set('category',value);return prev;})}>{label}</Button>)}{user&&<Button variant={saved?'default':'outline'} className="rounded-full" onClick={()=>setParams(prev=>{saved?prev.delete('saved'):prev.set('saved','1');return prev;})}>Favoritos</Button>}</div>}
 {isLoading&&<p role="status" className="text-sm text-muted-foreground">Carregando achadinhos...</p>}{error&&<div><p className="text-destructive">Não foi possível carregar as ofertas.</p><Button variant="outline" onClick={()=>refetch()}>Tentar novamente</Button></div>}
 {!isLoading&&!error&&posts.length===0&&<div className="rounded-xl border border-dashed p-6 text-center"><p className="font-semibold">{saved?'Nenhuma oferta salva ainda':'As ofertas aparecerão aqui'}</p><p className="text-sm text-muted-foreground mt-1">{saved?'Salve seus achadinhos favoritos para consultar depois.':'Acompanhe os achadinhos de beleza e casa publicados pela equipe.'}</p></div>}
 {(compact?posts.slice(0,3):posts).map(post=>post.post_type==='offer'?<OfferCard key={post.id} post={post}/>:<PostCard key={post.id} post={post}/>)}
 {!compact&&hasNextPage&&<Button variant="outline" className="w-full" disabled={isFetchingNextPage} onClick={()=>fetchNextPage()}>{isFetchingNextPage?'Carregando...':'Ver mais publicações'}</Button>}
 </section>;
}

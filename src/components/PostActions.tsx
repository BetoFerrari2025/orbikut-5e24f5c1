import { useState } from 'react';
import { Heart, MessageCircle, Bookmark, Share2 } from 'lucide-react';
import { useLikes,useToggleLike,useComments } from '@/hooks/usePosts';
import { useSavedPost,useToggleSave } from '@/hooks/usePostExtras';
import { useAuth } from '@/contexts/AuthContext';
import { useSendNotification } from '@/hooks/useNotifications';
import { CommentsDialog } from '@/components/CommentsDialog';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
export function PostActions({postId,ownerId}:{postId:string;ownerId:string}){
 const {user}=useAuth();const navigate=useNavigate();const {data:likes}=useLikes(postId);const {data:comments}=useComments(postId);const {data:saved}=useSavedPost(postId);const like=useToggleLike();const save=useToggleSave();const notify=useSendNotification();const [open,setOpen]=useState(false);
 const requireAccount=(fn:()=>void)=>{if(user)fn();else navigate(`/auth?signup=1&next=${encodeURIComponent(`/post/${postId}`)}`);};
 const share=async()=>{const url=`${window.location.origin}/post/${postId}`;try{if(navigator.share)await navigator.share({title:'Achadinho na Orbikut',url});else{await navigator.clipboard.writeText(url);toast.success('Link copiado');}}catch(err){if(!(err instanceof DOMException&&err.name==='AbortError'))toast.error('Não foi possível compartilhar');}};
 return <div className="space-y-2"><div className="grid grid-cols-4 gap-1 border-t border-border pt-2" aria-label="Interagir com o post">
 <Button variant="ghost" className={`h-auto min-h-11 px-1 flex-col gap-1 text-xs ${likes?.isLiked?'text-primary':'text-muted-foreground'}`} disabled={like.isPending} aria-pressed={likes?.isLiked??false} onClick={()=>requireAccount(()=>like.mutate({postId,isLiked:likes?.isLiked??false},{onSuccess:()=>{if(!likes?.isLiked&&user)notify.mutate({userId:ownerId,actorId:user.id,type:'like',postId});},onError:()=>toast.error('Não foi possível curtir')}))}><Heart className={`w-5 h-5 ${likes?.isLiked?'fill-current':''}`}/><span>Curtir {likes?.count??0}</span></Button>
 <Button variant="ghost" className="h-auto min-h-11 px-1 flex-col gap-1 text-xs text-muted-foreground" onClick={()=>requireAccount(()=>setOpen(true))}><MessageCircle className="w-5 h-5"/><span>Comentar {comments?.length??0}</span></Button>
 <Button variant="ghost" className={`h-auto min-h-11 px-1 flex-col gap-1 text-xs ${saved?.isSaved?'text-primary':'text-muted-foreground'}`} disabled={save.isPending} aria-pressed={saved?.isSaved??false} onClick={()=>requireAccount(()=>save.mutate({postId,isSaved:saved?.isSaved??false},{onError:()=>toast.error('Não foi possível salvar')}))}><Bookmark className={`w-5 h-5 ${saved?.isSaved?'fill-current':''}`}/><span>Salvar</span></Button>
 <Button variant="ghost" className="h-auto min-h-11 px-1 flex-col gap-1 text-xs text-muted-foreground" onClick={share}><Share2 className="w-5 h-5"/><span>Compartilhar</span></Button></div>
 <button className="text-sm text-muted-foreground text-left w-full" onClick={()=>requireAccount(()=>setOpen(true))}>{comments?.length?`${comments.length} comentários`:'Seja a primeira a comentar 💬'}</button>
 <CommentsDialog postId={postId} postOwnerId={ownerId} open={open} onOpenChange={setOpen}/></div>;
}

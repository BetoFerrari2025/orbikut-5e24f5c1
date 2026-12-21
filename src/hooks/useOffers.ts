import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { offerSchema, OfferInput } from '@/lib/offers';
import { useIsAdmin } from '@/hooks/useAdmin';
export function useOfficialCommunity() {
  return useQuery({queryKey:['official-community'],queryFn:async()=>{
    const {data,error}=await supabase.from('communities').select('*').eq('slug','achadinhos-vip').single();
    if(error) throw error; return data;
  }});
}
export function useCanPublishOffer() {
  const {user}=useAuth(); const {data:community}=useOfficialCommunity(); const {data:isAdmin}=useIsAdmin();
  return !!isAdmin && user?.id===community?.owner_id;
}
export function usePublicOffers() {
  return useQuery({queryKey:['public-offers'],queryFn:async()=>{
    const {data,error}=await supabase.from('posts').select('*').eq('post_type','offer').order('created_at',{ascending:false}).order('id',{ascending:false}).limit(6);
    if(error) throw error; return data;
  }});
}
export function useCommunityPosts(category = 'all', savedOnly = false) {
  const {data:community}=useOfficialCommunity(); const {user}=useAuth();
  return useInfiniteQuery({queryKey:['community-posts',community?.id,category,savedOnly,user?.id],enabled:!!community,initialPageParam:0,
    queryFn:async({pageParam})=>{
      let query = savedOnly
        ? supabase.from('posts').select('*, profiles(id,username,full_name,avatar_url), saved_posts!inner(user_id)').eq('saved_posts.user_id',user?.id ?? '')
        : supabase.from('posts').select('*, profiles(id,username,full_name,avatar_url)');
      query=query.eq('community_id',community!.id);
      if(category!=='all') query=query.eq('offer_category',category);
      const {data,error}=await query.order('is_pinned',{ascending:false}).order('post_type',{ascending:true}).order('created_at',{ascending:false}).order('id',{ascending:false}).range(pageParam,pageParam+9);
      if(error) throw error;
      return {posts:data,next:data.length ? pageParam+data.length : undefined};
    },getNextPageParam:page=>page.next,
  });
}
export function useCreateOffer() {
  const {user}=useAuth(); const {data:community}=useOfficialCommunity(); const queryClient=useQueryClient();
  return useMutation({mutationFn:async({file,offer}:{file:File;offer:OfferInput})=>{
    if(!user || !community) throw new Error('Entre na conta oficial');
    const value=offerSchema.parse(offer);
    if(!file.type.startsWith('image/')) throw new Error('Escolha uma foto do produto');
    const path=`${user.id}/${crypto.randomUUID()}.${file.name.split('.').pop()}`;
    const {error:uploadError}=await supabase.storage.from('posts').upload(path,file); if(uploadError) throw uploadError;
    const {data:{publicUrl}}=supabase.storage.from('posts').getPublicUrl(path);
    const {error}=await supabase.from('posts').insert({user_id:user.id,community_id:community.id,post_type:'offer',image_url:publicUrl,offer_title:value.title,offer_category:value.category,current_price:value.currentPrice,original_price:value.originalPrice ?? null,offer_rating:value.rating ?? null,coupon:value.coupon || null,link_url:value.link,link_label:'Pegar oferta',is_pinned:value.pinned});
    if(error) {await supabase.storage.from('posts').remove([path]); throw error;}
  },onSuccess:()=>{['community-posts','public-offers','posts','posts-infinite'].forEach(key=>queryClient.invalidateQueries({queryKey:[key]}));}});
}
export function usePinOffer() {
 const client=useQueryClient();return useMutation({mutationFn:async({id,pinned}:{id:string;pinned:boolean})=>{
  const {error}=await supabase.from('posts').update({is_pinned:pinned}).eq('id',id).eq('post_type','offer');if(error)throw error;
 },onSuccess:()=>{['community-posts','public-offers','posts-infinite'].forEach(k=>client.invalidateQueries({queryKey:[k]}));}});
}
export function useJoinCommunity() {
 const {user}=useAuth(); const {data:community}=useOfficialCommunity(); const client=useQueryClient();
 return useMutation({mutationFn:async()=>{
  if(!user||!community)throw new Error('Entre para participar');
  const {error}=await supabase.from('community_members').upsert({user_id:user.id,community_id:community.id},{onConflict:'community_id,user_id',ignoreDuplicates:true});if(error)throw error;
  if(user.id!==community.owner_id){const {error:followError}=await supabase.from('follows').upsert({follower_id:user.id,following_id:community.owner_id},{onConflict:'follower_id,following_id',ignoreDuplicates:true});if(followError)throw followError;}
 },onSuccess:()=>client.invalidateQueries({queryKey:['community-membership']})});
}
export function useCommunityMembership() {
 const {user}=useAuth();const {data:community}=useOfficialCommunity();return useQuery({queryKey:['community-membership',user?.id,community?.id],enabled:!!user&&!!community,queryFn:async()=>{
 const {data,error}=await supabase.from('community_members').select('user_id').eq('community_id',community!.id).eq('user_id',user!.id).maybeSingle();if(error)throw error;return !!data;
 }});
}

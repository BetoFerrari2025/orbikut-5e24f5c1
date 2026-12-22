import { Navigate, useParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { PostCard } from '@/components/PostCard';
import { Skeleton } from '@/components/ui/skeleton';
import { useTranslation } from 'react-i18next';

function usePost(postId: string | undefined, signedIn: boolean) {
  return useQuery({
    queryKey: ['post', postId],
    queryFn: async () => {
      if (!postId) return null;
      const { data, error } = await supabase
        .from('posts')
        .select('*, profiles (id, username, full_name, avatar_url)')
        .eq('id', postId)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!postId && signedIn,
  });
}

export default function Post() {
  const { postId } = useParams<{ postId: string }>();
  const { user } = useAuth();
  const { data: post, isLoading } = usePost(postId, !!user);
  const { t } = useTranslation();

  if (!user) return <Navigate replace to={`/auth?signup=1&next=${encodeURIComponent(`/post/${postId}`)}`} />;
  return (
    <main className="max-w-xl mx-auto px-4 py-8">
      {isLoading ? (
        <Skeleton className="w-full aspect-square rounded-lg" />
      ) : post ? (
        <PostCard post={post} />
      ) : (
        <p className="text-center text-muted-foreground">{t('postPage.notFound')}</p>
      )}
    </main>
  );
}

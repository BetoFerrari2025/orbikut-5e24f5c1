CREATE TABLE public.communities (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), slug text UNIQUE NOT NULL, name text NOT NULL, owner_id uuid NOT NULL REFERENCES public.profiles(id), avatar_url text);
GRANT SELECT ON public.communities TO anon, authenticated;
GRANT ALL ON public.communities TO service_role;
ALTER TABLE public.communities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public communities" ON public.communities FOR SELECT TO anon, authenticated USING (true);
CREATE INDEX communities_owner_id_idx ON public.communities(owner_id);
INSERT INTO public.communities(slug,name,owner_id) VALUES ('achadinhos-vip','Achadinhos VIP','f92999fb-de6a-495f-b10b-258fdfa3f6ea');
CREATE TABLE public.community_members (community_id uuid NOT NULL REFERENCES public.communities(id) ON DELETE CASCADE, user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE, joined_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(community_id,user_id));
GRANT SELECT,INSERT ON public.community_members TO authenticated;
GRANT ALL ON public.community_members TO service_role;
ALTER TABLE public.community_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own membership" ON public.community_members FOR SELECT TO authenticated USING (user_id=(select auth.uid()));
CREATE POLICY "Join official community" ON public.community_members FOR INSERT TO authenticated WITH CHECK (user_id=(select auth.uid()));
CREATE INDEX community_members_user_idx ON public.community_members(user_id,community_id);
ALTER TABLE public.posts ADD COLUMN post_type text NOT NULL DEFAULT 'normal', ADD COLUMN community_id uuid REFERENCES public.communities(id), ADD COLUMN offer_title text, ADD COLUMN offer_category text, ADD COLUMN original_price numeric(12,2), ADD COLUMN current_price numeric(12,2), ADD COLUMN offer_rating numeric(2,1), ADD COLUMN coupon text, ADD COLUMN is_pinned boolean NOT NULL DEFAULT false;
CREATE INDEX posts_community_feed_idx ON public.posts(community_id,is_pinned DESC,created_at DESC,id);
CREATE INDEX posts_offer_feed_idx ON public.posts(post_type,is_pinned DESC,created_at DESC,id);
CREATE OR REPLACE FUNCTION public.join_official_community() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE c public.communities;
BEGIN
 SELECT * INTO c FROM public.communities WHERE slug='achadinhos-vip';
 IF c.id IS NOT NULL THEN
 INSERT INTO public.community_members(community_id,user_id) VALUES(c.id,NEW.id) ON CONFLICT DO NOTHING;
 IF c.owner_id<>NEW.id THEN INSERT INTO public.follows(follower_id,following_id) VALUES(NEW.id,c.owner_id) ON CONFLICT DO NOTHING; END IF;
 END IF;
 RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.join_official_community() FROM public,anon,authenticated;
CREATE TRIGGER join_achadinhos_after_profile AFTER INSERT ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.join_official_community();
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 INSERT INTO public.profiles(id,username,full_name,avatar_url) VALUES(NEW.id, 'membro_'||replace(NEW.id::text,'-',''), COALESCE(NEW.raw_user_meta_data->>'full_name',''), COALESCE(NEW.raw_user_meta_data->>'avatar_url',''));
 RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.validate_offer_post() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE c public.communities; actor uuid;
BEGIN
 actor:=auth.uid();
 IF NEW.post_type NOT IN ('normal','offer') THEN RAISE EXCEPTION 'Tipo de post inválido'; END IF;
 IF NEW.post_type='offer' OR NEW.is_pinned THEN
 SELECT * INTO c FROM public.communities WHERE slug='achadinhos-vip';
 IF c.id IS NULL OR NEW.user_id<>c.owner_id OR NOT public.has_role(NEW.user_id,'admin') THEN RAISE EXCEPTION 'Só o perfil oficial publica ofertas'; END IF;
 IF actor IS NOT NULL AND actor<>c.owner_id THEN RAISE EXCEPTION 'Acesso não autorizado'; END IF;
 IF NEW.post_type<>'offer' THEN RAISE EXCEPTION 'Apenas ofertas podem ser fixadas'; END IF;
 NEW.community_id:=c.id;
 IF NEW.offer_title IS NULL OR length(trim(NEW.offer_title))=0 OR length(NEW.offer_title)>160 THEN RAISE EXCEPTION 'Informe um título de até 160 caracteres'; END IF;
 IF NEW.image_url IS NULL OR length(trim(NEW.image_url))=0 THEN RAISE EXCEPTION 'Adicione a foto do produto'; END IF;
 IF NEW.current_price IS NULL OR NEW.current_price<=0 THEN RAISE EXCEPTION 'Informe um preço atual válido'; END IF;
 IF NEW.original_price IS NOT NULL AND NEW.original_price<NEW.current_price THEN RAISE EXCEPTION 'Preço antigo deve ser maior ou igual ao atual'; END IF;
 IF NEW.offer_rating IS NOT NULL AND (NEW.offer_rating<0 OR NEW.offer_rating>5) THEN RAISE EXCEPTION 'Avaliação deve estar entre 0 e 5'; END IF;
 IF NEW.offer_category NOT IN ('beleza','casa') OR NEW.offer_category IS NULL THEN RAISE EXCEPTION 'Escolha beleza ou casa'; END IF;
 IF NEW.link_url IS NULL OR NEW.link_url !~* '^https://([a-z0-9-]+\.)*(shopee\.com\.br|shopee\.com|shope\.ee|s\.shopee\.com\.br|mercadolivre\.com\.br|mercadolivre\.com|mercadolibre\.com|meli\.la)(/|\?|#|$)' THEN RAISE EXCEPTION 'Use um link HTTPS da Shopee ou Mercado Livre'; END IF;
 NEW.link_label:='Pegar oferta';
 ELSE
 IF TG_OP='UPDATE' AND OLD.post_type='offer' THEN RAISE EXCEPTION 'Não converta uma oferta em post normal'; END IF;
 IF NEW.community_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.community_members WHERE community_id=NEW.community_id AND user_id=NEW.user_id) THEN RAISE EXCEPTION 'Entre na comunidade para publicar'; END IF;
 END IF;
 RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.validate_offer_post() FROM public,anon,authenticated;
CREATE TRIGGER validate_achadinhos_offer BEFORE INSERT OR UPDATE ON public.posts FOR EACH ROW EXECUTE FUNCTION public.validate_offer_post();
CREATE OR REPLACE FUNCTION public.notify_new_official_offer() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NEW.post_type='offer' THEN
 INSERT INTO public.notifications(user_id,actor_id,type,post_id,content)
 SELECT user_id,NEW.user_id,'offer',NEW.id,'Novo achadinho: '||NEW.offer_title FROM public.community_members WHERE community_id=NEW.community_id AND user_id<>NEW.user_id;
 END IF;
 RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.notify_new_official_offer() FROM public,anon,authenticated;
CREATE TRIGGER notify_achadinhos_offer AFTER INSERT ON public.posts FOR EACH ROW EXECUTE FUNCTION public.notify_new_official_offer();
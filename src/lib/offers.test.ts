import { describe,it,expect } from 'vitest';
import { offerSchema,compareCommunityPosts } from './offers';
import { safeDestination } from './authDestination';
const valid={title:'Produto',category:'casa' as const,currentPrice:20,originalPrice:30,link:'https://shopee.com.br/produto',pinned:false};
describe('Oferta de beleza e casa',()=>{
 it('aceita preço atual e cupom opcional',()=>expect(offerSchema.parse(valid).currentPrice).toBe(20));
 it('recusa preço atual zero',()=>expect(offerSchema.safeParse({...valid,currentPrice:0}).success).toBe(false));
 it('recusa preço antigo menor que atual',()=>expect(offerSchema.safeParse({...valid,originalPrice:10}).success).toBe(false));
 it('recusa avaliação inventada fora de 0 a 5',()=>expect(offerSchema.safeParse({...valid,rating:6}).success).toBe(false));
 it('aceita link da loja',()=>expect(offerSchema.safeParse({...valid,link:'https://mercadolivre.com.br/produto'}).success).toBe(true));
 it('recusa link disfarçado de loja',()=>expect(offerSchema.safeParse({...valid,link:'https://shopee.com.br.evil.example/produto'}).success).toBe(false));
 it('recusa links sem HTTPS',()=>expect(offerSchema.safeParse({...valid,link:'http://shopee.com.br/produto'}).success).toBe(false));
 it('fixação vem antes de ofertas não fixadas',()=>expect(compareCommunityPosts({id:'1',is_pinned:true,created_at:'2020'},{id:'2',is_pinned:false,created_at:'2026'},'official')).toBeLessThan(0));
 it('perfil oficial vem antes dos demais membros',()=>expect(compareCommunityPosts({id:'1',user_id:'official',created_at:'2020'},{id:'2',user_id:'member',created_at:'2026'},'official')).toBeLessThan(0));
 it('mais recente vem primeiro entre membros',()=>expect(compareCommunityPosts({id:'1',created_at:'2026'},{id:'2',created_at:'2020'})).toBeLessThan(0));
});
describe('retorno após login',()=>{
 it('preserva o post pretendido',()=>expect(safeDestination('/post/12345678-1234-1234-1234-123456789012')).toBe('/post/12345678-1234-1234-1234-123456789012'));
 it('recusa destino externo',()=>expect(safeDestination('//evil.example')).toBe('/'));
 it('recusa caminho desconhecido',()=>expect(safeDestination('/auth')).toBe('/'));
});

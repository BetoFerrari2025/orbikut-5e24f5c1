import { z } from 'zod';
export const COMMUNITY_LOGO = '/__l5e/assets-v1/2a288606-af02-4a72-a33a-10b185011a8a/achadinhos-logo.png';
export const offerSchema = z.object({
  title: z.string().trim().min(1, 'Informe o título').max(160),
  category: z.enum(['beleza', 'casa']),
  currentPrice: z.number().positive('Informe um preço válido'),
  originalPrice: z.number().positive().optional(),
  rating: z.number().min(0).max(5).optional(),
  coupon: z.string().trim().max(100).optional(),
  link: z.string().url().refine(value => {
    const url = new URL(value);
    return url.protocol === 'https:' && ['shopee.com.br','shopee.com','shope.ee','mercadolivre.com.br','mercadolivre.com','mercadolibre.com','meli.la'].some(host => url.hostname === host || url.hostname.endsWith('.' + host));
  }, 'Use um link HTTPS da Shopee ou Mercado Livre'),
  pinned: z.boolean().default(false),
}).refine(v => v.originalPrice === undefined || v.originalPrice >= v.currentPrice, { message: 'Preço antigo deve ser maior ou igual ao atual', path: ['originalPrice'] });
export type OfferInput = z.infer<typeof offerSchema>;
export const brl = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
export function compareCommunityPosts(a: {is_pinned?: boolean; post_type?: string; user_id?: string; created_at: string; id: string}, b: {is_pinned?: boolean; post_type?: string; user_id?: string; created_at: string; id: string}, officialOwnerId?: string) {
  return Number(!!b.is_pinned)-Number(!!a.is_pinned) || Number(!!officialOwnerId && b.user_id===officialOwnerId)-Number(!!officialOwnerId && a.user_id===officialOwnerId) || b.created_at.localeCompare(a.created_at) || b.id.localeCompare(a.id);
}

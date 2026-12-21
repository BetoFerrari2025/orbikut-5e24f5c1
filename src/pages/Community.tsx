import { CommunityFeed } from '@/components/CommunityFeed';
import { InlinePostComposer } from '@/components/InlinePostComposer';
import { useCommunityMembership } from '@/hooks/useOffers';
export default function Community(){const {data:member}=useCommunityMembership();return <div className="max-w-lg mx-auto px-4 py-6">{member&&<InlinePostComposer/>}<CommunityFeed/></div>;}

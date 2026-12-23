import { PostLauncher } from '@/components/PostLauncher';
import { CommunityWelcome } from '@/components/CommunityWelcome';
import { CommunityFeed } from '@/components/CommunityFeed';
import { InlinePostComposer } from '@/components/InlinePostComposer';
import { useCommunityMembership } from '@/hooks/useOffers';
export default function Community(){const {data:member}=useCommunityMembership();return <div className="max-w-lg mx-auto px-4 py-6"><PostLauncher/><CommunityWelcome/><CommunityFeed/></div>;}

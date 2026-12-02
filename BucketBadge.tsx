import type { BucketCoverKey } from '../types';
import { CategoryLogo, resolveBucketKind } from './CategoryLogo';

interface BucketBadgeProps {
  bucketId: string;
  coverKey?: BucketCoverKey;
  emoji?: string;
  size?: number;
}

export function BucketBadge({ bucketId, coverKey, size = 46 }: BucketBadgeProps) {
  return <CategoryLogo kind={resolveBucketKind(bucketId, coverKey)} size={size} framed />;
}

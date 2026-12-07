import { IAiFeatureUsage, IAiUsage } from "../model";

// Quotas used up in this period, and one-time trials spent where the plan gives nothing more.
// A shared quota counts once, under the feature that owns it; a feature the plan doesn't have at all
// (no quota, no trial) isn't "used up", and with AI switched off nothing is
export const getExhaustedFeatures = (usage: IAiUsage | undefined): IAiFeatureUsage[] =>
  !usage?.isEnabled
    ? []
    : usage.features.filter(
        (item) =>
          !item.quotaPool &&
          (item.limit > 0 ? item.used >= item.limit : item.trialLimit > 0 && item.trialUsed >= item.trialLimit),
      );

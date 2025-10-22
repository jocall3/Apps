// This feature is functionally identical to the AiPullRequestAssistant.
// To avoid code duplication and maintain a single source of truth,
// we will simply re-export the AiPullRequestAssistant component under this name.
import { AiPullRequestAssistant } from './AiPullRequestAssistant';
export const PrGenerator = AiPullRequestAssistant;
export default PrGenerator;

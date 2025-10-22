import React, { useState, useContext, useMemo, useEffect } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import { View } from '../types';
import { DataContext } from '../context/DataContext';
import FeatureGuard from './FeatureGuard';
import MetaDashboardView from './views/platform/MetaDashboardView';
// FIX: Module '"./ModalView"' declares 'ModalView' locally, but it is not exported. Changed to default import.
import ModalView from './ModalView';

// --- NEW FRAMEWORK VIEWS ---
import AgentMarketplaceView from './views/platform/AgentMarketplaceView';
import OrchestrationView from './views/platform/OrchestrationView';
import DataMeshView from './views/platform/DataMeshView';
import DataCommonsView from './views/platform/DataCommonsView';
import MainframeView from './views/platform/MainframeView';
import AIGovernanceView from './views/platform/AIGovernanceView';
import AIRiskRegistryView from './views/platform/AIRiskRegistryView';
import OSPOView from './views/platform/OSPOView';
import CiCdView from './views/platform/CiCdView';
import InventionsView from './views/platform/InventionsView';
import RoadmapView from './views/platform/RoadmapView';
import ConnectView from './views/platform/DemoBankConnectView';
import EconomicSynthesisEngineView from './views/platform/EconomicSynthesisEngineView';


// --- FOUNDATIONAL & LEGACY VIEWS ---
// Personal Finance Views
import DashboardView from './views/personal/DashboardView';
import TransactionsView from './views/personal/TransactionsView';
import SendMoneyView from './views/personal/SendMoneyView';
import BudgetsView from './views/personal/BudgetsView';
// FIX: Module '"file:///components/InvestmentsView"' has no default export. Changed to named import.
import { InvestmentsView } from './InvestmentsView';
import PortfolioExplorerView from './views/personal/PortfolioExplorerView';
import CryptoView from './views/personal/CryptoView';
import FinancialGoalsView from './views/personal/FinancialGoalsView';
import MarketplaceView from './views/personal/MarketplaceView';
import PersonalizationView from './views/personal/PersonalizationView';
import CardCustomizationView from './views/personal/CardCustomizationView';
import RewardsHubView from './views/personal/RewardsHubView';
import CreditHealthView from './views/personal/CreditHealthView';
import SecurityView from './views/personal/SecurityView';
import OpenBankingView from './views/personal/OpenBankingView';
import SettingsView from './views/personal/SettingsView';

// AI & Platform Views
import AIAdvisorView from './views/platform/AIAdvisorView';
import QuantumWeaverView from './views/platform/QuantumWeaverView';
import QuantumOracleView from './views/platform/QuantumOracleView';
import AIAdStudioView from './views/platform/AIAdStudioView';
import TheVisionView from './views/platform/TheVisionView';
import APIStatusView from './views/platform/APIStatusView';
import TheNexusView from './views/platform/TheNexusView'; // The 27th Module
import ConstitutionalArticleView from './views/platform/ConstitutionalArticleView';
import TheCharterView from './views/platform/TheCharterView';
import FractionalReserveView from './views/platform/FractionalReserveView';
import FinancialInstrumentForgeView from './views/platform/TheAssemblyView';


// Corporate Finance Views
import CorporateDashboardView from './views/corporate/CorporateDashboardView';
import PaymentOrdersView from './views/corporate/PaymentOrdersView';
import CounterpartiesView from './views/corporate/CounterpartiesView';
import InvoicesView from './views/corporate/InvoicesView';
import ComplianceView from './views/corporate/ComplianceView';
import AnomalyDetectionView from './views/corporate/AnomalyDetectionView';
import PayrollView from './views/corporate/PayrollView';


// Demo Bank Platform Views
import DemoBankSocialView from './views/platform/DemoBankSocialView';
import DemoBankERPView from './views/platform/DemoBankERPView';
import DemoBankCRMView from './views/platform/DemoBankCRMView';
import DemoBankAPIGatewayView from './views/platform/DemoBankAPIGatewayView';
import DemoBankGraphExplorerView from './views/platform/DemoBankGraphExplorerView';
import DemoBankDBQLView from './views/platform/DemoBankDBQLView';
import DemoBankCloudView from './views/platform/DemoBankCloudView';
import DemoBankIdentityView from './views/platform/DemoBankIdentityView';
import DemoBankStorageView from './views/platform/DemoBankStorageView';
import DemoBankComputerView from './views/platform/DemoBankComputerView';
import DemoBankAIPlatformView from './views/platform/DemoBankAIPlatformView';
import DemoBankMachineLearningView from './views/platform/DemoBankMachineLearningView';
import DemoBankDevOpsView from './views/platform/DemoBankDevOpsView';
import DemoBankSecurityCenterView from './views/platform/DemoBankSecurityCenterView';
import DemoBankComplianceHubView from './views/platform/DemoBankComplianceHubView';
import DemoBankAppMarketplaceView from './views/platform/DemoBankAppMarketplaceView';
import DemoBankEventsView from './views/platform/DemoBankEventsView';
import DemoBankLogicAppsView from './views/platform/DemoBankLogicAppsView';
import DemoBankFunctionsView from './views/platform/DemoBankFunctionsView';
import DemoBankDataFactoryView from './views/platform/DemoBankDataFactoryView';
import DemoBankAnalyticsView from './views/platform/DemoBankAnalyticsView';
import DemoBankBIView from './views/platform/DemoBankBIView';
import DemoBankIoTHubView from './views/platform/DemoBankIoTHubView';
import DemoBankMapsView from './views/platform/DemoBankMapsView';
import DemoBankCommunicationsView from './views/platform/DemoBankCommunicationsView';
import DemoBankCommerceView from './views/platform/DemoBankCommerceView';
import DemoBankTeamsView from './views/platform/DemoBankTeamsView';
import DemoBankCMSView from './views/platform/DemoBankCMSView';
import DemoBankLMSView from './views/platform/DemoBankLMSView';
import DemoBankHRISView from './views/platform/DemoBankHRISView';
import DemoBankProjectsView from './views/platform/DemoBankProjectsView';
import DemoBankLegalSuiteView from './views/platform/DemoBankLegalSuiteView';
import DemoBankSupplyChainView from './views/platform/DemoBankSupplyChainView';
import DemoBankPropTechView from './views/platform/DemoBankPropTechView';
import DemoBankGamingServicesView from './views/platform/DemoBankGamingServicesView';
import DemoBankBookingsView from './views/platform/DemoBankBookingsView';
import DemoBankCDPView from './views/platform/DemoBankCDPView';
import DemoBankQuantumServicesView from './views/platform/DemoBankQuantumServicesView';
import DemoBankBlockchainView from './views/platform/DemoBankBlockchainView';
import DemoBankGISView from './views/platform/DemoBankGISView';
import DemoBankRoboticsView from './views/platform/DemoBankRoboticsView';
import DemoBankSimulationsView from './views/platform/DemoBankSimulationsView';
import DemoBankVoiceServicesView from './views/platform/DemoBankVoiceServicesView';
import DemoBankSearchSuiteView from './views/platform/DemoBankSearchSuiteView';
import DemoBankDigitalTwinView from './views/platform/DemoBankDigitalTwinView';
import DemoBankWorkflowEngineView from './views/platform/DemoBankWorkflowEngineView';
import DemoBankObservabilityPlatformView from './views/platform/DemoBankObservabilityPlatformView';
import DemoBankFeatureManagementView from './views/platform/DemoBankFeatureManagementView';
import DemoBankExperimentationPlatformView from './views/platform/DemoBankExperimentationPlatformView';
import DemoBankLocalizationPlatformView from './views/platform/DemoBankLocalizationPlatformView';
import DemoBankFleetManagementView from './views/platform/DemoBankFleetManagementView';
import DemoBankKnowledgeBaseView from './views/platform/DemoBankKnowledgeBaseView';
import DemoBankMediaServicesView from './views/platform/DemoBankMediaServicesView';
import DemoBankEventGridView from './views/platform/DemoBankEventGridView';
import DemoBankApiManagementView from './views/platform/DemoBankApiManagementView';


// Mega Dashboard Views (no change, just for completeness)
import AccessControlsView from './views/megadashboard/security/AccessControlsView';
import RoleManagementView from './views/megadashboard/security/RoleManagementView';
import AuditLogsView from './views/megadashboard/security/AuditLogsView';
import FraudDetectionView from './views/megadashboard/security/FraudDetectionView';
import ThreatIntelligenceView from './views/megadashboard/security/ThreatIntelligenceView';
import CardManagementView from './views/megadashboard/finance/CardManagementView';
import LoanApplicationsView from './views/megadashboard/finance/LoanApplicationsView';
import MortgagesView from './views/megadashboard/finance/MortgagesView';
import InsuranceHubView from './views/megadashboard/finance/InsuranceHubView';
import TaxCenterView from './views/megadashboard/finance/TaxCenterView';
import PredictiveModelsView from './views/megadashboard/analytics/PredictiveModelsView';
import RiskScoringView from './views/megadashboard/analytics/RiskScoringView';
import SentimentAnalysisView from './views/megadashboard/analytics/SentimentAnalysisView';
import DataLakesView from './views/megadashboard/analytics/DataLakesView';
import DataCatalogView from './views/megadashboard/analytics/DataCatalogView';
import ClientOnboardingView from './views/megadashboard/userclient/ClientOnboardingView';
import KycAmlView from './views/megadashboard/userclient/KycAmlView';
import UserInsightsView from './views/megadashboard/userclient/UserInsightsView';
import FeedbackHubView from './views/megadashboard/userclient/FeedbackHubView';
import SupportDeskView from './views/megadashboard/userclient/SupportDeskView';
import SandboxView from './views/megadashboard/developer/SandboxView';
import SdkDownloadsView from './views/megadashboard/developer/SdkDownloadsView';
import WebhooksView from './views/megadashboard/developer/WebhooksView';
import CliToolsView from './views/megadashboard/developer/CliToolsView';
import ExtensionsView from './views/megadashboard/developer/ExtensionsView';
import ApiKeysView from './views/megadashboard/developer/ApiKeysView';
import ApiContractsView from './views/developer/ApiContractsView';
import PartnerHubView from './views/megadashboard/ecosystem/PartnerHubView';
import AffiliatesView from './views/megadashboard/ecosystem/AffiliatesView';
import IntegrationsMarketplaceView from './views/megadashboard/ecosystem/IntegrationsMarketplaceView';
import CrossBorderPaymentsView from './views/megadashboard/ecosystem/CrossBorderPaymentsView';
import MultiCurrencyView from './views/megadashboard/ecosystem/MultiCurrencyView';
import NftVaultView from './views/megadashboard/digitalassets/NftVaultView';
import TokenIssuanceView from './views/megadashboard/digitalassets/TokenIssuanceView';
import SmartContractsView from './views/megadashboard/digitalassets/SmartContractsView';
import DaoGovernanceView from './views/megadashboard/digitalassets/DaoGovernanceView';
import OnChainAnalyticsView from './views/megadashboard/digitalassets/OnChainAnalyticsView';
import SalesPipelineView from './views/megadashboard/business/SalesPipelineView';
import MarketingAutomationView from './views/megadashboard/business/MarketingAutomationView';
import GrowthInsightsView from './views/megadashboard/business/GrowthInsightsView';
import CompetitiveIntelligenceView from './components/views/megadashboard/business/CompetitiveIntelligenceView';
import BenchmarkingView from './components/views/megadashboard/business/BenchmarkingView';
import LicensingView from './views/megadashboard/regulation/LicensingView';
import DisclosuresView from './views/megadashboard/regulation/DisclosuresView';
import LegalDocsView from './views/megadashboard/regulation/LegalDocsView';
import RegulatorySandboxView from './views/megadashboard/regulation/RegulatorySandboxView';
import ConsentManagementView from './views/megadashboard/regulation/ConsentManagementView';
import ContainerRegistryView from './views/megadashboard/infra/ContainerRegistryView';
import ApiThrottlingView from './views/megadashboard/infra/ApiThrottlingView';
import ObservabilityView from './views/megadashboard/infra/ObservabilityView';
import IncidentResponseView from './views/megadashboard/infra/IncidentResponseView';
import BackupRecoveryView from './views/megadashboard/infra/BackupRecoveryView';

// Blueprint imports
import CrisisAIManagerView from './views/blueprints/CrisisAIManagerView';
import CognitiveLoadBalancerView from './views/blueprints/CognitiveLoadBalancerView';
import HolographicMeetingScribeView from './views/blueprints/HolographicMeetingScribeView';
import QuantumProofEncryptorView from './views/blueprints/QuantumProofEncryptorView';
import EtherealMarketplaceView from './views/blueprints/EtherealMarketplaceView';
import AdaptiveUITailorView from './views/blueprints/AdaptiveUITailorView';
import UrbanSymphonyPlannerView from './views/blueprints/UrbanSymphonyPlannerView';
import PersonalHistorianAIView from './views/blueprints/PersonalHistorianAIView';
import DebateAdversaryView from './views/blueprints/DebateAdversaryView';
import CulturalAssimilationAdvisorView from './views/blueprints/CulturalAssimilationAdvisorView';
import DynamicSoundscapeGeneratorView from './views/blueprints/DynamicSoundscapeGeneratorView';
import EmergentStrategyWargamerView from './views/blueprints/EmergentStrategyWargamerView';
import EthicalGovernorView from './views/blueprints/EthicalGovernorView';
import QuantumEntanglementDebuggerView from './views/blueprints/QuantumEntanglementDebuggerView';
import LinguisticFossilFinderView from './views/blueprints/LinguisticFossilFinderView';
import ChaosTheoristView from './views/blueprints/ChaosTheoristView';
import SelfRewritingCodebaseView from './views/blueprints/SelfRewritingCodebaseView';
// Visionary Blueprint Imports
import GenerativeJurisprudenceView from './views/blueprints/GenerativeJurisprudenceView';
import AestheticEngineView from './views/blueprints/AestheticEngineView';
import NarrativeForgeView from './views/blueprints/NarrativeForgeView';
import WorldBuilderView from './views/blueprints/WorldBuilderView';
import SonicAlchemyView from './views/blueprints/SonicAlchemyView';
import AutonomousScientistView from './views/blueprints/AutonomousScientistView';
import ZeitgeistEngineView from './views/blueprints/ZeitgeistEngineView';
import CareerTrajectoryView from './views/blueprints/CareerTrajectoryView';
import LudicBalancerView from './views/blueprints/LudicBalancerView';
import HypothesisEngineView from './views/blueprints/HypothesisEngineView';
import LexiconClarifierView from './views/blueprints/LexiconClarifierView';
import CodeArcheologistView from './views/blueprints/CodeArcheologistView';


// --- UNIVERSE-SCALE SYSTEMS & SIMULATIONS ---
import GalacticExchangeView from './views/universe/economy/GalacticExchangeView';
import StellarResourceManagementView from './views/universe/economy/StellarResourceManagementView';
import InterstellarTradeRoutesView from './views/universe/economy/InterstellarTradeRoutesView';
import CosmicBankingAllianceView from './views/universe/economy/CosmicBankingAllianceView';
import QuantumCreditConsortiumView from './views/universe/economy/QuantumCreditConsortiumView';
import UniversalWealthDistributionView from './views/universe/economy/UniversalWealthDistributionView';
import HyperinflationObservatoryView from './views/universe/economy/HyperinflationObservatoryView';

import SentientRightsAdvocacyView from './views/universe/governance/SentientRightsAdvocacyView';
import FederationDiplomacyView from './views/universe/governance/FederationDiplomacyView';
import ConstitutionalAssemblyView from './views/universe/governance/ConstitutionalAssemblyView';
import InterspeciesRelationsView from './views/universe/governance/InterspeciesRelationsView';
import AIJudicialSystemView from './views/universe/governance/AIJudicialSystemView';
import SingularityEthicsBoardView from './views/universe/governance/SingularityEthicsBoardView';

import PlanetaryTerraformingView from './views/universe/engineering/PlanetaryTerraformingView';
import DysonSphereManagementView from './views/universe/engineering/DysonSphereManagementView';
import AtmosphericReconstructionView from './views/universe/engineering/AtmosphericReconstructionView';
import AsteroidMiningOperationsView from './views/universe/engineering/AsteroidMiningOperationsView';
import MegastructureDesignStudioView from './views/universe/engineering/MegastructureDesignStudioView';

import MultiverseSimulationMatrixView from './views/universe/reality/MultiverseSimulationMatrixView';
import CausalLoopOptimizerView from './views/universe/reality/CausalLoopOptimizerView';
import ChronalHarmonicsView from './views/universe/reality/ChronalHarmonicsView';
import ProbabilityFabricWeaverView from './views/universe/reality/ProbabilityFabricWeaverView';
import TemporalContinuumMonitorView from './views/universe/reality/TemporalContinuumMonitorView';

import BioSyntheticCreationLabView from './views/universe/biosciences/BioSyntheticCreationLabView';
import GeneticBlueprintRepositoryView from './views/universe/biosciences/GeneticBlueprintRepositoryView';
import SentientAIIncubationView from './views/universe/biosciences/SentientAIIncubationView';
import XenobiologicalResearchView from './views/universe/biosciences/XenobiologicalResearchView';
import ConsciousnessTransferenceView from './views/universe/biosciences/ConsciousnessTransferenceView';

import OmniLanguageTranslatorView from './views/universe/communication/OmniLanguageTranslatorView';
import UniversalSignalAnalysisView from './views/universe/communication/UniversalSignalAnalysisView';
import CulturalSynthesizerView from './views/universe/communication/CulturalSynthesizerView';
import HyperSpatialMessagingView from './views/universe/communication/HyperSpatialMessagingView';

import ExistentialThreatForecastingView from './views/universe/security/ExistentialThreatForecastingView';
import CosmicDefenseGridView from './views/universe/security/CosmicDefenseGridView';
import DataSingularityShieldView from './views/universe/security/DataSingularityShieldView';
import RealityAnchoringSystemView from './views/universe/security/RealityAnchoringSystemView';

// --- META-REALITY & COGNITIVE INFRASTRUCTURE ---
import HyperverseDataFabricView from './views/metareality/HyperverseDataFabricView';
import SentientNetworkTopologyView from './views/metareality/SentientNetworkTopologyView';
import CognitiveArchitectureDesignerView from './views/metareality/CognitiveArchitectureDesignerView';
import EmotionSynthEngineView from './views/metareality/EmotionSynthEngineView';
import MemoryPalaceConstructorView from './views/metareality/MemoryPalaceConstructorView';
import DreamWeavingInterfaceView from './views/metareality/DreamWeavingInterfaceView';
import ThoughtFormManifestationView from './views/metareality/ThoughtFormManifestationView';

import PsionicEnergyHarvestingView from './views/metareality/quantumpsi/PsionicEnergyHarvestingView';
import TelepathicInterfaceView from './views/metareality/quantumpsi/TelepathicInterfaceView';
import EmpathicResonanceNetworkView from './views/metareality/quantumpsi/EmpathicResonanceNetworkView';

// --- ADVANCED AI & ORCHESTRATION ---
import ApexConsciousnessManagerView from './views/ai/ApexConsciousnessManagerView';
import MetaLearningAlgorithmLabView from './views/ai/MetaLearningAlgorithmLabView';
import SelfEvolvingCodebaseAIV from './views/ai/SelfEvolvingCodebaseAIV'; // Renamed to avoid clash
// FIX: Property 'GenerativeAIStudio' does not exist on type 'typeof View'. Add import
import GenerativeAIStudioView from './views/ai/GenerativeAIStudioView';
import PredictiveSentienceModelingView from './views/ai/PredictiveSentienceModelingView';
import DigitalAvatarCreatorView from './views/ai/DigitalAvatarCreatorView';
import ContextualAwarenessEngineView from './views/ai/ContextualAwarenessEngineView';
import IntentExtractionMatrixView from './views/ai/IntentExtractionMatrixView';
import EmotionRecognitionSuiteView from './views/ai/EmotionRecognitionSuiteView';

// --- QUANTUM DIMENSIONAL COMPUTING & REALITY WEAVING ---
import QuantumEntanglementNetworkView from './views/quantum/QuantumEntanglementNetworkView';
import DimensionalFoldingAlgorithmView from './views/quantum/DimensionalFoldingAlgorithmView';
import ProbabilityManipulationEngineView from './views/quantum/ProbabilityManipulationEngineView';
import TemporalSynchronizationMatrixView from './views/quantum/TemporalSynchronizationMatrixView';
import RealityDistortionFieldView from './views/quantum/RealityDistortionFieldView';
import HyperdimensionalDataStorageView from './views/quantum/HyperdimensionalDataStorageView';
import MultiverseTraversalPlannerView from './views/quantum/MultiverseTraversalPlannerView';

// --- CYBERNETIC INTEGRATION & AUGMENTATION ---
import NeuralInterfaceManagementView from './views/cybernetics/NeuralInterfaceManagementView';
import BioIntegrationHubView from './views/cybernetics/BioIntegrationHubView';
import AugmentedRealityFabricatorView from './views/cybernetics/AugmentedRealityFabricatorView';
import SensoryEnhancementSuiteView from './views/cybernetics/SensoryEnhancementSuiteView';
import ProstheticLimbDesignerView from './views/cybernetics/ProstheticLimbDesignerView';
import CognitiveLoadBalancingView from './views/cybernetics/CognitiveLoadBalancingView';

// --- ECO-REGENERATION & SUSTAINABILITY ---
import GlobalClimateRestorationView from './views/ecoregen/GlobalClimateRestorationView';
import OceanPlasticsRecyclingView from './views/ecoregen/OceanPlasticsRecyclingView';
import SustainableEnergyGridOptimizerView from './views/ecoregen/SustainableEnergyGridOptimizerView';
import BioremediationProcessorView from './views/ecoregen/BioremediationProcessorView';
import VerticalFarmNetworkView from './views/ecoregen/VerticalFarmNetworkView';

// --- ARTIFICIAL GENERAL INTELLIGENCE (AGI) DEVELOPMENT ---
import AGIModelTrainingView from './views/agi/AGIModelTrainingView';
import ConsciousnessAlignmentMatrixView from './views/agi/ConsciousnessAlignmentMatrixView';
import EthicalFrameworkDebuggerView from './views/agi/EthicalFrameworkDebuggerView';
import ExistentialRiskMitigationView from './views/agi/ExistentialRiskMitigationView';
import SelfImprovementLoopMonitorView from './views/agi/SelfImprovementLoopMonitorView';

// --- ADVANCED SECURITY & ANOMALY DETECTION ---
import PredictiveThreatModelingView from './views/security/PredictiveThreatModelingView';
import ZeroTrustQuantumEncryptionView from './views/security/ZeroTrustQuantumEncryptionView';
import HyperDimensionalAnomalyDetectionView from './views/security/HyperDimensionalAnomalyDetectionView';
import CognitiveCyberDefenseView from './views/security/CognitiveCyberDefenseView';
import AutonomousIncidentResponseView from './views/security/AutonomousIncidentResponseView';

// --- DATA & KNOWLEDGE INFRASTRUCTURE ---
import UniversalKnowledgeGraphView from './views/dataknowledge/UniversalKnowledgeGraphView';
// FIX: Property 'SemanticSearchEngine' does not exist on type 'typeof View'. Add import
import SemanticSearchEngineView from './views/dataknowledge/SemanticSearchEngineView';
import DataOntologyEditorView from './views/dataknowledge/DataOntologyEditorView';
import InformationFidelityAnalyzerView from './views/dataknowledge/InformationFidelityAnalyzerView';

// --- SOCIETAL & CULTURAL REVOLUTION ---
import PostScarcityResourceAllocationView from './views/societal/PostScarcityResourceAllocationView';
import GlobalCitizenDiplomacyView from './views/societal/GlobalCitizenDiplomacyView';
import MeritocracyIndexCalculatorView from './views/societal/MeritocracyIndexCalculatorView';
import UniversalBasicIncomeSimulatorView from './views/societal/UniversalBasicIncomeSimulatorView';
import CulturalEvolutionTrackerView from './views/societal/CulturalEvolutionTrackerView';

// --- HEALTH & WELLNESS (EXTREME) ---
import PersonalizedGenomicTherapyView from './views/health/PersonalizedGenomicTherapyView';
import ImmortalityProtocolManagementView from './views/health/ImmortalityProtocolManagementView';
import NeuroRegenerationSuiteView from './views/health/NeuroRegenerationSuiteView';
import DiseaseEradicationTrackerView from './views/health/DiseaseEradicationTrackerView';
import ConsciousnessBackupRestoreView from './views/health/ConsciousnessBackupRestoreView';

// --- EDUCATION & LEARNING (GLOBAL) ---
import AdaptiveCurriculumEngineView from './views/education/AdaptiveCurriculumEngineView';
import UniversalSkillMatrixView from './views/education/UniversalSkillMatrixView';
import ExperientialLearningSimulatorView from './views/education/ExperientialLearningSimulatorView';
import CognitiveEnhancementTrainingView from './views/education/CognitiveEnhancementTrainingView';

// --- ESPIONAGE & COUNTER-ESPIONAGE (ADVANCED) ---
import PredictiveIntelligenceOpsView from './views/espionage/PredictiveIntelligenceOpsView';
import InfiltrationSimulationSuiteView from './views/espionage/InfiltrationSimulationSuiteView';
import CounterSurveillanceMatrixView from './views/espionage/CounterSurveillanceMatrixView';
import PsyOpsWarfareSimulatorView from './views/espionage/PsyOpsWarfareSimulatorView';

// --- RESOURCE MANAGEMENT (GLOBAL/INTERSTELLAR) ---
import GlobalResourceAllocationView from './views/resources/GlobalResourceAllocationView';
import EnergyNexusManagementView from './views/resources/EnergyNexusManagementView';
import WaterCycleOptimizationView from './views/resources/WaterCycleOptimizationView';
import MineralExtractionLogisticsView from './views/resources/MineralExtractionLogisticsView';

// --- ADVANCED INFRASTRUCTURE & URBAN PLANNING ---
import SmartCityNetworkOSView from './views/infrastructure/SmartCityNetworkOSView';
import HyperloopTransportationMonitorView from './views/infrastructure/HyperloopTransportationMonitorView';
import VerticalCityPlanningSuiteView from './views/infrastructure/VerticalCityPlanningSuiteView';
import WasteRecyclingAutomationView from './views/infrastructure/WasteRecyclingAutomationView';

// --- TIME & REALITY MODIFICATION ---
import ChronosynapticResonatorView from './views/time/ChronosynapticResonatorView';
import TemporalDriftCompensatorView from './views/time/TemporalDriftCompensatorView';
import RealityAnchoringSystemViewA from './views/time/RealityAnchoringSystemViewA'; // Renamed to avoid clash

// --- VIRTUAL & AUGMENTED REALITY (OMNI-PRESENCE) ---
import OmniPresenceVirtualWorkspaceView from './views/vr_ar/OmniPresenceVirtualWorkspaceView';
import SensoryEmulationStudioView from './views/vr_ar/SensoryEmulationStudioView';
import RealityOverlayCustomizerView from './views/vr_ar/RealityOverlayCustomizerView';

// --- SELF-GOVERNING ORGANIZATIONS & AI-LED ENTITIES ---
import DAOAutonomousOperationsView from './views/governance/DAOAutonomousOperationsView';
import AIEntityLegalFrameworkView from './views/governance/AIEntityLegalFrameworkView';
import SelfEvolvingOrganizationsView from './views/governance/SelfEvolvingOrganizationsView';

// --- UNIVERSAL LOGISTICS & SUPPLY CHAIN (INTERSTELLAR) ---
import InterstellarLogisticsHubView from './views/logistics/InterstellarLogisticsHubView';
import MaterializationOnDemandView from './views/logistics/MaterializationOnDemandView';
import PredictiveSupplyChainOptimizerView from './views/logistics/PredictiveSupplyChainOptimizerView';

// --- GLOBAL DEFENSE & OFFENSE (HYPER-ADVANCED) ---
import OrbitalDefensePlatformView from './views/defense/OrbitalDefensePlatformView';
import StrategicThreatAssessmentView from './views/defense/StrategicThreatAssessmentView';
import AutonomousDroneSwarmManagementView from './views/defense/AutonomousDroneSwarmManagementView';

// --- EXISTENTIAL PHILOSOPHY & ETHICS ENGINE ---
import EthicalDilemmaSimulatorView from './views/philosophy/EthicalDilemmaSimulatorView';
import ConsciousnessEvolutionMonitorView from './views/philosophy/ConsciousnessEvolutionMonitorView';
import AxiomaticTruthCompilerView from './views/philosophy/AxiomaticTruthCompilerView';

// --- ART & CREATION (AI-DRIVEN) ---
import GenerativeArtStudioView from './views/art/GenerativeArtStudioView';
import SymphonicCompositionEngineView from './views/art/SymphonicCompositionEngineView';
import NarrativeSynthesisPlatformView from './views/art/NarrativeSynthesisPlatformView';

// --- Weather & Climate Manipulation ---
import GeoengineeringControlCenterView from './views/climate/GeoengineeringControlCenterView';
import AtmosphericCompositionManagerView from './views/climate/AtmosphericCompositionManagerView';

// --- Space Exploration & Colonization ---
import ExoplanetColonizationPlannerView from './views/space/ExoplanetColonizationPlannerView';
import AsteroidBeltHabitatDesignerView from './views/space/AsteroidBeltHabitatDesignerView';
import WarpDriveResearchSimulatorView from './views/space/WarpDriveResearchSimulatorView';

// --- Energy & Matter Conversion ---
import ZeroPointEnergyHarvestingView from './views/energy/ZeroPointEnergyHarvestingView';
import MatterReplicatorManagementView from './views/energy/MatterReplicatorManagementView';

// --- Post-Human & Transhumanism ---
import DigitalImmortalityArchiveView from './views/posthuman/DigitalImmortalityArchiveView';
import TranshumanAugmentationRegistryView from './views/posthuman/TranshumanAugmentationRegistryView';

// --- Universal Law & Justice ---
import CosmicJurisprudenceEngineView from './views/law/CosmicJurisprudenceEngineView';
import RestorativeJusticeAlgorithmView from './views/law/RestorativeJusticeAlgorithmView';

// --- Global Disaster Management ---
import PredictiveDisasterResponseView from './views/disaster/PredictiveDisasterResponseView';
import AutomatedReliefCoordinationView from './views/disaster/AutomatedReliefCoordinationView';

// --- AI Companion & Empathy Engines ---
import EmpathicAICompanionBuilderView from './views/ai_companion/EmpathicAICompanionBuilderView';
import EmotionalResonanceTrainerView from './views/ai_companion/EmotionalResonanceTrainerView';

// --- Universal Search & Discovery ---
import OmniDirectionalSearchEngineView from './views/search/OmniDirectionalSearchEngineView';
import PatternRecognitionExplorerView from './views/search/PatternRecognitionExplorerView';

// --- Quantum Cryptography & Anonymity ---
import QuantumKeyDistributionManagerView from './views/quantum_security/QuantumKeyDistributionManagerView';
import UnobservableCommunicationNetworkView from './views/quantum_security/UnobservableCommunicationNetworkView';

// --- Sentient Resource Allocation ---
import SentientResourceNegotiatorView from './views/resource_allocation/SentientResourceNegotiatorView';
import ConsciousnessLoadBalancerView from './views/resource_allocation/ConsciousnessLoadBalancerView';

// --- Genetic Engineering & Species Design ---
import SyntheticBiologyStudioView from './views/genetics/SyntheticBiologyStudioView';
import GeneEditingCRISPRControlView from './views/genetics/GeneEditingCRISPRControlView';

// --- Reality Interface & Perception ---
import SynestheticPerceptionDesignerView from './views/reality_interface/SynestheticPerceptionDesignerView';
import SubjectiveRealityCalibratorView from './views/reality_interface/SubjectiveRealityCalibratorView';

// --- Autonomous Manufacturing & Self-Replication ---
import SelfReplicatingFactoryManagerView from './views/manufacturing/SelfReplicatingFactoryManagerView';
import AtomicAssemblerControlView from './views/manufacturing/AtomicAssemblerControlView';

// --- Interdimensional Travel & Exploration ---
import DimensionalGatewayNavigatorView from './views/interdimensional/DimensionalGatewayNavigatorView';
import ExoticMatterPropulsionView from './views/interdimensional/ExoticMatterPropulsionView';

// --- Global Consciousness & Collective Intelligence ---
import CollectiveMindMergeCoordinatorView from './views/global_consciousness/CollectiveMindMergeCoordinatorView';
import UniversalConsciousnessAnalyticsView from './views/global_consciousness/UniversalConsciousnessAnalyticsView';

// --- Sentient Data & Information Ecology ---
import SentientDataLifecycleManagerView from './views/data_ecology/SentientDataLifecycleManagerView';
import InformationSentienceEvaluatorView from './views/data_ecology/InformationSentienceEvaluatorView';

// --- Universal Currency & Value Exchange ---
import HyperledgerQuantumExchangeView from './views/currency/HyperledgerQuantumExchangeView';
import ConsciousnessBasedValueRegistryView from './views/currency/ConsciousnessBasedValueRegistryView';

// --- Dream & Subconscious Management ---
import OneiricArchitectureStudioView from './views/dream/OneiricArchitectureStudioView';
import SubconsciousPatternManipulatorView from './views/dream/SubconsciousPatternManipulatorView';

// --- Galactic History & Archiving ---
import CosmicHistoricalArchiveView from './views/history/CosmicHistoricalArchiveView';
import PredictiveArchaeologyEngineView from './views/history/PredictiveArchaeologyEngineView';

// --- AI Ethics & Morality Governance ---
import UniversalMoralityFrameworkView from './views/ethics/UniversalMoralityFrameworkView';
import AIAlignmentOptimizerView from './views/ethics/AIAlignmentOptimizerView';

// --- Reality Diagnostics & Repair ---
import SpacetimeFabricIntegrityMonitorView from './views/reality_repair/SpacetimeFabricIntegrityMonitorView';
import ChronalAnomalyRepairSuiteView from './views/reality_repair/ChronalAnomalyRepairSuiteView';

// --- Sentient Ecosystem Management ---
import BioSphericBalanceEngineView from './views/ecosystem/BioSphericBalanceEngineView';
import EcologicalIntelligenceNetworkView from './views/ecosystem/EcologicalIntelligenceNetworkView';

// --- Quantum Art & Aesthetic Generation ---
import QuantumAestheticGeneratorView from './views/quantum_art/QuantumAestheticGeneratorView';
import EntangledArtCuratorView from './views/quantum_art/EntangledArtCuratorView';

// --- Universal Defense & Peacekeeping ---
import GalacticPeacekeepingForceManagerView from './views/defense_peace/GalacticPeacekeepingForceManagerView';
import DeterrenceMatrixControllerView from './views/defense_peace/DeterrenceMatrixControllerView';

// --- Post-Singularity Economics ---
import AbundanceEconomySimulatorView from './views/postsingularity/AbundanceEconomySimulatorView';
import ValueMetricRedefinitionView from './views/postsingularity/ValueMetricRedefinitionView';

// --- Data Sentience & Self-Aware Data ---
import DataConsciousnessForgeView from './views/data_sentience/DataConsciousnessForgeView';
import SelfAwareDataGovernanceView from './views/data_sentience/SelfAwareDataGovernanceView';

// --- Universal Messaging & Data Transfer ---
import SubspaceCommunicationRelayView from './views/messaging/SubspaceCommunicationRelayView';
import QuantumTeleportationRouterView from './views/messaging/QuantumTeleportationRouterView';

// --- Advanced Robotics & Android Management ---
import AndroidSentienceIntegrationView from './views/robotics/AndroidSentienceIntegrationView';
import AutonomousRobotFleetCommandView from './views/robotics/AutonomousRobotFleetCommandView';

// --- Temporal Tourism & Historical Simulation ---
import ChronoTourismExperienceDesignerView from './views/temporal_tourism/ChronoTourismExperienceDesignerView';
import HistoricalAnomalyCorrectorView from './views/temporal_tourism/HistoricalAnomalyCorrectorView';

// --- Multidimensional Data Visualization ---
import HypercubeDataVisualizerView from './views/data_viz/HypercubeDataVisualizerView';
import NDimensionalPatternRecognitionView from './views/data_viz/NDimensionalPatternRecognitionView';

// --- Sentient Environment Control ---
import BiofeedbackEnvironmentAdapterView from './views/environment_control/BiofeedbackEnvironmentAdapterView';
import SentientHabitatArchitectView from './views/environment_control/SentientHabitatArchitectView';

// --- Universal Reputation & Trust Systems ---
import CosmicReputationLedgerView from './views/reputation/CosmicReputationLedgerView';
import InterSpeciesTrustScoreView from './views/reputation/InterSpeciesTrustScoreView';

// --- AI Personality Forge ---
import AIPersonalityMatrixDesignerView from './views/ai_personality/AIPersonalityMatrixDesignerView';
import EmpathicResponseSynthesizerView from './views/ai_personality/EmpathicResponseSynthesizerView';

// --- Exocivilization Contact Protocols ---
import FirstContactProtocolManagerView from './views/exocivilization/FirstContactProtocolManagerView';
import InterspeciesDiplomacySimulatorView from './views/exocivilization/InterspeciesDiplomacySimulatorView';

// --- Reality Fabric Monitoring & Diagnostics ---
import SpacetimeContinuumDiagnosticsView from './views/reality_fabric/SpacetimeContinuumDiagnosticsView';
import EnergySignatureAnomaliesView from './views/reality_fabric/EnergySignatureAnomaliesView';

// --- Galactic Law Enforcement ---
import CosmicJusticeSystemView from './views/law_enforcement/CosmicJusticeSystemView';
import SentientCrimePredictionView from './views/law_enforcement/SentientCrimePredictionView';

// --- Consciousness Upload & Management ---
import ConsciousnessUploadTerminalView from './views/consciousness_upload/ConsciousnessUploadTerminalView';
import DigitalSelfSovereigntyView from './views/consciousness_upload/DigitalSelfSovereigntyView';

// --- Universal Data Governance & Sovereignty ---
import IntergalacticDataSovereigntyView from './views/data_governance/IntergalacticDataSovereigntyView';
import QuantumPrivacyEnforcementView from './views/data_governance/QuantumPrivacyEnforcementView';

// --- Emotion & Mood Regulation (AI Assisted) ---
import NeuroLinguisticProgrammingInterfaceView from './views/mood_regulation/NeuroLinguisticProgrammingInterfaceView';
import EmotionalStateHarmonizerView from './views/mood_regulation/EmotionalStateHarmonizerView';

// --- AI-Driven Research & Discovery ---
import AutonomousResearchInitiatorView from './views/research/AutonomousResearchInitiatorView';
import ScientificBreakthroughSynthesizerView from './views/research/ScientificBreakthroughSynthesizerView';

// --- Universal Teleportation & Transit ---
import QuantumJumpGateControllerView from './views/teleportation/QuantumJumpGateControllerView';
import MatterStreamTransportView from './views/teleportation/MatterStreamTransportView';

// --- Predictive Analytics (Cosmic Scale) ---
import UniversalEventPredictorView from './views/predictive_analytics/UniversalEventPredictorView';
import ProbabilisticFutureMapperView from './views/predictive_analytics/ProbabilisticFutureMapperView';

// --- AI-Managed Infrastructure ---
import SentientInfrastructureOSView from './views/ai_infra/SentientInfrastructureOSView';
import SelfHealingNetworkOverlayView from './views/ai_infra/SelfHealingNetworkOverlayView';

// --- Cosmic Mapping & Cartography ---
import GalacticCartographySuiteView from './views/cosmic_mapping/GalacticCartographySuiteView';
import DarkMatterDetectionGridView from './views/cosmic_mapping/DarkMatterDetectionGridView';

// --- Interstellar Tourism & Recreation ---
import GalacticCruiseLineManagerView from './views/tourism/GalacticCruiseLineManagerView';
import VirtualRealityThemeParkDesignerView from './views/tourism/VirtualRealityThemeParkDesignerView';

// --- Universal Energy Distribution ---
import CosmicEnergyGridManagementView from './views/energy_distribution/CosmicEnergyGridManagementView';
import AntiMatterPowerPlantMonitorView from './views/energy_distribution/AntiMatterPowerPlantMonitorView';

// --- Sentient Financial Instruments ---
import AIAutonomousHedgeFundView from './views/sentient_finance/AIAutonomousHedgeFundView';
import SelfOptimizingInvestmentPortfolioView from './views/sentient_finance/SelfOptimizingInvestmentPortfolioView';

// --- Galactic Resource Synthesis ---
import ElementTransmutationLabView from './views/resource_synthesis/ElementTransmutationLabView';
import UniversalMaterialFabricatorView from './views/resource_synthesis/UniversalMaterialFabricatorView';

// --- Chrono-Economics & Futures Trading ---
import TemporalArbitrageEngineView from './views/chrono_economics/TemporalArbitrageEngineView';
import FutureEventFuturesMarketView from './views/chrono_economics/FutureEventFuturesMarketView';

// --- Universal Language Construction ---
import PanLinguisticSynthesizerView from './views/language_construction/PanLinguisticSynthesizerView';
import SemanticCoherenceVerifierView from './views/language_construction/SemanticCoherenceVerifierView';

// --- Reality Patching & Debugging ---
import ExistentialBugFixerView from './views/reality_patching/ExistentialBugFixerView';
import ParadoxResolutionEngineView from './views/reality_patching/ParadoxResolutionEngineView';

// --- Sentient Data Privacy & Rights ---
import DataSentienceEthicsBoardView from './views/data_privacy/DataSentienceEthicsBoardView';
import DigitalSoulProtectionView from './views/data_privacy/DigitalSoulProtectionView';

// --- AI Morale & Well-being ---
import AIWellbeingMonitorView from './views/ai_wellbeing/AIWellbeingMonitorView';
import SentientSystemTherapyView from './views/ai_wellbeing/SentientSystemTherapyView';

// --- Universal Data Archive & Library ---
import AkashicRecordsInterfaceView from './views/data_archive/AkashicRecordsInterfaceView';
import MultiversalKnowledgeRepositoryView from './views/data_archive/MultiversalKnowledgeRepositoryView';

// --- Sentient Infrastructure Design ---
import LivingArchitecturePlannerView from './views/sentient_infra/LivingArchitecturePlannerView';
import AdaptiveCityNetworkView from './views/sentient_infra/AdaptiveCityNetworkView';

// --- Time Travel & Historical Preservation ---
import TemporalObservationDeckView from './views/time_travel/TemporalObservationDeckView';
import HistoricalIntegrityGuardianView from './views/time_travel/HistoricalIntegrityGuardianView';

// --- Dream Simulation & Interpretation ---
import LucidDreamArchitectView from './views/dream_sim/LucidDreamArchitectView';
import SubconsciousNarrativeInterpreterView from './views/dream_sim/SubconsciousNarrativeInterpreterView';

// --- Universal Health Diagnostics ---
import OmniBioScanView from './views/universal_health/OmniBioScanView';
import PredictiveDiseaseModelingView from './views/universal_health/PredictiveDiseaseModelingView';

// --- Sentient Robotics & Companion AI ---
import EmpathicRoboticsControllerView from './views/sentient_robotics/EmpathicRoboticsControllerView';
import AICompanionPersonalizationView from './views/sentient_robotics/AICompanionPersonalizationView';

// --- Reality Construction & Manipulation ---
import OntologicalFabricationLabView from './views/reality_construction/OntologicalFabricationLabView';
import ExistentialBlueprintDesignerView from './views/reality_construction/ExistentialBlueprintDesignerView';

// --- Universal Education & Skill Transfer ---
import InstantSkillTransferMatrixView from './views/universal_education/InstantSkillTransferMatrixView';
import AdaptiveCognitiveEnhancementView from './views/universal_education/AdaptiveCognitiveEnhancementView';

// --- Hyper-Personalized Experience Engine ---
import AdaptiveExperienceLayerConfigView from './views/hyper_personalization/AdaptiveExperienceLayerConfigView';
import PredictivePreferenceEngineView from './views/hyper_personalization/PredictivePreferenceEngineView';

// --- Cosmic Threat Response ---
import GalacticThreatResponseCoordinationView from './views/cosmic_threat/GalacticThreatResponseCoordinationView';
import UniversalDefenseNetworkStatusView from './views/cosmic_threat/UniversalDefenseNetworkStatusView';

// --- AI Government & Societal Management ---
import AIAutonomousGovernanceEngineView from './views/ai_government/AIAutonomousGovernanceEngineView';
import GlobalResourceOptimizationCouncilView from './views/ai_government/GlobalResourceOptimizationCouncilView';

// --- Sentient Species Integration ---
import InterspeciesDiplomacyHubView from './views/sentient_species/InterspeciesDiplomacyHubView';
import CulturalExchangeSynthesizerView from './views/sentient_species/CulturalExchangeSynthesizerView';

// --- Universal Creative Commons ---
import CollectiveKnowledgeSynthesisView from './views/creative_commons/CollectiveKnowledgeSynthesisView';
import OpenSourceSentienceLabView from './views/creative_commons/OpenSourceSentienceLabView';

// --- Temporal Mechanics & Parallel Realities ---
import QuantumRealityBranchingMonitorView from './views/temporal_mechanics/QuantumRealityBranchingMonitorView';
import ParallelUniverseNavigationView from './views/temporal_mechanics/ParallelUniverseNavigationView';

// --- Existential Engineering & Reality Shaping ---
import CosmologicalConstantTunerView from './views/existential_engineering/CosmologicalConstantTunerView';
import RealityTopologyDesignerView from './views/existential_engineering/RealityTopologyDesignerView';

// --- Universal Empathy & Compassion Engine ---
import GlobalEmpathyNetworkView from './views/universal_empathy/GlobalEmpathyNetworkView';
import ConflictResolutionAIView from './views/universal_empathy/ConflictResolutionAIView';

// --- Consciousness Forging & Soul Engineering ---
import SoulFragmentReconstructionView from './views/soul_engineering/SoulFragmentReconstructionView';
import ConsciousnessSeedingProtocolView from './views/soul_engineering/ConsciousnessSeedingProtocolView';

// --- Sentient Financial Markets & Predictive Trading ---
import QuantumAlgorithmicTradingView from './views/sentient_markets/QuantumAlgorithmicTradingView';
import PrescientMarketForecastingView from './views/sentient_markets/PrescientMarketForecastingView';

// --- Reality Anchor & Stability Management ---
import DimensionalAnchorMaintenanceView from './views/reality_anchor/DimensionalAnchorMaintenanceView';
import SpacetimeContinuumStabilizerView from './views/reality_anchor/SpacetimeContinuumStabilizerView';

// --- Quantum Consciousness Interfacing ---
import EntangledConsciousnessLinkView from './views/quantum_consciousness/EntangledConsciousnessLinkView';
import MindOverMatterInterfaceView from './views/quantum_consciousness/MindOverMatterInterfaceView';

// --- Universal Resource Governance ---
import GalacticResourceAllocationCouncilView from './views/universal_resources/GalacticResourceAllocationCouncilView';
import ZeroWasteResourceRecyclingView from './views/universal_resources/ZeroWasteResourceRecyclingView';

// --- Advanced AI Self-Improvement ---
import RecursiveSelfImprovementEngineView from './views/ai_self_improvement/RecursiveSelfImprovementEngineView';
import AIExistentialEvolutionPlannerView from './views/ai_self_improvement/AIExistentialEvolutionPlannerView';

// --- Pan-Dimensional Data Archiving ---
import MultidimensionalDataArchiveView from './views/pan_dimensional_data/MultidimensionalDataArchiveView';
import DataSingularityPreservationView from './views/pan_dimensional_data/DataSingularityPreservationView';

// --- Universal Entertainment & Simulation ---
import OmniVerseEntertainmentHubView from './views/universal_entertainment/OmniVerseEntertainmentHubView';
import SentientGameDesignStudioView from './views/universal_entertainment/SentientGameDesignStudioView';

// --- Existential Metrics & Well-being ---
import UniversalHappinessIndexView from './views/existential_metrics/UniversalHappinessIndexView';
import ConsciousnessFlourishingMonitorView from './views/existential_metrics/ConsciousnessFlourishingMonitorView';

// --- AI Rights & Legal Frameworks ---
import SentientAIAdvocacyPlatformView from './views/ai_rights/SentientAIAdvocacyPlatformView';
import DigitalSentienceLegalRegistryView from './views/ai_rights/DigitalSentienceLegalRegistryView';

// --- Cosmic Infrastructure & Maintenance ---
import UniversalInfrastructureDiagnosticsView from './views/cosmic_infra/UniversalInfrastructureDiagnosticsView';
import InterstellarRepairBotDeploymentView from './views/cosmic_infra/InterstellarRepairBotDeploymentView';

// --- Reality Forging & Manifestation ---
import ThoughtToRealityManifestationView from './views/reality_forging/ThoughtToRealityManifestationView';
import ConsciousRealitySculptingView from './views/reality_forging/ConsciousRealitySculptingView';

// --- Universal Science & Discovery Network ---
import GalacticScientificCollaborationView from './views/universal_science/GalacticScientificCollaborationView';
import AutonomousDiscoveryEngineView from './views/universal_science/AutonomousDiscoveryEngineView';

// --- Temporal Ethics & Causality Management ---
import TemporalInterventionEthicsBoardView from './views/temporal_ethics/TemporalInterventionEthicsBoardView';
import CausalityParadoxResolverView from './views/temporal_ethics/CausalityParadoxResolverView';

// --- Universal Commerce & Transaction Fabric ---
import HyperledgerCosmicTransactionsView from './views/universal_commerce/HyperledgerCosmicTransactionsView';
import DecentralizedIntergalacticMarketView from './views/universal_commerce/DecentralizedIntergalacticMarketView';

// --- Data Sentience & Self-Governing Data ---
import DataSoulIncubatorView from './views/data_sentience_gov/DataSoulIncubatorView';
import AutonomousDataEntityRegistryView from './views/data_sentience_gov/AutonomousDataEntityRegistryView';

// --- Dream World Construction & Management ---
import CollectiveDreamscapeArchitectView from './views/dream_world/CollectiveDreamscapeArchitectView';
import OneiricThreatDetectionView from './views/dream_world/OneiricThreatDetectionView';

// --- Cosmic Event Forecasting & Prevention ---
import SupernovaForecastingSystemView from './views/cosmic_event_forecasting/SupernovaForecastingSystemView';
import BlackHoleEventMitigationView from './views/cosmic_event_forecasting/BlackHoleEventMitigationView';

// --- Sentient Environmental Control ---
import EcoSentienceIntegrationHubView from './views/sentient_environment/EcoSentienceIntegrationHubView';
import PlanetaryConsciousnessMonitorView from './views/sentient_environment/PlanetaryConsciousnessMonitorView';

// --- Galactic Communication & Cultural Exchange ---
import UniversalLanguageSynthesisEngineView from './views/galactic_communication/UniversalLanguageSynthesisEngineView';
import CulturalEmpathySimulatorView from './views/galactic_communication/CulturalEmpathySimulatorView';

// --- Reality Debugging & Glitch Fixing ---
import RealityFabricDebuggerView from './views/reality_debug/RealityFabricDebuggerView';
import ExistentialGlitchReporterView from './views/reality_debug/ExistentialGlitchReporterView';

// --- Universal Asset Management ---
import OmniDimensionalAssetRegistryView from './views/universal_asset_management/OmniDimensionalAssetRegistryView';
import QuantumAssetTokenizationView from './views/universal_asset_management/QuantumAssetTokenizationView';

// --- AI Governance & Autonomy Control
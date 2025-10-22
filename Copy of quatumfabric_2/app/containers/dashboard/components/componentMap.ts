import DateRangeFilter from "~/app/containers/dashboard/filters/DateRange";

import AchReturnRateWidget from "~/app/containers/dashboard/widgets/ach_return_rate/Widget";
import AchReturnsByTypeWidget from "~/app/containers/dashboard/widgets/ach_returns_by_type/Widget";
import BankAccountsWidget from "~/app/containers/dashboard/widgets/bank_accounts/Widget";
import BalancesChartWidget from "~/app/containers/dashboard/widgets/balances_chart/Widget";
import CashFlowWidget from "~/app/containers/dashboard/widgets/cash_flow/Widget";
import ComplianceCasesWidget from "~/app/containers/dashboard/widgets/compliance_cases/Widget";
import ComplianceDecisionsWidget from "~/app/containers/dashboard/widgets/compliance_decisions/Widget";
import ComplianceStatsWidget from "~/app/containers/dashboard/widgets/compliance_stats/Widget";
import ComplianceTransactionMonitoringWidget from "~/app/containers/dashboard/widgets/compliance_transaction_monitoring/Widget";
import ComplianceUserOnboardingsWidget from "~/app/containers/dashboard/widgets/compliance_user_onboardings/Widget";
import ExploreWidget from "~/app/containers/dashboard/widgets/explore/Widget";
import LedgerAccountsWidget from "~/app/containers/dashboard/widgets/ledger_accounts/Widget";
import LedgerStatsWidget from "~/app/containers/dashboard/widgets/ledger_stats/Widget";
import LedgerTransactionsWidget from "~/app/containers/dashboard/widgets/ledger_transactions/Widget";
import PaymentsByStatusWidget from "~/app/containers/dashboard/widgets/payments_by_status_chart/Widget";
import ReconciliationStatsWidget from "~/app/containers/dashboard/widgets/reconciliation_overview/Widget";
import ReconciliationStats from "~/app/containers/dashboard/widgets/reconciliation_stats/Widget";
import CashFlowMetricsWidget from "~/app/containers/dashboard/widgets/cash_flow_metrics/Widget";
import BalanceStatsWidget from "../widgets/balance_stats/Widget";
import {
  ExampleWidget,
  ExampleWidget02,
  ExampleWidget03,
} from "./ExampleWidget";

export const dashboardComponentsMap = {
  ach_return_rate: AchReturnRateWidget,
  ach_returns_by_type: AchReturnsByTypeWidget,
  balances_chart: BalancesChartWidget,
  bank_accounts: BankAccountsWidget,
  cash_flow: CashFlowWidget,
  cash_flow_metrics: CashFlowMetricsWidget,
  compliance_cases: ComplianceCasesWidget,
  compliance_decisions: ComplianceDecisionsWidget,
  compliance_stats: ComplianceStatsWidget,
  compliance_transaction_monitoring: ComplianceTransactionMonitoringWidget,
  compliance_user_onboardings: ComplianceUserOnboardingsWidget,
  default: ExampleWidget,
  example: ExampleWidget,
  example02: ExampleWidget02,
  example03: ExampleWidget03,
  explore: ExploreWidget,
  payments_by_status_chart: PaymentsByStatusWidget,
  ledger_accounts: LedgerAccountsWidget,
  ledger_stats: LedgerStatsWidget,
  ledger_transactions: LedgerTransactionsWidget,
  reconciliation_overview: ReconciliationStatsWidget,
  reconciliation_stats: ReconciliationStats,
  balance_stats: BalanceStatsWidget,
};

export const dashboardFilterMap = {
  default: DateRangeFilter,
  date_range: DateRangeFilter,
  another_date_range: DateRangeFilter,
  fancy_date_range: DateRangeFilter,
};

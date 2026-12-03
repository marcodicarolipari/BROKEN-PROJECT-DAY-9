import { Component, inject } from '@angular/core';
import { AsyncPipe, DecimalPipe } from '@angular/common';
import { AccountService } from '../../../core/services/account.service';
import { BalanceWidgetComponent } from '../widgets/balance-widget/balance-widget.component';
import { RecentTransactionsComponent } from '../widgets/recent-transactions/recent-transactions.component';
import { InvestmentChartComponent } from '../widgets/investment-chart/investment-chart.component';

@Component({
  selector: 'app-account-dashboard',
  standalone: true,
  imports: [
    AsyncPipe,
    DecimalPipe,
    BalanceWidgetComponent,
    RecentTransactionsComponent,
    InvestmentChartComponent,
  ],
  templateUrl: './account-dashboard.component.html',
})
export class AccountDashboardComponent {
  accountService = inject(AccountService);

  eseguiBonifico(): void {
    this.accountService.debit(100);
  }
}

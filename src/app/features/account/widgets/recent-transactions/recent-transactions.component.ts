import { Component, ChangeDetectionStrategy, inject, computed, signal } from '@angular/core';
import { DatePipe, NgClass, DecimalPipe } from '@angular/common';
import { AccountService } from '../../../../core/services/account.service';
import type { Transaction } from '../../../../core/services/account.service';

@Component({
  selector: 'app-recent-transactions',
  standalone: true,
  imports: [DatePipe, NgClass, DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="transactions-widget">
      <div class="widget-header">
        <h3>
          <span class="widget-icon">📋</span>
          Transazioni Recenti
        </h3>
        <span class="badge-lazy">Caricato on idle</span>
      </div>

      <div class="transactions-list">
        @for (tx of paginatedTransactions(); track tx.id) {
          <div class="transaction-item" [ngClass]="tx.tipo">
            <div class="tx-icon">{{ tx.categoria }}</div>
            <div class="tx-details">
              <span class="tx-desc">{{ tx.descrizione }}</span>
              <span class="tx-date">{{ tx.data | date: 'dd MMM yyyy' }}</span>
            </div>
            <div class="tx-amount" [ngClass]="tx.tipo">
              {{ tx.tipo === 'entrata' ? '+' : '-' }}
              {{ tx.importo | number: '1.2-2' }} €
            </div>
          </div>
        }
      </div>

      @if (hasMoreTransactions()) {
        <div class="load-more-section">
          <button class="btn-load-more" (click)="loadMore()">
            Carica altre {{ pageSize }} transazioni ({{ displayedCount() }}/{{ totalCount() }})
          </button>
        </div>
      }

      <div class="stats-section">
        @if (!showStats()) {
          <button class="btn-show-stats" (click)="toggleStats()">
            📊 Clicca per calcolare le statistiche
          </button>
        }
        
        @defer (when showStats(); prefetch on idle) {
          <div class="stats-card">
            <div class="stat-item">
              <span class="stat-label">Totale Transazioni</span>
              <span class="stat-value">{{ statistics().count }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Somma Importi</span>
              <span class="stat-value">{{ statistics().sum | number: '1.2-2' }} €</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Media per Transazione</span>
              <span class="stat-value">{{ statistics().average | number: '1.2-2' }} €</span>
            </div>
          </div>
        }
      </div>

      <div class="widget-footer">
        <button class="btn-link">Vedi tutte le transazioni →</button>
      </div>
    </div>
  `,
  styles: [`
    .transactions-widget {
      background: var(--surface);
      border-radius: var(--radius);
      padding: 24px;
      box-shadow: var(--shadow);
      border: 1px solid var(--border);
    }

    .widget-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;
    }

    h3 {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 16px;
      color: var(--primary);
    }

    .widget-icon {
      font-size: 18px;
    }

    .badge-lazy {
      font-size: 10px;
      background: #fef3c7;
      color: #92400e;
      padding: 3px 8px;
      border-radius: 20px;
      font-weight: 500;
    }

    .transactions-list {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .transaction-item {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 12px 8px;
      border-radius: 8px;
      transition: background 0.15s;
    }

    .transaction-item:hover {
      background: var(--surface-2);
    }

    .tx-icon {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      background: var(--bg);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      flex-shrink: 0;
    }

    .tx-details {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .tx-desc {
      font-size: 14px;
      font-weight: 500;
      color: var(--text);
    }

    .tx-date {
      font-size: 12px;
      color: var(--text-muted);
    }

    .tx-amount {
      font-size: 15px;
      font-weight: 600;
    }

    .tx-amount.entrata {
      color: var(--success);
    }

    .tx-amount.uscita {
      color: var(--danger);
    }

    .load-more-section {
      margin: 16px 0;
      text-align: center;
    }

    .btn-load-more {
      background: var(--primary);
      color: white;
      border: none;
      border-radius: 8px;
      padding: 10px 20px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.2s;
    }

    .btn-load-more:hover {
      background: var(--primary-light);
    }

    .btn-load-more:active {
      transform: scale(0.98);
    }

    .stats-section {
      margin-top: 20px;
      padding-top: 20px;
      border-top: 1px solid var(--border);
    }

    .btn-show-stats {
      width: 100%;
      background: var(--bg);
      border: 2px dashed var(--border);
      border-radius: 8px;
      padding: 32px 16px;
      text-align: center;
      color: var(--text-muted);
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-show-stats:hover {
      background: var(--surface-2);
      border-color: var(--primary);
      color: var(--primary);
    }

    .btn-show-stats:active {
      transform: scale(0.98);
    }

    .stats-card {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
      background: var(--bg);
      border-radius: 8px;
      padding: 16px;
      animation: slideIn 0.3s ease-out;
    }

    .stat-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
      text-align: center;
    }

    .stat-label {
      font-size: 11px;
      color: var(--text-muted);
      text-transform: uppercase;
      font-weight: 600;
      letter-spacing: 0.05em;
    }

    .stat-value {
      font-size: 18px;
      font-weight: 700;
      color: var(--primary);
    }

    @keyframes slideIn {
      from { opacity: 0; transform: translateY(-8px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .widget-footer {
      margin-top: 16px;
      text-align: center;
    }

    .btn-link {
      background: none;
      border: none;
      color: var(--primary-light);
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
    }

    .btn-link:hover {
      text-decoration: underline;
    }
  `],
})
export class RecentTransactionsComponent {
  private accountService = inject(AccountService);

  pageSize = 20;

  private currentPageIndex = signal(0);
  private allTransactions = this.accountService.getTransactionsSignal();
  showStats = signal(false);

  paginatedTransactions = computed(() => {
    const start = 0;
    const end = (this.currentPageIndex() + 1) * this.pageSize;
    return this.allTransactions().slice(start, end);
  });

  hasMoreTransactions = computed(() => {
    const nextIndex = (this.currentPageIndex() + 1) * this.pageSize;
    return nextIndex < this.allTransactions().length;
  });

  totalCount = computed(() => this.allTransactions().length);

  displayedCount = computed(() => this.paginatedTransactions().length);

  statistics = computed(() => {
    const transactions = this.allTransactions();
    const count = transactions.length;
    const sum = transactions.reduce((acc, tx) => acc + (tx.tipo === 'entrata' ? tx.importo : -tx.importo), 0);
    const average = count > 0 ? sum / count : 0;

    return { count, sum, average };
  });

  loadMore(): void {
    this.currentPageIndex.update((index) => index + 1);
  }

  toggleStats(): void {
    this.showStats.set(true);
  }
}

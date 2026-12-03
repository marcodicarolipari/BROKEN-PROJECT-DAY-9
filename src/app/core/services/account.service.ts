import { Injectable, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';

export interface Account {
  saldo: number;
  titolare: string;
  numeroConto: string;
}

export interface Transaction {
  id: number;
  descrizione: string;
  importo: number;
  data: Date;
  tipo: 'entrata' | 'uscita';
  categoria: string;
}

@Injectable({ providedIn: 'root' })
export class AccountService {
  /**
   * Signal che rappresenta lo stato del conto corrente.
   * Usato come fonte di verità per tutti i componenti.
   */
  account = signal<Account>({
    saldo: 5000.0,
    titolare: 'Mario Rossi',
    numeroConto: 'IT60 X054 2811 1010 0000 0123 456',
  });

  /**
   * Observable derivato dal Signal, usato dai componenti che
   * preferiscono RxJS (ad es. con async pipe o subscribe).
   */
  account$ = toObservable(this.account);

  /**
   * Signal delle transazioni, aggiornato quando si effettuano operazioni.
   */
  private transactionsSignal = signal<Transaction[]>(this.generateMockTransactions());

  debit(amount: number): void {
    this.account.update((acc) => ({ ...acc, saldo: acc.saldo - amount }));
    this.addTransaction({
      descrizione: `Bonifico €${amount}`,
      importo: amount,
      tipo: 'uscita',
      categoria: '💸',
    });
  }

  /**
   * Aggiorna il saldo correttamente (usato internamente per reset/test).
   */
  updateBalance(nuovoSaldo: number): void {
    this.account.update((acc) => ({ ...acc, saldo: nuovoSaldo }));
  }

  getAccount() {
    return this.account;
  }

  /**
   * Restituisce il signal delle transazioni.
   * Usato dal RecentTransactionsComponent per paginazione reattiva.
   */
  getTransactionsSignal() {
    return this.transactionsSignal.asReadonly();
  }

  /**
   * Aggiunge una nuova transazione al segnale.
   */
  private addTransaction(tx: Omit<Transaction, 'id' | 'data'>): void {
    const maxId = Math.max(...this.transactionsSignal().map((t) => t.id), 0);
    const newTransaction: Transaction = {
      id: maxId + 1,
      ...tx,
      data: new Date(),
    };

    // Usa set() con una nuova istanza dell'array per garantire reattività
    this.transactionsSignal.set([newTransaction, ...this.transactionsSignal()]);
  }

  /**
   * Genera 200 transazioni mock.
   */
  private generateMockTransactions(): Transaction[] {
    const categorie = ['💼', '🛒', '⚡', '↩️', '🎬', '🍽️', '🚕', '📚', '⚽', '✈️'];
    const descrizioni = {
      '💼': ['Stipendio', 'Bonus', 'Rimborso spese'],
      '🛒': ['Supermercato', 'Shopping online', 'Farmacia'],
      '⚡': ['Bolletta Enel', 'Bolletta gas', 'Bolletta acqua'],
      '↩️': ['Rimborso', 'Restituzione', 'Accredito'],
      '🎬': ['Netflix', 'Prime Video', 'Disney+'],
      '🍽️': ['Ristorante', 'Pizza', 'Cena'],
      '🚕': ['Taxi', 'Parcheggio', 'Benzina'],
      '📚': ['Libro', 'Rivista', 'Corso online'],
      '⚽': ['Palestra', 'Biglietto stadio', 'Attrezzatura'],
      '✈️': ['Volo', 'Hotel', 'Vacanza'],
    };

    const transactions: Transaction[] = [];
    const dataBase = new Date('2025-01-31');

    for (let i = 0; i < 200; i++) {
      const categoria = categorie[i % categorie.length];
      const listaDesc = descrizioni[categoria as keyof typeof descrizioni];
      const desc = listaDesc[Math.floor(Math.random() * listaDesc.length)];
      const tipo: 'entrata' | 'uscita' = Math.random() > 0.7 ? 'entrata' : 'uscita';
      const importo = Math.floor(Math.random() * (tipo === 'entrata' ? 3000 : 500)) + (tipo === 'entrata' ? 500 : 10);

      transactions.push({
        id: i + 1,
        descrizione: `${desc} #${i + 1}`,
        importo: importo,
        data: new Date(dataBase.getTime() - i * 86400000), // Ogni giorno precedente
        tipo,
        categoria,
      });
    }

    return transactions;
  }
}

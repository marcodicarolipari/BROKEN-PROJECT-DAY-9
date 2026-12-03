import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { InvestmentChartComponent } from '../account/widgets/investment-chart/investment-chart.component';

const routes: Routes = [
  {
    path: '',
    component: InvestmentChartComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    InvestmentChartComponent,
  ],
})
export class InvestimentiModule {}

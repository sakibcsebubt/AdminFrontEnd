import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BankwiseTopupDetailsComponent } from './bankwise-topup-details.component';

describe('BankwiseTopupDetailsComponent', () => {
  let component: BankwiseTopupDetailsComponent;
  let fixture: ComponentFixture<BankwiseTopupDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BankwiseTopupDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BankwiseTopupDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

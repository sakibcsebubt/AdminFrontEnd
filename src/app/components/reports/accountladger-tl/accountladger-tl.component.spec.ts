import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AccountladgerTlComponent } from './accountladger-tl.component';

describe('AccountladgerTlComponent', () => {
  let component: AccountladgerTlComponent;
  let fixture: ComponentFixture<AccountladgerTlComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AccountladgerTlComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AccountladgerTlComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

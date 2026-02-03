import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChangeAgentEmailLogHistoryComponent } from './change-agent-email-log-history.component';

describe('ChangeAgentEmailLogHistoryComponent', () => {
  let component: ChangeAgentEmailLogHistoryComponent;
  let fixture: ComponentFixture<ChangeAgentEmailLogHistoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ChangeAgentEmailLogHistoryComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ChangeAgentEmailLogHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

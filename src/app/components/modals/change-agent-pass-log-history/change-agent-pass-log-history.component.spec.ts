import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChangeAgentPassLogHistoryComponent } from './change-agent-pass-log-history.component';

describe('ChangeAgentPassLogHistoryComponent', () => {
  let component: ChangeAgentPassLogHistoryComponent;
  let fixture: ComponentFixture<ChangeAgentPassLogHistoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ChangeAgentPassLogHistoryComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ChangeAgentPassLogHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

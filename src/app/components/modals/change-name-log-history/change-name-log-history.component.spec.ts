import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChangeNameLogHistoryComponent } from './change-name-log-history.component';

describe('ChangeNameLogHistoryComponent', () => {
  let component: ChangeNameLogHistoryComponent;
  let fixture: ComponentFixture<ChangeNameLogHistoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ChangeNameLogHistoryComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ChangeNameLogHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

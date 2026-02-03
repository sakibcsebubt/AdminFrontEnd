import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DynamicMarkupLogHistoryComponent } from './dynamic-markup-log-history.component';

describe('DynamicmarkupLoghistoryComponent', () => {
  let component: DynamicMarkupLogHistoryComponent;
  let fixture: ComponentFixture<DynamicMarkupLogHistoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DynamicMarkupLogHistoryComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DynamicMarkupLogHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChangeAgentEmailComponent } from './change-agent-email.component';

describe('ChangeAgentEmailComponent', () => {
  let component: ChangeAgentEmailComponent;
  let fixture: ComponentFixture<ChangeAgentEmailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ChangeAgentEmailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ChangeAgentEmailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

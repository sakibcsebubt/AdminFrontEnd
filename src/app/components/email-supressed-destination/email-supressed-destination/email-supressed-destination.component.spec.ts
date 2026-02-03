import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmailSupressedDestinationComponent } from './email-supressed-destination.component';

describe('EmailSupressedDestinationComponent', () => {
  let component: EmailSupressedDestinationComponent;
  let fixture: ComponentFixture<EmailSupressedDestinationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EmailSupressedDestinationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EmailSupressedDestinationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

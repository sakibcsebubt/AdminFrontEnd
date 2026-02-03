import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewSupplierMismatchComponent } from './view-supplier-mismatch.component';

describe('ViewSupplierMismatchComponent', () => {
  let component: ViewSupplierMismatchComponent;
  let fixture: ComponentFixture<ViewSupplierMismatchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ViewSupplierMismatchComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewSupplierMismatchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

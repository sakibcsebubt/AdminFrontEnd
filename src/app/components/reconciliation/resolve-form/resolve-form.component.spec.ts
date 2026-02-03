import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResolveFormComponent } from './resolve-form.component';

describe('ResolveFormComponent', () => {
  let component: ResolveFormComponent;
  let fixture: ComponentFixture<ResolveFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ResolveFormComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ResolveFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

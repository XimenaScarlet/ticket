import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TicketsOld } from './tickets-old';

describe('TicketsOld', () => {
  let component: TicketsOld;
  let fixture: ComponentFixture<TicketsOld>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TicketsOld]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TicketsOld);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

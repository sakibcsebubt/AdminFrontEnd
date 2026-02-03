import {Component, Input, OnInit} from '@angular/core';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-status-reason',
  templateUrl: './status-reason.component.html',
  styleUrls: ['./status-reason.component.scss']
})
export class StatusReasonComponent implements OnInit {
  @Input() title: string;
  @Input() btnOkText: string;
  @Input() reason: string;

  constructor(
    private activeModal: NgbActiveModal,
  ) {
  }

  ngOnInit(): void {
  }

  Ok() {
    this.activeModal.close(false);
  }

}

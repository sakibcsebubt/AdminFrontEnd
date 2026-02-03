import { Component, Input, OnInit } from '@angular/core';
import { CommonService } from 'src/app/shared/service/common.service';
import { NgbActiveModal, NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { B2BFileUploadHistoryComponent } from 'src/app/components/b2b-file-upload-history/b2b-file-upload-history.component';

@Component({
  selector: 'app-agent-uploaded-file-view',
  templateUrl: 'agent-uploaded-file-view.component.html',
  styleUrls: ['agent-uploaded-file-view.component.scss']
})
export class AgentUploadedFileView implements OnInit {

  @Input() data;

  constructor(
    public commonService: CommonService,
    private activeModal: NgbActiveModal,
    private modalService: NgbModal
  ) {
  }

  ngOnInit(): void {
    console.log(this.data);
  }

  openHistory(fileType: 'TradeLisence' | 'CivilAviationCertificate' | 'Logo' | 'NidFront') {
    const modalRef = this.modalService.open(B2BFileUploadHistoryComponent, { size: 'xl', backdrop: 'static', scrollable: true });
    modalRef.componentInstance.data = this.data;
    modalRef.componentInstance.fileType = fileType;
  }

  public decline() {
    this.activeModal.close(false);
  }
}
